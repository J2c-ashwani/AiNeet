import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:neet_coach_mobile/v2/core/api/api_client.dart';
import 'package:neet_coach_mobile/v2/core/billing/billing_service.dart';
import 'package:neet_coach_mobile/v2/core/widgets/neet_math_text.dart';
import 'package:neet_coach_mobile/v2/features/practice/data/live_syllabus_fallback.dart';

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
          // Legacy fake syllabus used 101..311 chapter IDs where 107..311 never existed in DB
          expect(chId, lessThanOrEqualTo(106));
          final topics = ch['topics'] as List<dynamic>;
          totalTopics += topics.length;
          for (final t in topics) {
            final tId = t['id'] as int;
            // Legacy fake syllabus used 1001..3039 topic IDs
            expect(tId, lessThan(1000));
          }
        }
      }

      expect(totalChapters, equals(74));
      expect(totalTopics, equals(407));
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
  });
}
