import 'package:flutter/material.dart';
import '../../../core/constants/tokens.dart';
import '../../../core/api/api_client.dart';
import '../../../core/cache/offline_cache.dart';
import '../../practice/presentation/test_configure_screen.dart';

class NativeAnalyticsScreen extends StatefulWidget {
  const NativeAnalyticsScreen({super.key});

  @override
  State<NativeAnalyticsScreen> createState() => _NativeAnalyticsScreenState();
}

class _NativeAnalyticsScreenState extends State<NativeAnalyticsScreen> {
  final NeetApiClient _apiClient = NeetApiClient();
  bool _isLoading = true;
  bool _hasError = false;
  Map<String, dynamic>? _performanceData;

  @override
  void initState() {
    super.initState();
    _loadCachedPerformance();
    _loadPerformance();
  }

  Future<void> _loadCachedPerformance() async {
    final cached = await OfflineCacheService.getCachedUserData('performance');
    if (cached is Map<String, dynamic> && mounted) {
      setState(() {
        _performanceData = cached;
        _isLoading = false;
      });
    }
  }

  Future<void> _loadPerformance() async {
    setState(() {
      if (_performanceData == null) _isLoading = true;
      _hasError = false;
    });
    try {
      final res = await _apiClient.getPerformance();
      if (mounted) {
        setState(() {
          _isLoading = false;
          if (res.statusCode == 200 && res.data is Map<String, dynamic>) {
            _performanceData = res.data as Map<String, dynamic>;
            OfflineCacheService.cacheUserData('performance', _performanceData, ttlSeconds: 3600);
          }
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          if (_performanceData == null) _hasError = true;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final overallStats = _performanceData?['overallStats'] as Map<String, dynamic>? ?? {};
    final rankPrediction = _performanceData?['rankPrediction'] as Map<String, dynamic>? ?? {};
    final subjectPerf = (_performanceData?['subjectPerformance'] as List<dynamic>?) ?? [];
    final weakAreas = (_performanceData?['weakAreas'] as List<dynamic>?) ?? [];
    final strongAreas = (_performanceData?['strongAreas'] as List<dynamic>?) ?? [];
    final chapterStrength = (_performanceData?['chapterStrength'] as List<dynamic>?) ?? [];
    final testHistory = (_performanceData?['testHistory'] as List<dynamic>?) ?? [];

    final totalTests = overallStats['total_tests'] as int? ?? 0;
    final avgAccuracy = (overallStats['avg_accuracy'] as num? ?? 0).toDouble();
    final avgScore = (overallStats['avg_score'] as num? ?? 0).toInt();
    final bestScore = (overallStats['best_score'] as num? ?? 0).toInt();

    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        backgroundColor: NeetTokens.bgSecondary,
        elevation: 0,
        title: Text(
          'Performance Analytics',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w800,
            color: NeetTokens.textPrimary,
          ),
        ),
      ),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _loadPerformance,
          color: NeetTokens.accentPrimary,
          child: _isLoading && _performanceData == null
              ? Center(child: CircularProgressIndicator(color: NeetTokens.accentGlow))
              : (_performanceData == null || totalTests == 0)
                  ? ListView(
                      padding: const EdgeInsets.all(24),
                      children: [
                        Container(
                          padding: const EdgeInsets.all(24),
                          decoration: BoxDecoration(
                            color: NeetTokens.bgSecondary,
                            borderRadius: BorderRadius.circular(NeetTokens.radiusLg),
                            border: Border.all(color: NeetTokens.border),
                          ),
                          child: Column(
                            children: [
                              Icon(
                                _hasError ? Icons.cloud_off_rounded : Icons.insights_outlined,
                                color: _hasError ? NeetTokens.warning : NeetTokens.accentPrimary,
                                size: 42,
                              ),
                              const SizedBox(height: 12),
                              Text(
                                _hasError ? 'Unable to Load Analytics' : 'No Analytics Recorded Yet',
                                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                _hasError
                                    ? 'Could not reach the server. Pull down or tap Retry once connected.'
                                    : 'Complete your first NEET mock or custom practice test to unlock your real Rank Predictor and accuracy breakdown.',
                                textAlign: TextAlign.center,
                                style: TextStyle(fontSize: 13, color: NeetTokens.textMuted, height: 1.4),
                              ),
                              const SizedBox(height: 20),
                              Row(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  ElevatedButton(
                                    onPressed: () {
                                      Navigator.push(
                                        context,
                                        MaterialPageRoute(builder: (_) => const NativeTestConfigureScreen()),
                                      );
                                    },
                                    style: ElevatedButton.styleFrom(backgroundColor: NeetTokens.accentPrimary),
                                    child: const Text('Start Practice Test', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
                                  ),
                                  const SizedBox(width: 12),
                                  OutlinedButton(
                                    onPressed: _loadPerformance,
                                    child: const Text('Retry'),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    )
                  : ListView(
                  padding: const EdgeInsets.all(20),
                  children: [
                    // Top 4 Stat Cards
                    Row(
                      children: [
                        Expanded(child: _buildStatCard('Total Tests', '$totalTests', Icons.assignment_outlined, NeetTokens.accentPrimary)),
                        const SizedBox(width: 10),
                        Expanded(child: _buildStatCard('Avg Accuracy', '${avgAccuracy.toStringAsFixed(1)}%', Icons.track_changes_outlined, NeetTokens.biologyColor)),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Expanded(child: _buildStatCard('Avg Score', '$avgScore pts', Icons.analytics_outlined, NeetTokens.chemistryColor)),
                        const SizedBox(width: 10),
                        Expanded(child: _buildStatCard('Best Score', '$bestScore pts', Icons.emoji_events_outlined, NeetTokens.physicsColor)),
                      ],
                    ),
                    const SizedBox(height: 20),

                    if (rankPrediction.isNotEmpty) ...[
                      _buildRankPredictionCard(rankPrediction),
                      const SizedBox(height: 20),
                    ],

                    // Subject Performance Section
                    Text('Subject-wise Accuracy', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary)),
                    const SizedBox(height: 12),
                    _buildSubjectPerformanceCard(subjectPerf),
                    const SizedBox(height: 20),

                    // Weak Areas Card
                    if (weakAreas.isNotEmpty) ...[
                      Text('Critical Weak Areas', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary)),
                      const SizedBox(height: 12),
                      ...weakAreas.map((w) => _buildAreaTile(w, isWeak: true)),
                      const SizedBox(height: 20),
                    ],

                    // Strong Areas Card
                    if (strongAreas.isNotEmpty) ...[
                      Text('High Mastery Strengths', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary)),
                      const SizedBox(height: 12),
                      ...strongAreas.map((s) => _buildAreaTile(s, isWeak: false)),
                      const SizedBox(height: 20),
                    ],

                    // Chapter Strength Mastery
                    if (chapterStrength.isNotEmpty) ...[
                      Text('Chapter Mastery Level', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary)),
                      const SizedBox(height: 12),
                      _buildChapterStrengthCard(chapterStrength),
                      const SizedBox(height: 20),
                    ],

                    // Test History
                    Text('Recent Test History', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary)),
                    const SizedBox(height: 12),
                    if (testHistory.isEmpty)
                      Container(
                        padding: const EdgeInsets.all(24),
                        decoration: BoxDecoration(
                          color: NeetTokens.bgSecondary,
                          borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                          border: Border.all(color: NeetTokens.border),
                        ),
                        child: Center(
                          child: Column(
                            children: [
                              Icon(Icons.history_toggle_off_rounded, color: NeetTokens.textMuted, size: 36),
                              const SizedBox(height: 8),
                              Text('No test attempts recorded yet', style: TextStyle(color: NeetTokens.textMuted, fontSize: 13)),
                              const SizedBox(height: 12),
                              ElevatedButton(
                                onPressed: () {
                                  Navigator.push(
                                    context,
                                    MaterialPageRoute(builder: (_) => const NativeTestConfigureScreen()),
                                  );
                                },
                                style: ElevatedButton.styleFrom(backgroundColor: NeetTokens.accentPrimary),
                                child: const Text('Take Your First Test', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                              ),
                            ],
                          ),
                        ),
                      )
                    else
                      ...testHistory.map((t) => _buildTestHistoryTile(t)),

                    const SizedBox(height: 24),
                  ],
                ),
        ),
      ),
    );
  }

  Widget _buildStatCard(String label, String value, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: NeetTokens.bgSecondary,
        borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
        border: Border.all(color: NeetTokens.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: color, size: 20),
          const SizedBox(height: 10),
          Text(
            value,
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: NeetTokens.textPrimary),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: NeetTokens.textMuted),
          ),
        ],
      ),
    );
  }

  Widget _buildRankPredictionCard(Map<String, dynamic> rankPrediction) {
    final predictedScore = rankPrediction['predictedScore'] ?? '--';
    final predictedRank = rankPrediction['predictedRank'] ?? '--';
    final percentile = (rankPrediction['percentile'] as num?)?.toDouble() ?? 0.0;
    final college = rankPrediction['collegePossibility']?.toString() ?? 'Complete tests to generate your college prediction band.';

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: NeetTokens.cardGradient,
        borderRadius: BorderRadius.circular(NeetTokens.radiusLg),
        border: Border.all(color: NeetTokens.accentPrimary.withValues(alpha: 0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.workspace_premium_rounded, color: NeetTokens.accentPrimary, size: 20),
              const SizedBox(width: 8),
              Text(
                'AI NEET RANK PREDICTOR',
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: NeetTokens.accentPrimary, letterSpacing: 1.1),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Predicted Score', style: TextStyle(fontSize: 11, color: NeetTokens.textMuted)),
                    const SizedBox(height: 2),
                    Text('$predictedScore/720', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: NeetTokens.textPrimary)),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Predicted AIR', style: TextStyle(fontSize: 11, color: NeetTokens.textMuted)),
                    const SizedBox(height: 2),
                    Text('#$predictedRank', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: NeetTokens.accentPrimary)),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Percentile', style: TextStyle(fontSize: 11, color: NeetTokens.textMuted)),
                    const SizedBox(height: 2),
                    Text('${percentile.toStringAsFixed(1)}%', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: NeetTokens.biologyColor)),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: NeetTokens.bgPrimary.withValues(alpha: 0.5),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Row(
              children: [
                Icon(Icons.local_hospital_outlined, size: 16, color: NeetTokens.biologyColor),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    college,
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: NeetTokens.textSecondary),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSubjectPerformanceCard(List<dynamic> subjects) {
    if (subjects.isEmpty) {
      return Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: NeetTokens.bgSecondary,
          borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
          border: Border.all(color: NeetTokens.border),
        ),
        child: const Text(
          'Take a test across Physics, Chemistry, or Biology to unlock your real subject-wise breakdown.',
          style: TextStyle(fontSize: 13, color: NeetTokens.textSecondary),
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: NeetTokens.bgSecondary,
        borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
        border: Border.all(color: NeetTokens.border),
      ),
      child: Column(
        children: subjects.map((s) {
          final name = s['name']?.toString() ?? 'Subject';
          final acc = (s['avg_accuracy'] as num? ?? 0).toDouble();
          final attempted = s['total_attempted'] as int? ?? 0;
          final correct = s['total_correct'] as int? ?? 0;

          Color subjectColor = NeetTokens.accentPrimary;
          if (name.toLowerCase() == 'biology') subjectColor = NeetTokens.biologyColor;
          if (name.toLowerCase() == 'chemistry') subjectColor = NeetTokens.chemistryColor;
          if (name.toLowerCase() == 'physics') subjectColor = NeetTokens.physicsColor;

          return Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(name, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: NeetTokens.textPrimary)),
                    Text('${acc.toStringAsFixed(0)}%', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: subjectColor)),
                  ],
                ),
                const SizedBox(height: 6),
                ClipRRect(
                  borderRadius: BorderRadius.circular(4),
                  child: LinearProgressIndicator(
                    value: (acc / 100).clamp(0.0, 1.0),
                    minHeight: 8,
                    backgroundColor: NeetTokens.bgTertiary,
                    valueColor: AlwaysStoppedAnimation<Color>(subjectColor),
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '$attempted questions attempted • $correct correct',
                  style: TextStyle(fontSize: 11, color: NeetTokens.textMuted),
                ),
              ],
            ),
          );
        }).toList(),
      ),
    );
  }

  Widget _buildAreaTile(dynamic area, {required bool isWeak}) {
    final topic = area['topic_name']?.toString() ?? 'Topic';
    final chapter = area['chapter_name']?.toString() ?? '';
    final subject = area['subject_name']?.toString() ?? '';
    final acc = (area['accuracy'] as num? ?? 0).toDouble();
    final color = isWeak ? NeetTokens.error : NeetTokens.biologyColor;

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: NeetTokens.bgSecondary,
        borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
        border: Border.all(color: color.withValues(alpha: 0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  topic,
                  style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: NeetTokens.textPrimary),
                ),
              ),
              Text(
                '${acc.toStringAsFixed(0)}% Acc',
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: color),
              ),
            ],
          ),
          if (chapter.isNotEmpty || subject.isNotEmpty) ...[
            const SizedBox(height: 4),
            Text(
              [chapter, subject].where((s) => s.isNotEmpty).join(' • '),
              style: TextStyle(fontSize: 11, color: NeetTokens.textMuted),
            ),
          ],
          if (isWeak) ...[
            const SizedBox(height: 10),
            SizedBox(
              height: 32,
              child: OutlinedButton(
                onPressed: () {
                  NeetTokens.hapticSelection();
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => NativeTestConfigureScreen(
                        initialType: 'custom',
                        initialTopic: topic,
                      ),
                    ),
                  );
                },
                style: OutlinedButton.styleFrom(
                  side: BorderSide(color: color.withValues(alpha: 0.5)),
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
                ),
                child: Text(
                  'Practice this Weak Area →',
                  style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: color),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildChapterStrengthCard(List<dynamic> chapters) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: NeetTokens.bgSecondary,
        borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
        border: Border.all(color: NeetTokens.border),
      ),
      child: Column(
        children: chapters.take(6).map((c) {
          final name = c['name']?.toString() ?? 'Chapter';
          final acc = (c['accuracy'] as num? ?? 0).toDouble();
          final color = acc >= 70
              ? NeetTokens.biologyColor
              : (acc >= 45 ? NeetTokens.warning : NeetTokens.error);

          return Padding(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Row(
              children: [
                Expanded(
                  flex: 2,
                  child: Text(
                    name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: NeetTokens.textSecondary),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  flex: 3,
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(4),
                    child: LinearProgressIndicator(
                      value: (acc / 100).clamp(0.0, 1.0),
                      minHeight: 6,
                      backgroundColor: NeetTokens.bgTertiary,
                      valueColor: AlwaysStoppedAnimation<Color>(color),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                SizedBox(
                  width: 36,
                  child: Text(
                    '${acc.toStringAsFixed(0)}%',
                    textAlign: TextAlign.end,
                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: color),
                  ),
                ),
              ],
            ),
          );
        }).toList(),
      ),
    );
  }

  Widget _buildTestHistoryTile(dynamic test) {
    final type = test['type']?.toString().toUpperCase() ?? 'CUSTOM';
    final score = (test['score'] as num? ?? 0).toDouble();
    final totalQ = (test['total_questions'] as num?)?.toInt() ?? 0;
    final totalMarks = (test['total_marks'] as num?)?.toInt() ?? (totalQ > 0 ? totalQ * 4 : 720);
    final correct = (test['correct_count'] as num?)?.toInt() ?? 0;
    final completedAt = test['completed_at']?.toString() ?? '';
    final dateStr = completedAt.length >= 10 ? completedAt.substring(0, 10) : 'Recent';

    final acc = totalQ > 0 ? (correct / totalQ * 100).toStringAsFixed(0) : '0';

    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: NeetTokens.bgSecondary,
        borderRadius: BorderRadius.circular(NeetTokens.radiusSm),
        border: Border.all(color: NeetTokens.border),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '$type Test',
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: NeetTokens.textPrimary),
              ),
              const SizedBox(height: 2),
              Text(
                '$correct / $totalQ Correct • $acc% Acc',
                style: TextStyle(fontSize: 11, color: NeetTokens.textMuted),
              ),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                '${score.toStringAsFixed(0)} / $totalMarks',
                style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: NeetTokens.accentPrimary),
              ),
              const SizedBox(height: 2),
              Text(
                dateStr,
                style: TextStyle(fontSize: 11, color: NeetTokens.textMuted),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
