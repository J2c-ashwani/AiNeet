import 'dart:async';
import 'package:flutter/material.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import '../../core/ad_service.dart';
import 'core/constants/tokens.dart';
import 'core/security/secure_storage.dart';
import 'core/cache/offline_cache.dart';
import 'core/api/api_client.dart';
import 'core/billing/billing_service.dart';
import 'features/auth/presentation/login_screen.dart';
import 'features/auth/presentation/register_screen.dart';
import 'features/auth/presentation/otp_screen.dart';
import 'features/auth/presentation/forgot_password_screen.dart';
import 'features/auth/presentation/new_password_screen.dart';
import 'features/dashboard/presentation/dashboard_screen.dart';
import 'features/doubts/presentation/doubt_solver_screen.dart';
import 'features/ncert/presentation/ncert_reader_screen.dart';
import 'features/ncert/presentation/ncert_one_liners_screen.dart';
import 'features/dpp/presentation/dpp_screen.dart';
import 'features/omr/presentation/omr_scanner_screen.dart';
import 'features/battleground/presentation/battleground_screen.dart';
import 'features/mistakes/presentation/mistake_notebook_screen.dart';
import 'features/revision/presentation/revision_manager_screen.dart';
import 'features/blueprint/presentation/blueprint_screen.dart';
import 'features/study_plan/presentation/study_plan_screen.dart';
import 'features/pricing/presentation/pricing_screen.dart';
import 'features/profile/presentation/profile_screen.dart';
import 'features/practice/presentation/test_configure_screen.dart';
import 'features/analytics/presentation/analytics_screen.dart';
import 'features/leaderboard/presentation/leaderboard_screen.dart';

class _NeetSplashScreen extends StatelessWidget {
  const _NeetSplashScreen();
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 72,
              height: 72,
              decoration: BoxDecoration(
                gradient: NeetTokens.primaryGradient,
                borderRadius: BorderRadius.circular(20),
              ),
              child: const Icon(Icons.school_rounded, color: Colors.white, size: 40),
            ),
            const SizedBox(height: 24),
            const Text(
              'AI NEET Coach',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
            ),
            const SizedBox(height: 8),
            const Text('Loading your personalized dashboard...', style: TextStyle(fontSize: 13, color: NeetTokens.textMuted)),
            const SizedBox(height: 32),
            const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(strokeWidth: 2, color: NeetTokens.accentPrimary)),
          ],
        ),
      ),
    );
  }
}

/// Flutter V2 100% Complete Native Application Entry
class NeetV2App extends StatefulWidget {
  const NeetV2App({super.key});

  @override
  State<NeetV2App> createState() => _NeetV2AppState();
}

class _NeetV2AppState extends State<NeetV2App> with WidgetsBindingObserver {
  bool _isCheckingSession = true;
  bool _isLoggedIn = false;
  int _currentTab = 0;
  StreamSubscription<bool>? _sessionSub;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _sessionSub = NeetApiClient.onSessionExpired.listen((expired) {
      if (expired && mounted) {
        setState(() {
          _isLoggedIn = false;
        });
      }
    });
    _restoreSession();
  }

  @override
  void dispose() {
    _sessionSub?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && _isLoggedIn) {
      debugPrint('📱 [AppLifecycle] App resumed — session active');
    }
  }

  Future<void> _restoreSession() async {
    final token = await SecureStorageService.getAuthToken();
    final loggedIn = token != null && token.isNotEmpty;
    unawaited(NativeBillingService().initialize());
    if (mounted) {
      setState(() {
        _isLoggedIn = loggedIn;
        _isCheckingSession = false;
      });
    }
    if (loggedIn) {
      _syncFcmToken();
      _syncSubscriptionAndAds();
    } else {
      AdService().setPremiumUser(false);
    }
  }

  Future<void> _syncSubscriptionAndAds() async {
    try {
      final res = await NeetApiClient().getSubscriptionStatus();
      if (res.statusCode == 200 && res.data is Map) {
        final data = Map<String, dynamic>.from(res.data as Map);
        final tier = (data['current_plan'] ?? data['subscriptionTier'] ?? data['tier'] ?? data['plan'] ?? 'free').toString().toLowerCase();
        final isActive = data['is_premium'] == true || data['isActive'] == true || tier == 'pro' || tier == 'premium';
        AdService().setPremiumUser(isActive && (tier == 'pro' || tier == 'premium'));
      }
    } catch (_) {}
  }

  Future<void> _syncFcmToken() async {
    try {
      final fcm = FirebaseMessaging.instance;
      final settings = await fcm.requestPermission(alert: true, badge: true, sound: true);
      if (settings.authorizationStatus == AuthorizationStatus.authorized ||
          settings.authorizationStatus == AuthorizationStatus.provisional) {
        final fcmToken = await fcm.getToken();
        if (fcmToken != null && fcmToken.isNotEmpty) {
          await NeetApiClient().updateFcmToken(token: fcmToken);
          debugPrint('📱 [FCM] Push token registered: ${fcmToken.substring(0, 10)}...');
        }
      }
    } catch (e) {
      debugPrint('⚠️ [FCM] Registration skipped: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AI NEET Coach Native',
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: NeetTokens.bgPrimary,
        colorScheme: ColorScheme.fromSeed(
          seedColor: NeetTokens.accentPrimary,
          brightness: Brightness.dark,
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            foregroundColor: Colors.white,
          ),
        ),
        snackBarTheme: const SnackBarThemeData(
          backgroundColor: NeetTokens.bgCard,
          contentTextStyle: TextStyle(color: NeetTokens.textPrimary, fontWeight: FontWeight.w600),
          behavior: SnackBarBehavior.floating,
        ),
        useMaterial3: true,
      ),
      home: _isCheckingSession
          ? const _NeetSplashScreen()
          : !_isLoggedIn
              ? Builder(
                  builder: (ctx) => NativeLoginScreen(
                    onLoginSuccess: () {
                      setState(() => _isLoggedIn = true);
                      _syncFcmToken();
                      _syncSubscriptionAndAds();
                    },
                    onNavigateToRegister: () {
                      Navigator.push(
                        ctx,
                        MaterialPageRoute(
                          builder: (registerCtx) => NativeRegisterScreen(
                            onNavigateToLogin: () => Navigator.pop(registerCtx),
                            onRegistered: (email) {
                              Navigator.pop(registerCtx);
                              setState(() => _isLoggedIn = true);
                              _syncFcmToken();
                              _syncSubscriptionAndAds();
                            },
                          ),
                        ),
                      );
                    },
                    onNavigateToForgotPassword: () {
                      Navigator.push(
                        ctx,
                        MaterialPageRoute(
                          builder: (forgotCtx) => NativeForgotPasswordScreen(
                            onResetCodeSent: (email) {
                              Navigator.pushReplacement(
                                forgotCtx,
                                MaterialPageRoute(
                                  builder: (otpCtx) => NativeOtpScreen(
                                    email: email,
                                    otpType: 'recovery',
                                    onOtpSuccess: () {
                                      Navigator.pushReplacement(
                                        otpCtx,
                                        MaterialPageRoute(
                                          builder: (newPwCtx) => NativeNewPasswordScreen(
                                            onPasswordReset: () {
                                              final messenger = ScaffoldMessenger.of(newPwCtx);
                                              Navigator.of(newPwCtx).popUntil((route) => route.isFirst);
                                              messenger.showSnackBar(
                                                const SnackBar(
                                                  content: Text('Password reset successful! Please sign in.', style: TextStyle(color: Colors.white)),
                                                  backgroundColor: Color(0xFF059669),
                                                ),
                                              );
                                            },
                                          ),
                                        ),
                                      );
                                    },
                                  ),
                                ),
                              );
                            },
                          ),
                        ),
                      );
                    },
                  ),
                )
              : Builder(
                  builder: (scaffoldCtx) => Scaffold(
                    body: IndexedStack(
                      index: _currentTab,
                      children: [
                        NativeDashboardScreen(
                          onStartPractice: (topic) {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => NativeTestConfigureScreen(
                                  initialType: 'custom',
                                  initialTopic: topic,
                                ),
                              ),
                            );
                          },
                          onOpenCustomTest: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeTestConfigureScreen(),
                              ),
                            );
                          },
                          onOpenMistakes: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeMistakeNotebookScreen(),
                              ),
                            );
                          },
                          onOpenRevision: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeRevisionManagerScreen(),
                              ),
                            );
                          },
                          onOpenStudyPlan: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeStudyPlanScreen(),
                              ),
                            );
                          },
                          onOpenBlueprint: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeBlueprintScreen(),
                              ),
                            );
                          },
                          onOpenProfile: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (profileCtx) => NativeProfileScreen(
                                  onLogout: () async {
                                    await SecureStorageService.clearSession();
                                    await OfflineCacheService.clearAll();
                                    AdService().setPremiumUser(false);
                                    if (profileCtx.mounted) {
                                      Navigator.of(profileCtx).popUntil((route) => route.isFirst);
                                    }
                                    if (mounted) {
                                      setState(() {
                                        _isLoggedIn = false;
                                        _currentTab = 0;
                                      });
                                    }
                                  },
                                  onOpenAnalytics: () {
                                    Navigator.push(
                                      scaffoldCtx,
                                      MaterialPageRoute(
                                        builder: (_) => const NativeAnalyticsScreen(),
                                      ),
                                    );
                                  },
                                  onOpenLeaderboard: () {
                                    Navigator.push(
                                      scaffoldCtx,
                                      MaterialPageRoute(
                                        builder: (_) => const NativeLeaderboardScreen(),
                                      ),
                                    );
                                  },
                                ),
                              ),
                            );
                          },
                          onOpenPricing: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativePricingScreen(),
                              ),
                            );
                          },
                          onOpenAnalytics: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeAnalyticsScreen(),
                              ),
                            );
                          },
                          onOpenLeaderboard: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeLeaderboardScreen(),
                              ),
                            );
                          },
                          onOpenOneLiners: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeNcertOneLinersScreen(),
                              ),
                            );
                          },
                          onOpenChapterLevels: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeDppScreen(),
                              ),
                            );
                          },
                          onOpenFiveYearPyq: () {
                            Navigator.push(
                              scaffoldCtx,
                              MaterialPageRoute(
                                builder: (_) => const NativeTestConfigureScreen(initialType: 'yearly_pyq'),
                              ),
                            );
                          },
                        ),
                        const NativeDoubtSolverScreen(),
                        const NativeOmrScannerScreen(),
                        const NativeNcertReaderScreen(),
                        const NativeBattlegroundScreen(),
                      ],
                    ),
                    bottomNavigationBar: BottomNavigationBar(
                      currentIndex: _currentTab,
                      onTap: (idx) {
                        NeetTokens.hapticSelection();
                        setState(() => _currentTab = idx);
                      },
                      backgroundColor: NeetTokens.bgSecondary,
                      selectedItemColor: NeetTokens.accentPrimary,
                      unselectedItemColor: NeetTokens.textMuted,
                      type: BottomNavigationBarType.fixed,
                      items: const [
                        BottomNavigationBarItem(icon: Icon(Icons.home_outlined), activeIcon: Icon(Icons.home), label: 'Home'),
                        BottomNavigationBarItem(icon: Icon(Icons.lightbulb_outline), activeIcon: Icon(Icons.lightbulb), label: 'Doubts'),
                        BottomNavigationBarItem(icon: Icon(Icons.camera_alt_outlined), activeIcon: Icon(Icons.camera_alt), label: 'OMR'),
                        BottomNavigationBarItem(icon: Icon(Icons.menu_book_outlined), activeIcon: Icon(Icons.menu_book), label: 'NCERT'),
                        BottomNavigationBarItem(icon: Icon(Icons.sports_esports_outlined), activeIcon: Icon(Icons.sports_esports), label: 'Battle'),
                      ],
                    ),
                  ),
                ),
      debugShowCheckedModeBanner: false,
    );
  }
}
