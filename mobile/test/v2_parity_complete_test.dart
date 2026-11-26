import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:neet_coach_mobile/v2/core/cache/offline_cache.dart';
import 'package:neet_coach_mobile/v2/features/study_plan/presentation/study_plan_screen.dart';
import 'package:neet_coach_mobile/v2/features/blueprint/presentation/blueprint_screen.dart';
import 'package:neet_coach_mobile/v2/features/revision/presentation/revision_manager_screen.dart';
import 'package:neet_coach_mobile/v2/features/leaderboard/presentation/leaderboard_screen.dart';
import 'package:neet_coach_mobile/v2/features/analytics/presentation/analytics_screen.dart';

Future<void> _settleNetworkFallback(WidgetTester tester) async {
  for (int i = 0; i < 4; i++) {
    await tester.runAsync(() => Future.delayed(const Duration(milliseconds: 50)));
    await tester.pump(const Duration(milliseconds: 500));
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('V2 100% Parity Features Verification (Honest Empty States & Live Data)', () {
    setUp(() async {
      await OfflineCacheService.clearAll();
    });

    testWidgets('NativeStudyPlanScreen shows honest empty state offline and renders cached plan when present', (WidgetTester tester) async {
      tester.view.physicalSize = const Size(1080, 2400);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(const MaterialApp(home: NativeStudyPlanScreen()));
      await _settleNetworkFallback(tester);

      expect(find.text('AI Study Plan'), findsOneWidget);
      expect(find.textContaining('Daily Goal: 11 Hours'), findsNothing);
      expect(find.byType(OutlinedButton), findsOneWidget);

      await OfflineCacheService.cacheUserData('study_plan', {
        'plan': {
          'totalStudyHours': 6,
          'date': 'Today',
          'plan': [
            {'time': '6:00 AM - 8:00 AM', 'activity': 'Electrostatics Numericals', 'type': 'study', 'subject': 'Physics', 'duration': 120},
          ],
          'recommendations': ['Focus on Gauss Law problems'],
        }
      });

      await tester.pumpWidget(const MaterialApp(home: NativeStudyPlanScreen(key: ValueKey('cached_plan'))));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 50));

      expect(find.text('Daily Goal: 6 Hours'), findsOneWidget);
      expect(find.text('Daily Timeline'), findsOneWidget);
      expect(find.text('Electrostatics Numericals'), findsOneWidget);
    });

    testWidgets('NativeBlueprintScreen renders subjects and honest empty state when offline without cache', (WidgetTester tester) async {
      tester.view.physicalSize = const Size(1080, 2400);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(const MaterialApp(home: NativeBlueprintScreen()));
      await _settleNetworkFallback(tester);

      expect(find.text('NEET Weightage Blueprint'), findsOneWidget);
      expect(find.text('Biology'), findsOneWidget);
      expect(find.text('Physics'), findsOneWidget);
      expect(find.text('Chemistry'), findsOneWidget);
      expect(find.text('Blueprint Data Unavailable Offline'), findsOneWidget);
    });

    testWidgets('NativeRevisionManagerScreen shows caught-up state when empty and renders flashcard when due', (WidgetTester tester) async {
      tester.view.physicalSize = const Size(1080, 2400);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(const MaterialApp(home: NativeRevisionManagerScreen()));
      await _settleNetworkFallback(tester);

      expect(find.text('Spaced Repetition Flashcards'), findsOneWidget);
      expect(find.text('All Caught Up!'), findsOneWidget);

      await OfflineCacheService.cacheUserData('revision_queue', {
        'reviews': [
          {
            'question_id': 42,
            'text': r'Find kinetic energy when $v = 2$ m/s',
            'subject_name': 'Physics',
            'correct_option': 'B',
            'explanation': r'$K = \frac{1}{2}mv^2$',
          },
        ],
      });

      await tester.pumpWidget(const MaterialApp(home: NativeRevisionManagerScreen(key: ValueKey('cached_rev'))));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 50));

      expect(find.textContaining('Card 1 of 1'), findsOneWidget);
      expect(find.text('Show Answer & Solution'), findsOneWidget);

      await tester.tap(find.text('Show Answer & Solution'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.textContaining('CORRECT ANSWER: OPTION B'), findsOneWidget);
      expect(find.text('Hard'), findsOneWidget);
      expect(find.text('Good'), findsOneWidget);
      expect(find.text('Easy'), findsOneWidget);
    });

    testWidgets('NativeLeaderboardScreen renders honest empty state without fake toppers and renders cached ranks', (WidgetTester tester) async {
      tester.view.physicalSize = const Size(1080, 2400);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(const MaterialApp(home: NativeLeaderboardScreen()));
      await _settleNetworkFallback(tester);

      expect(find.text('NEET All-India Leaderboard'), findsOneWidget);
      expect(find.text('Aarav Sharma'), findsNothing);
      expect(find.text('Diya Patel'), findsNothing);
      expect(find.byType(OutlinedButton), findsOneWidget);

      await OfflineCacheService.cacheUserData('leaderboard', {
        'leaderboard': [
          {'rank': 1, 'name': 'Test Ranker', 'xp': 1200, 'streak': 5, 'testCount': 4, 'avgScore': 610, 'initial': 'T'},
        ],
      });

      await tester.pumpWidget(const MaterialApp(home: NativeLeaderboardScreen(key: ValueKey('cached_lb'))));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 50));

      expect(find.text('🥇'), findsOneWidget);
      expect(find.text('Test Ranker'), findsOneWidget);
    });

    testWidgets('NativeAnalyticsScreen hides fake scores when 0 tests taken and renders real stats from cache', (WidgetTester tester) async {
      tester.view.physicalSize = const Size(1080, 2400);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(const MaterialApp(home: NativeAnalyticsScreen()));
      await _settleNetworkFallback(tester);

      expect(find.text('Performance Analytics'), findsOneWidget);
      expect(find.text('560/720'), findsNothing);
      expect(find.byType(OutlinedButton), findsOneWidget);

      await OfflineCacheService.cacheUserData('performance', {
        'overallStats': {'total_tests': 3, 'avg_accuracy': 82.0, 'avg_score': 580, 'best_score': 640},
        'rankPrediction': {'predictedScore': 590, 'predictedRank': 21000, 'percentile': 98.1, 'collegePossibility': 'Strong Govt Seat Chance'},
        'subjectPerformance': [
          {'name': 'Biology', 'avg_accuracy': 85, 'total_attempted': 90, 'total_correct': 76},
        ],
        'weakAreas': [],
        'strongAreas': [],
        'chapterStrength': [],
        'testHistory': [],
      });

      await tester.pumpWidget(const MaterialApp(home: NativeAnalyticsScreen(key: ValueKey('cached_perf'))));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 50));

      expect(find.text('Total Tests'), findsOneWidget);
      expect(find.text('Avg Accuracy'), findsOneWidget);
      expect(find.text('AI NEET RANK PREDICTOR'), findsOneWidget);
      expect(find.text('Subject-wise Accuracy'), findsOneWidget);
    });
  });
}
