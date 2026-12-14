import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:neet_coach_mobile/v2/core/api/api_client.dart';
import 'package:neet_coach_mobile/v2/core/billing/billing_service.dart';
import 'package:neet_coach_mobile/v2/core/widgets/neet_math_text.dart';
import 'package:neet_coach_mobile/v2/features/practice/data/live_syllabus_fallback.dart';
import 'package:neet_coach_mobile/v2/features/practice/presentation/test_engine_screen.dart';
import 'package:neet_coach_mobile/v2/features/dpp/presentation/dpp_screen.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('Enterprise Hardening Unit & Widget Tests', () {
    test('kLiveSyllabusFallback uses real Postgres IDs with zero legacy synthetic IDs', () {
      expect(kLiveSyllabusFallback.length, equals(3));
      final subjectIds = kLiveSyllabusFallback.map((s) => s['id']).toSet();
      expect(subjectIds, containsAll([1, 2, 3]));

      int totalChapters = 0;
      int totalTopics = 0;
      for (final sub in kLiveSyllabusFallback) {
        final chapters = sub['chapters'] as List<dynamic>;
        totalChapters += chapters.length;
        for (final ch in chapters) {
          final chId = ch['id'] as int;
          expect(chId, greaterThan(0));
          expect(ch['class_level'], anyOf([11, 12]));
          final topics = ch['topics'] as List<dynamic>;
          expect(topics.isNotEmpty, isTrue);
          totalTopics += topics.length;
          for (final t in topics) {
            final tId = t['id'] as int;
            expect(tId, greaterThan(0));
            final tName = (t['name'] as String).toLowerCase();
            expect(tName, isNot(equals('general')));
            expect(tName, isNot(equals('miscellaneous')));
          }
        }
      }

      expect(totalChapters, equals(80));
      expect(totalTopics, equals(648));
    });

    test('NativeBillingService exposes Play Store SKUs aligned with server contracts', () {
      expect(NativeBillingService.proProductId, equals('neet_pro_monthly'));
      expect(NativeBillingService.premiumProductId, equals('neet_premium_monthly'));
      final billing = NativeBillingService();
      expect(billing.purchaseUpdates, isA<Stream<BillingStatusEvent>>());
    });

    test('NeetApiClientSingleton & trackEvent fail-safe without throwing', () async {
      final client = NeetApiClient();
      final res = await client.trackEvent(
        event: 'unit_test_probe',
        properties: {'route': '/test', 'failure_reason': 'none'},
      );
      expect(res.statusCode, anyOf([200, 204]));
    });

    testWidgets('NeetMathText renders STEM LaTeX, chemistry notation, and markdown safely', (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              child: Column(
                children: [
                  NeetMathText(r'**Work-Energy Theorem:** $W = \Delta K = \frac{1}{2}mv^2$'),
                  NeetMathText(r'Reaction: $\ce{2H2 + O2 -> 2H2O}$'),
                  NeetMathText(r'Malformed equation fallback: $\frac{1}{$',),
                ],
              ),
            ),
          ),
        ),
      );
      await tester.pump();
      expect(tester.takeException(), isNull);
      expect(find.byType(NeetMathText), findsNWidgets(3));
    });

    testWidgets('NativeTestEngineScreen opens all 1..N questions and jumps directly to last question', (WidgetTester tester) async {
      final qs = List.generate(
        65,
        (i) => {
          'id': i + 1,
          'text': 'Mock PYQ Question ${i + 1}',
          'option_a': 'Alpha',
          'option_b': 'Beta',
          'option_c': 'Gamma',
          'option_d': 'Delta',
          'subject': 'physics',
        },
      );

      await tester.pumpWidget(
        MaterialApp(
          home: NativeTestEngineScreen(
            testTitle: 'NEET 2023 PYQ',
            initialTestData: {
              'testId': 'pyq_test_65',
              'questions': qs,
              'timeLimit': 3600,
            },
            onSubmitTest: (_) {},
          ),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.text('Q65 ⇥'), findsOneWidget);
      expect(find.text('All 65'), findsOneWidget);

      await tester.tap(find.text('Q65 ⇥'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 250));

      expect(find.textContaining('Q 65 of 65'), findsOneWidget);
      expect(find.text('Mock PYQ Question 65'), findsOneWidget);
    });

    testWidgets('NativeDppScreen renders Chapterwise 3-level DPP selector cleanly', (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: NativeDppScreen(),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(seconds: 1));

      expect(find.text('Chapterwise 3-Level DPP'), findsOneWidget);
      expect(find.text('L1 Easy'), findsWidgets);
      expect(find.text('L2 Medium'), findsWidgets);
      expect(find.text('L3 Hard'), findsWidgets);
    });
  });
}
