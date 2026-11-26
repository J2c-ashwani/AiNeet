import 'dart:async';
import 'package:flutter/material.dart';
import '../../../core/constants/tokens.dart';
import '../../../core/billing/billing_service.dart';

class NativePricingScreen extends StatefulWidget {
  const NativePricingScreen({super.key});

  @override
  State<NativePricingScreen> createState() => _NativePricingScreenState();
}

class _NativePricingScreenState extends State<NativePricingScreen> {
  final NativeBillingService _billingService = NativeBillingService();
  StreamSubscription<BillingStatusEvent>? _billingSub;
  BillingInitResult _initStatus = BillingInitResult.unavailable;
  bool _isLoading = true;
  bool _isPurchasing = false;
  String _selectedPlanId = 'premium'; // 'pro' | 'premium'

  @override
  void initState() {
    super.initState();
    _billingSub = _billingService.purchaseUpdates.listen((event) {
      if (!mounted) return;
      setState(() {
        _isPurchasing = event.status == BillingPurchaseResult.pending;
      });
      if (event.status == BillingPurchaseResult.success) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(event.message ?? 'Plan activated! Enjoy unlimited prep.'),
            backgroundColor: NeetTokens.biologyColor,
          ),
        );
      } else if (event.status == BillingPurchaseResult.error ||
          event.status == BillingPurchaseResult.cancelled) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(event.message ?? 'Purchase did not complete.'),
            backgroundColor: NeetTokens.warning,
          ),
        );
      }
    });
    _initializeBilling();
  }

  @override
  void dispose() {
    _billingSub?.cancel();
    super.dispose();
  }

  Future<void> _initializeBilling() async {
    setState(() => _isLoading = true);
    final result = await _billingService.initialize();
    if (mounted) {
      setState(() {
        _initStatus = result;
        _isLoading = false;
      });
    }
  }

  Future<void> _handleSubscribe() async {
    NeetTokens.hapticSelection();
    if (_initStatus != BillingInitResult.ready) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Google Play Store billing is unavailable right now. Please sign in to Play Store and retry.'),
          backgroundColor: NeetTokens.warning,
        ),
      );
      return;
    }

    setState(() => _isPurchasing = true);
    final result = await _billingService.purchaseSubscription(_selectedPlanId);
    if (!mounted) return;

    if (result == BillingPurchaseResult.error || result == BillingPurchaseResult.notConfigured) {
      setState(() => _isPurchasing = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(result == BillingPurchaseResult.notConfigured
              ? 'This subscription tier is not yet published on Play Console.'
              : 'Failed to start Google Play checkout. Please try again.'),
          backgroundColor: NeetTokens.error,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final isPremium = _selectedPlanId == 'premium';

    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        backgroundColor: NeetTokens.bgSecondary,
        elevation: 0,
        title: const Text(
          'Upgrade AI NEET Coach',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w800,
            color: NeetTokens.textPrimary,
          ),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Plan Switcher: Pro (₹199/mo) vs Premium (₹399/mo)
              Row(
                children: [
                  Expanded(child: _buildPlanSelector('pro', 'NEET Pro', '₹199/mo')),
                  const SizedBox(width: 12),
                  Expanded(child: _buildPlanSelector('premium', 'NEET Premium', '₹399/mo', badge: 'BEST VALUE')),
                ],
              ),
              const SizedBox(height: 18),

              _buildPricingCard(),
              const SizedBox(height: 24),
              Text(
                isPremium ? 'Included in NEET Premium:' : 'Included in NEET Pro:',
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
              ),
              const SizedBox(height: 12),

              if (isPremium) ...[
                _buildFeatureRow('100 Custom & NCERT-RAG Tests per month'),
                _buildFeatureRow('High-volume 200 AI Doubts/day with NCERT citations'),
                _buildFeatureRow('Unlimited NCERT Smart Library AI Explanations'),
                _buildFeatureRow('Snap & Solve (AI Camera Photo Doubt Solver)'),
                _buildFeatureRow('Parent Connect Weekly Progress Digest'),
                _buildFeatureRow('Full 720-Mark Grand Mocks, OMR Scanner & Ad-Free'),
              ] else ...[
                _buildFeatureRow('20 Custom & AI Tests per month'),
                _buildFeatureRow('50 AI Doubts/day with NCERT RAG citations'),
                _buildFeatureRow('30 NCERT Smart Library AI Explanations/month'),
                _buildFeatureRow('Full-length 720-Mark NTA Pattern Mock Tests'),
                _buildFeatureRow('OMR Sheet Camera Grading & Spaced Revision'),
                _buildFeatureRow('Unlimited 1v1 WhatsApp Duels, Live Rooms & Ad-Free'),
              ],

              const SizedBox(height: 28),

              if (_isLoading) ...[
                ElevatedButton(
                  onPressed: null,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: NeetTokens.bgSecondary,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NeetTokens.radiusMd)),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: const [
                      SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: NeetTokens.accentPrimary)),
                      SizedBox(width: 12),
                      Text('Connecting to Google Play...', style: TextStyle(fontSize: 14, color: NeetTokens.textMuted)),
                    ],
                  ),
                ),
              ] else if (_initStatus == BillingInitResult.ready) ...[
                ElevatedButton.icon(
                  onPressed: _isPurchasing ? null : _handleSubscribe,
                  icon: _isPurchasing
                      ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                      : const Icon(Icons.verified_user_rounded, color: Colors.white, size: 20),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: isPremium ? NeetTokens.accentGlow : NeetTokens.accentPrimary,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NeetTokens.radiusMd)),
                    elevation: 4,
                  ),
                  label: Text(
                    _isPurchasing
                        ? 'Processing Play Purchase...'
                        : 'Subscribe to ${isPremium ? 'Premium' : 'Pro'} with Google Play →',
                    style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: Colors.white),
                  ),
                ),
              ] else ...[
                ElevatedButton.icon(
                  onPressed: _initializeBilling,
                  icon: const Icon(Icons.refresh, color: Colors.white, size: 20),
                  label: const Text(
                    'Retry Google Play Connection',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: Colors.white),
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: NeetTokens.bgSecondary,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NeetTokens.radiusMd)),
                  ),
                ),
              ],

              const SizedBox(height: 10),
              TextButton.icon(
                onPressed: _isLoading || _isPurchasing ? null : () => _billingService.restorePurchases(),
                icon: const Icon(Icons.restore, size: 16, color: NeetTokens.accentPrimary),
                label: const Text(
                  'Restore Google Play Purchases',
                  style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: NeetTokens.accentPrimary),
                ),
              ),

              const SizedBox(height: 10),
              const Text(
                'Auto-renewable monthly subscription processed securely via Google Play Billing. Cancel anytime in Google Play Store > Payments & subscriptions.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 11, color: NeetTokens.textMuted, height: 1.4),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPlanSelector(String planId, String title, String fallbackPrice, {String? badge}) {
    final selected = _selectedPlanId == planId;
    final storeProduct = _initStatus == BillingInitResult.ready
        ? _billingService.productForPlan(planId)
        : null;
    final priceText = storeProduct?.price ?? fallbackPrice;

    return InkWell(
      onTap: () {
        NeetTokens.hapticSelection();
        setState(() => _selectedPlanId = planId);
      },
      borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: selected ? NeetTokens.accentPrimary.withValues(alpha: 0.14) : NeetTokens.bgCard,
          borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
          border: Border.all(
            color: selected ? NeetTokens.accentPrimary : NeetTokens.border,
            width: selected ? 2 : 1,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (badge != null)
              Container(
                margin: const EdgeInsets.only(bottom: 6),
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(
                  color: NeetTokens.biologyColor.withValues(alpha: 0.18),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  badge,
                  style: const TextStyle(fontSize: 9, fontWeight: FontWeight.w800, color: NeetTokens.biologyColor),
                ),
              ),
            Text(
              title,
              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
            ),
            const SizedBox(height: 4),
            Text(
              priceText,
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w900,
                color: selected ? NeetTokens.accentPrimary : NeetTokens.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPricingCard() {
    if (_isLoading) {
      return Container(
        height: 140,
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: NeetTokens.bgCard,
          borderRadius: BorderRadius.circular(NeetTokens.radiusLg),
        ),
        child: const Center(
          child: CircularProgressIndicator(color: NeetTokens.accentGlow),
        ),
      );
    }

    final isPremium = _selectedPlanId == 'premium';
    final storeProduct = _initStatus == BillingInitResult.ready
        ? _billingService.productForPlan(_selectedPlanId)
        : null;
    final displayTitle = storeProduct?.title.toUpperCase() ?? (isPremium ? 'NEET PREMIUM PASS' : 'NEET PRO PASS');
    final displayPrice = storeProduct?.price ?? (isPremium ? '₹399 / month' : '₹199 / month');

    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: isPremium
            ? NeetTokens.primaryGradient
            : LinearGradient(
                colors: [NeetTokens.bgCard, NeetTokens.accentPrimary.withValues(alpha: 0.2)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
        borderRadius: BorderRadius.circular(NeetTokens.radiusLg),
        border: Border.all(color: NeetTokens.accentPrimary.withValues(alpha: 0.45)),
      ),
      child: Column(
        children: [
          Text(
            displayTitle,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: Colors.white, letterSpacing: 1.2),
          ),
          const SizedBox(height: 8),
          Text(
            displayPrice,
            style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w900, color: Colors.white),
          ),
          const SizedBox(height: 4),
          Text(
            _initStatus == BillingInitResult.ready
                ? 'Billed securely via Google Play'
                : 'Google Play Store pricing synced at checkout',
            style: const TextStyle(fontSize: 12, color: Colors.white70),
          ),
        ],
      ),
    );
  }

  Widget _buildFeatureRow(String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Row(
        children: [
          const Icon(Icons.check_circle, color: NeetTokens.biologyColor, size: 20),
          const SizedBox(width: 12),
          Expanded(child: Text(text, style: const TextStyle(fontSize: 14, color: NeetTokens.textSecondary))),
        ],
      ),
    );
  }
}
