import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:in_app_purchase/in_app_purchase.dart';
import '../../../core/ad_service.dart';
import '../api/api_client.dart';

class BillingStatusEvent {
  final BillingPurchaseResult status;
  final String? planTier;
  final String? message;

  const BillingStatusEvent({
    required this.status,
    this.planTier,
    this.message,
  });
}

/// AI NEET Coach Native Billing Service
/// Wraps Google Play Billing with reactive purchaseStream listening and server-side verification.
class NativeBillingService {
  static final NativeBillingService _instance = NativeBillingService._();
  factory NativeBillingService() => _instance;
  NativeBillingService._();

  InAppPurchase get _iap => InAppPurchase.instance;
  final NeetApiClient _api = NeetApiClient();
  StreamSubscription<List<PurchaseDetails>>? _purchaseSubscription;

  final StreamController<BillingStatusEvent> _statusController =
      StreamController<BillingStatusEvent>.broadcast();
  Stream<BillingStatusEvent> get purchaseUpdates => _statusController.stream;

  // Product IDs — match lib/contracts/api.cjs playSubscriptionProducts
  static const String proProductId = String.fromEnvironment(
    'PLAY_PRODUCT_PRO',
    defaultValue: 'neet_pro_monthly',
  );
  static const String premiumProductId = String.fromEnvironment(
    'PLAY_PRODUCT_PREMIUM',
    defaultValue: 'neet_premium_monthly',
  );

  bool _billingAvailable = false;
  bool _productsConfigured = false;
  List<ProductDetails> _availableProducts = [];

  /// Initialize billing & attach persistent purchaseStream listener.
  Future<BillingInitResult> initialize() async {
    try {
      _billingAvailable = await _iap.isAvailable();
      if (!_billingAvailable) {
        return BillingInitResult.unavailable;
      }

      _purchaseSubscription ??= _iap.purchaseStream.listen(
        _handlePurchaseUpdates,
        onError: (Object error) {
          debugPrint('[Billing] purchaseStream error: $error');
          _statusController.add(BillingStatusEvent(
            status: BillingPurchaseResult.error,
            message: error.toString(),
          ));
        },
      );

      final response = await _iap.queryProductDetails({proProductId, premiumProductId});
      _availableProducts = response.productDetails;
      _productsConfigured = _availableProducts.isNotEmpty;
      if (!_productsConfigured) {
        debugPrint('[Billing] Play Console products not yet configured.');
        return BillingInitResult.productsNotConfigured;
      }
      return BillingInitResult.ready;
    } catch (e) {
      debugPrint('[Billing] Init error: $e');
      return BillingInitResult.unavailable;
    }
  }

  Future<void> _handlePurchaseUpdates(List<PurchaseDetails> purchases) async {
    for (final purchase in purchases) {
      switch (purchase.status) {
        case PurchaseStatus.pending:
          _statusController.add(const BillingStatusEvent(
            status: BillingPurchaseResult.pending,
            message: 'Waiting for Google Play payment confirmation...',
          ));
          break;
        case PurchaseStatus.purchased:
        case PurchaseStatus.restored:
          final activatedTier = await verifyAndActivateWithTier(purchase);
          if (activatedTier != null) {
            _statusController.add(BillingStatusEvent(
              status: BillingPurchaseResult.success,
              planTier: activatedTier,
              message: 'Subscription activated (${activatedTier.toUpperCase()})!',
            ));
          } else {
            _statusController.add(const BillingStatusEvent(
              status: BillingPurchaseResult.error,
              message: 'Play purchase verification failed. Tap Restore Purchases or contact support.',
            ));
          }
          break;
        case PurchaseStatus.error:
          if (purchase.pendingCompletePurchase) {
            await _iap.completePurchase(purchase);
          }
          _statusController.add(BillingStatusEvent(
            status: BillingPurchaseResult.error,
            message: purchase.error?.message ?? 'Purchase failed on Google Play.',
          ));
          break;
        case PurchaseStatus.canceled:
          if (purchase.pendingCompletePurchase) {
            await _iap.completePurchase(purchase);
          }
          _statusController.add(const BillingStatusEvent(
            status: BillingPurchaseResult.cancelled,
            message: 'Purchase canceled.',
          ));
          break;
      }
    }
  }

  bool get isReady => _billingAvailable && _productsConfigured;
  List<ProductDetails> get availableProducts => List.unmodifiable(_availableProducts);

  ProductDetails? productForPlan(String planId) {
    final targetId = planId == 'premium' ? premiumProductId : proProductId;
    for (final p in _availableProducts) {
      if (p.id == targetId) return p;
    }
    return null;
  }

  /// Launch Google Play subscription flow (result delivered asynchronously on purchaseStream).
  Future<BillingPurchaseResult> purchaseSubscription(String planId) async {
    if (!isReady) return BillingPurchaseResult.notConfigured;
    final productId = planId == 'premium' ? premiumProductId : proProductId;
    final product = _availableProducts.where((p) => p.id == productId).firstOrNull;
    if (product == null) {
      return BillingPurchaseResult.notConfigured;
    }

    try {
      final PurchaseParam purchaseParam = PurchaseParam(productDetails: product);
      final started = await _iap.buyNonConsumable(purchaseParam: purchaseParam);
      return started ? BillingPurchaseResult.pending : BillingPurchaseResult.error;
    } catch (e) {
      debugPrint('[Billing] Purchase launch error: $e');
      return BillingPurchaseResult.error;
    }
  }

  /// Trigger Play Store purchase restoration (reinstall / secondary device).
  Future<void> restorePurchases() async {
    if (!_billingAvailable) {
      await initialize();
    }
    if (!_billingAvailable) {
      _statusController.add(const BillingStatusEvent(
        status: BillingPurchaseResult.error,
        message: 'Google Play Store is unavailable on this device.',
      ));
      return;
    }
    await _iap.restorePurchases();
  }

  /// Server-side verification & Play Store acknowledgement (returns activated tier name or null).
  Future<String?> verifyAndActivateWithTier(PurchaseDetails purchase) async {
    try {
      final token = purchase.verificationData.serverVerificationData;
      final res = await _api.verifyPlayPurchase(
        purchaseToken: token,
        productId: purchase.productID,
      );
      if (res.statusCode == 200) {
        if (purchase.pendingCompletePurchase) {
          await _iap.completePurchase(purchase);
        }
        AdService().setPremiumUser(true);
        return (res.data is Map ? res.data['plan']?.toString() : null) ??
            (purchase.productID == premiumProductId ? 'premium' : 'pro');
      }
      return null;
    } catch (e) {
      debugPrint('[Billing] Verify error: $e');
      return null;
    }
  }

  Future<bool> verifyAndActivate(PurchaseDetails purchase) async {
    return (await verifyAndActivateWithTier(purchase)) != null;
  }

  void dispose() {
    _purchaseSubscription?.cancel();
    _purchaseSubscription = null;
  }
}

enum BillingInitResult { ready, unavailable, productsNotConfigured }
enum BillingPurchaseResult { success, pending, cancelled, error, notConfigured }
