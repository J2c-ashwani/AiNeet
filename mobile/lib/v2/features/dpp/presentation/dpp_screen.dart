import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import '../../../core/api/api_client.dart';
import '../../../core/constants/tokens.dart';
import '../../../core/widgets/neet_math_text.dart';
import '../../practice/data/live_syllabus_fallback.dart';

/// Native V2 Chapterwise 3-Level DPP Practice Browser & Untimed Practice Sheet Player.
class NativeDppScreen extends StatefulWidget {
  final int? initialChapterId;
  final String? initialChapterName;
  final String initialDifficulty;

  const NativeDppScreen({
    super.key,
    this.initialChapterId,
    this.initialChapterName,
    this.initialDifficulty = 'easy',
  });

  @override
  State<NativeDppScreen> createState() => _NativeDppScreenState();
}

class _NativeDppScreenState extends State<NativeDppScreen> {
  final NeetApiClient _apiClient = NeetApiClient();
  final TextEditingController _searchCtrl = TextEditingController();

  String _subject = 'all';
  String _classFilter = 'all';
  String _search = '';
  bool _isLoading = false;
  String? _error;
  List<Map<String, dynamic>> _chapters = [];

  List<Map<String, dynamic>> _buildFallbackCatalog() {
    final List<Map<String, dynamic>> fallbackList = [];
    for (final s in kLiveSyllabusFallback) {
      final sId = (s['id'] as num?)?.toInt() ?? 1;
      final sName = s['name']?.toString() ?? 'NEET';
      for (final ch in (s['chapters'] as List<dynamic>? ?? [])) {
        final chMap = Map<String, dynamic>.from(ch as Map);
        final qc = chMap['question_counts'] is Map
            ? Map<String, dynamic>.from(chMap['question_counts'] as Map)
            : {'easy': 10, 'medium': 10, 'hard': 8};
        fallbackList.add({
          'id': chMap['id'],
          'subject_id': sId,
          'subject_name': sName,
          'name': chMap['name'],
          'class_level': chMap['class_level'] ?? 11,
          'order_index': chMap['order_index'] ?? 1,
          'counts': qc,
          'progress': {
            'easy': {'attempted': 0, 'correct': 0},
            'medium': {'attempted': 0, 'correct': 0},
            'hard': {'attempted': 0, 'correct': 0},
          },
        });
      }
    }
    return fallbackList;
  }

  @override
  void initState() {
    super.initState();
    _chapters = _buildFallbackCatalog();
    _loadChapters();
    if (widget.initialChapterId != null) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        _openChapterSheet(
          chapterId: widget.initialChapterId!,
          chapterName: widget.initialChapterName ?? 'Chapter DPP',
          difficulty: widget.initialDifficulty,
        );
      });
    }
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadChapters() async {
    try {
      final res = await _apiClient.getDppChapters();
      if (res.statusCode == 200 && res.data is Map) {
        final raw = (res.data['chapters'] as List<dynamic>?) ?? [];
        if (mounted && raw.isNotEmpty) {
          setState(() {
            _chapters = raw.map((e) => Map<String, dynamic>.from(e as Map)).toList();
            _isLoading = false;
            _error = null;
          });
        }
        return;
      }
    } catch (_) {
      if (mounted && _chapters.isEmpty) {
        setState(() {
          _chapters = _buildFallbackCatalog();
          _isLoading = false;
          _error = 'Showing offline catalog. Connect to internet to solve DPPs & save progress.';
        });
      }
    }
  }

  void _openChapterSheet({
    required int chapterId,
    required String chapterName,
    String difficulty = 'easy',
  }) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => _DppPracticeSheetScreen(
          chapterId: chapterId,
          chapterName: chapterName,
          initialDifficulty: difficulty,
        ),
      ),
    ).then((_) => _loadChapters());
  }

  Color _subjectColor(int subjectId) {
    if (subjectId == 2) return NeetTokens.chemistryColor;
    if (subjectId == 3) return NeetTokens.biologyColor;
    return NeetTokens.physicsColor;
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _chapters.where((ch) {
      final sName = (ch['subject_name'] ?? '').toString().toLowerCase();
      if (_subject != 'all' && sName != _subject) return false;
      final cl = (ch['class_level'] ?? '').toString();
      if (_classFilter != 'all' && cl != _classFilter) return false;
      if (_search.trim().isNotEmpty) {
        final q = _search.trim().toLowerCase();
        if (!(ch['name'] ?? '').toString().toLowerCase().contains(q)) return false;
      }
      return true;
    }).toList();

    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        backgroundColor: NeetTokens.bgSecondary,
        elevation: 0,
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Chapterwise 3-Level DPP',
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
            ),
            Text(
              'Practice Level 1 → 2 → 3 before taking mock tests',
              style: TextStyle(fontSize: 11, color: NeetTokens.textMuted),
            ),
          ],
        ),
      ),
      body: SafeArea(
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 10),
              color: NeetTokens.bgSecondary.withValues(alpha: 0.6),
              child: Column(
                children: [
                  TextField(
                    controller: _searchCtrl,
                    onChanged: (v) => setState(() => _search = v),
                    style: const TextStyle(color: NeetTokens.textPrimary, fontSize: 13),
                    decoration: InputDecoration(
                      hintText: 'Search any of 80 NCERT chapters (e.g. Kinematics, Cell)...',
                      hintStyle: const TextStyle(color: NeetTokens.textMuted, fontSize: 12),
                      prefixIcon: const Icon(Icons.search, color: NeetTokens.textMuted, size: 18),
                      filled: true,
                      fillColor: NeetTokens.bgCard,
                      contentPadding: const EdgeInsets.symmetric(vertical: 10, horizontal: 12),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(10),
                        borderSide: BorderSide(color: NeetTokens.border),
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        for (final item in const [
                          ['all', 'All Subjects'],
                          ['physics', '⚡ Physics'],
                          ['chemistry', '🧪 Chemistry'],
                          ['biology', '🧬 Biology'],
                        ])
                          Padding(
                            padding: const EdgeInsets.only(right: 6),
                            child: ChoiceChip(
                              label: Text(item[1]),
                              selected: _subject == item[0],
                              onSelected: (_) => setState(() => _subject = item[0]),
                              selectedColor: NeetTokens.accentPrimary,
                              backgroundColor: NeetTokens.bgCard,
                              labelStyle: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: _subject == item[0] ? Colors.white : NeetTokens.textSecondary,
                              ),
                            ),
                          ),
                        const SizedBox(width: 8),
                        for (final cls in const [
                          ['all', 'Cl 11+12'],
                          ['11', 'Class 11'],
                          ['12', 'Class 12'],
                        ])
                          Padding(
                            padding: const EdgeInsets.only(right: 6),
                            child: ChoiceChip(
                              label: Text(cls[1]),
                              selected: _classFilter == cls[0],
                              onSelected: (_) => setState(() => _classFilter = cls[0]),
                              selectedColor: NeetTokens.biologyColor,
                              backgroundColor: NeetTokens.bgCard,
                              labelStyle: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: _classFilter == cls[0] ? Colors.white : NeetTokens.textSecondary,
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            if (_error != null)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                color: NeetTokens.warning.withValues(alpha: 0.12),
                child: Text(_error!, style: const TextStyle(fontSize: 11, color: NeetTokens.warning)),
              ),
            Expanded(
              child: _isLoading
                  ? const Center(child: CircularProgressIndicator(color: NeetTokens.accentPrimary))
                  : filtered.isEmpty
                      ? const Center(
                          child: Text('No chapters match your filter.', style: TextStyle(color: NeetTokens.textMuted)),
                        )
                      : ListView.builder(
                          padding: const EdgeInsets.all(16),
                          itemCount: filtered.length,
                          itemBuilder: (_, idx) {
                            final ch = filtered[idx];
                            final chId = (ch['id'] as num).toInt();
                            final sId = (ch['subject_id'] as num?)?.toInt() ?? 1;
                            final sColor = _subjectColor(sId);
                            final counts = (ch['counts'] as Map?) ?? {};
                            final prog = (ch['progress'] as Map?) ?? {};

                            return Container(
                              margin: const EdgeInsets.only(bottom: 12),
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: NeetTokens.bgSecondary,
                                borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                                border: Border.all(color: NeetTokens.border),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                        decoration: BoxDecoration(
                                          color: sColor.withValues(alpha: 0.16),
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                        child: Text(
                                          '${ch['subject_name']} • Cl ${ch['class_level'] ?? 11}',
                                          style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: sColor),
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                  Text(
                                    ch['name']?.toString() ?? 'Chapter',
                                    style: const TextStyle(
                                      fontSize: 15,
                                      fontWeight: FontWeight.w800,
                                      color: NeetTokens.textPrimary,
                                    ),
                                  ),
                                  const SizedBox(height: 10),
                                  Row(
                                    children: [
                                      Expanded(
                                        child: _buildLevelLaunchTile(
                                          label: 'L1 Easy',
                                          sub: 'NCERT Direct',
                                          total: (counts['easy'] as num?)?.toInt() ?? 0,
                                          attempted: ((prog['easy'] as Map?)?['attempted'] as num?)?.toInt() ?? 0,
                                          color: NeetTokens.biologyColor,
                                          onTap: () => _openChapterSheet(
                                            chapterId: chId,
                                            chapterName: ch['name']?.toString() ?? 'Chapter',
                                            difficulty: 'easy',
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 8),
                                      Expanded(
                                        child: _buildLevelLaunchTile(
                                          label: 'L2 Medium',
                                          sub: 'NEET Pattern',
                                          total: (counts['medium'] as num?)?.toInt() ?? 0,
                                          attempted: ((prog['medium'] as Map?)?['attempted'] as num?)?.toInt() ?? 0,
                                          color: NeetTokens.physicsColor,
                                          onTap: () => _openChapterSheet(
                                            chapterId: chId,
                                            chapterName: ch['name']?.toString() ?? 'Chapter',
                                            difficulty: 'medium',
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 8),
                                      Expanded(
                                        child: _buildLevelLaunchTile(
                                          label: 'L3 Hard',
                                          sub: 'Rank Booster',
                                          total: (counts['hard'] as num?)?.toInt() ?? 0,
                                          attempted: ((prog['hard'] as Map?)?['attempted'] as num?)?.toInt() ?? 0,
                                          color: NeetTokens.warning,
                                          onTap: () => _openChapterSheet(
                                            chapterId: chId,
                                            chapterName: ch['name']?.toString() ?? 'Chapter',
                                            difficulty: 'hard',
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            );
                          },
                        ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLevelLaunchTile({
    required String label,
    required String sub,
    required int total,
    required int attempted,
    required Color color,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: total > 0 ? onTap : null,
      borderRadius: BorderRadius.circular(10),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: color.withValues(alpha: 0.4)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: color)),
            Text(sub, style: const TextStyle(fontSize: 9, color: NeetTokens.textMuted)),
            const SizedBox(height: 4),
            Text(
              '$attempted/$total done',
              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: NeetTokens.textPrimary),
            ),
          ],
        ),
      ),
    );
  }
}

class _DppPracticeSheetScreen extends StatefulWidget {
  final int chapterId;
  final String chapterName;
  final String initialDifficulty;

  const _DppPracticeSheetScreen({
    required this.chapterId,
    required this.chapterName,
    required this.initialDifficulty,
  });

  @override
  State<_DppPracticeSheetScreen> createState() => _DppPracticeSheetScreenState();
}

class _DppPracticeSheetScreenState extends State<_DppPracticeSheetScreen> {
  final NeetApiClient _apiClient = NeetApiClient();
  final PageController _pageCtrl = PageController();
  final ScrollController _stripCtrl = ScrollController();

  late String _difficulty;
  bool _isLoading = true;
  bool _isChecking = false;
  String? _error;
  List<Map<String, dynamic>> _questions = [];
  Map<String, dynamic> _levelStats = {};
  int _currentIndex = 0;

  final Map<int, String> _selectedPending = {};
  final Map<int, Map<String, dynamic>> _evaluated = {};

  @override
  void initState() {
    super.initState();
    _difficulty = widget.initialDifficulty;
    _fetchSheet();
  }

  @override
  void dispose() {
    _pageCtrl.dispose();
    _stripCtrl.dispose();
    super.dispose();
  }

  Future<void> _fetchSheet() async {
    setState(() {
      _isLoading = true;
      _error = null;
      _currentIndex = 0;
      _selectedPending.clear();
      _evaluated.clear();
    });

    try {
      final res = await _apiClient.getDppSheet(
        chapterId: widget.chapterId,
        difficulty: _difficulty,
      );
      if (res.statusCode == 200 && res.data is Map) {
        final rawQs = (res.data['questions'] as List<dynamic>?) ?? [];
        final parsed = rawQs.map((e) => Map<String, dynamic>.from(e as Map)).toList();
        final evalMap = <int, Map<String, dynamic>>{};
        for (int i = 0; i < parsed.length; i++) {
          final q = parsed[i];
          final prev = q['user_attempt'];
          if (prev is Map) {
            evalMap[q['id'] as int] = {
              'selectedOption': prev['selected_option'],
              'isCorrect': prev['is_correct'] == true,
              'correctOption': prev['correct_option'],
              'explanation': prev['explanation'],
              'ncertReference': q['ncert_reference'],
            };
          }
        }
        if (mounted) {
          setState(() {
            _questions = parsed;
            _levelStats = Map<String, dynamic>.from((res.data['levelStats'] as Map?) ?? {});
            _evaluated.addAll(evalMap);
            _isLoading = false;
          });
          if (_pageCtrl.hasClients) _pageCtrl.jumpToPage(0);
        }
        return;
      }
      throw Exception('Unable to load DPP sheet');
    } catch (e) {
      String msg = 'Connect to internet to load DPP questions.';
      if (e is DioException && e.response?.data is Map) {
        msg = e.response!.data['error']?.toString() ?? msg;
      }
      if (mounted) {
        setState(() {
          _error = msg;
          _isLoading = false;
        });
      }
    }
  }

  Future<void> _checkAnswer(int qId) async {
    final selected = _selectedPending[qId];
    if (selected == null || _isChecking) return;

    setState(() => _isChecking = true);
    NeetTokens.hapticMedium();
    try {
      final res = await _apiClient.submitDppAnswer(
        questionId: qId,
        selectedOption: selected,
      );
      if (res.statusCode == 200 && res.data is Map && mounted) {
        final d = Map<String, dynamic>.from(res.data as Map);
        setState(() {
          _evaluated[qId] = d;
          _isChecking = false;
        });
        if (d['isCorrect'] == true) {
          NeetTokens.hapticSuccess();
        } else {
          NeetTokens.hapticLight();
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isChecking = false);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Could not verify answer. Check network and retry.')),
        );
      }
    }
  }

  Future<void> _resetCurrentSheet() async {
    try {
      await _apiClient.resetDppSheet(chapterId: widget.chapterId, difficulty: _difficulty);
      if (mounted) _fetchSheet();
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Sign in to reset saved DPP progress.')),
        );
      }
    }
  }

  void _jumpTo(int idx) {
    if (idx < 0 || idx >= _questions.length) return;
    _pageCtrl.jumpToPage(idx);
    setState(() => _currentIndex = idx);
    if (_stripCtrl.hasClients) {
      final target = (idx * 40.0 - 100.0).clamp(0.0, _stripCtrl.position.maxScrollExtent);
      _stripCtrl.animateTo(target, duration: const Duration(milliseconds: 220), curve: Curves.easeOut);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        backgroundColor: NeetTokens.bgSecondary,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'DPP: ${widget.chapterName}',
              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
            Text(
              'Untimed Practice • Instant NCERT Solution',
              style: const TextStyle(fontSize: 11, color: NeetTokens.biologyColor, fontWeight: FontWeight.w600),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: NeetTokens.textMuted),
            tooltip: 'Reset DPP Sheet',
            onPressed: _resetCurrentSheet,
          ),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: [
            // 3-Level Selector Bar
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              color: NeetTokens.bgSecondary,
              child: Row(
                children: [
                  for (final lvl in const [
                    ['easy', 'L1 Easy', NeetTokens.biologyColor],
                    ['medium', 'L2 Medium', NeetTokens.physicsColor],
                    ['hard', 'L3 Hard', NeetTokens.warning],
                  ])
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 4),
                        child: InkWell(
                          onTap: () {
                            if (_difficulty != lvl[0]) {
                              setState(() => _difficulty = lvl[0] as String);
                              _fetchSheet();
                            }
                          },
                          borderRadius: BorderRadius.circular(8),
                          child: Container(
                            padding: const EdgeInsets.symmetric(vertical: 8),
                            decoration: BoxDecoration(
                              color: _difficulty == lvl[0]
                                  ? (lvl[2] as Color).withValues(alpha: 0.22)
                                  : NeetTokens.bgCard,
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(
                                color: _difficulty == lvl[0] ? (lvl[2] as Color) : NeetTokens.border,
                                width: _difficulty == lvl[0] ? 1.8 : 1,
                              ),
                            ),
                            alignment: Alignment.center,
                            child: Text(
                              () {
                                final s = _levelStats[lvl[0]] as Map?;
                                final tot = s?['total'];
                                return tot != null ? '${lvl[1]} ($tot)' : (lvl[1] as String);
                              }(),
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w800,
                                color: _difficulty == lvl[0] ? (lvl[2] as Color) : NeetTokens.textSecondary,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),

            // Full 1..N Scrollable Question Jumper
            if (_questions.isNotEmpty)
              Container(
                height: 44,
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: NeetTokens.bgSecondary.withValues(alpha: 0.6),
                  border: Border(bottom: BorderSide(color: NeetTokens.border)),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: ListView.separated(
                        controller: _stripCtrl,
                        scrollDirection: Axis.horizontal,
                        itemCount: _questions.length,
                        separatorBuilder: (_, _) => const SizedBox(width: 6),
                        itemBuilder: (_, idx) {
                          final q = _questions[idx];
                          final qId = q['id'] as int;
                          final ev = _evaluated[qId];
                          final isCurrent = idx == _currentIndex;
                          Color bg = NeetTokens.bgCard;
                          Color txt = NeetTokens.textPrimary;
                          if (isCurrent) {
                            bg = NeetTokens.accentPrimary;
                            txt = Colors.white;
                          } else if (ev != null) {
                            bg = ev['isCorrect'] == true
                                ? NeetTokens.biologyColor.withValues(alpha: 0.25)
                                : NeetTokens.error.withValues(alpha: 0.25);
                          }
                          return GestureDetector(
                            onTap: () => _jumpTo(idx),
                            child: Container(
                              width: 34,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(
                                color: bg,
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(
                                  color: isCurrent
                                      ? Colors.white
                                      : ev != null
                                          ? (ev['isCorrect'] == true ? NeetTokens.biologyColor : NeetTokens.error)
                                          : NeetTokens.border,
                                ),
                              ),
                              child: Text('${idx + 1}', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: txt)),
                            ),
                          );
                        },
                      ),
                    ),
                    const SizedBox(width: 8),
                    InkWell(
                      onTap: () => _jumpTo(_questions.length - 1),
                      borderRadius: BorderRadius.circular(8),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: NeetTokens.accentPrimary.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          'Q${_questions.length} ⇥',
                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: NeetTokens.accentPrimary),
                        ),
                      ),
                    ),
                  ],
                ),
              ),

            Expanded(
              child: _isLoading
                  ? const Center(child: CircularProgressIndicator(color: NeetTokens.accentPrimary))
                  : _error != null
                      ? Center(
                          child: Padding(
                            padding: const EdgeInsets.all(24),
                            child: Text(_error!, textAlign: TextAlign.center, style: const TextStyle(color: NeetTokens.error)),
                          ),
                        )
                      : _questions.isEmpty
                          ? const Center(
                              child: Text('No questions in this level yet.', style: TextStyle(color: NeetTokens.textMuted)),
                            )
                          : PageView.builder(
                              controller: _pageCtrl,
                              itemCount: _questions.length,
                              onPageChanged: (idx) => setState(() => _currentIndex = idx),
                              itemBuilder: (_, qIdx) {
                                final q = _questions[qIdx];
                                final qId = q['id'] as int;
                                final eval = _evaluated[qId];
                                final selected = eval != null ? eval['selectedOption']?.toString() : _selectedPending[qId];
                                final correctOpt = eval?['correctOption']?.toString();
                                final options = [
                                  {'key': 'A', 'text': q['option_a']?.toString() ?? ''},
                                  {'key': 'B', 'text': q['option_b']?.toString() ?? ''},
                                  {'key': 'C', 'text': q['option_c']?.toString() ?? ''},
                                  {'key': 'D', 'text': q['option_d']?.toString() ?? ''},
                                ];

                                return SingleChildScrollView(
                                  padding: const EdgeInsets.all(18),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Wrap(
                                        spacing: 8,
                                        runSpacing: 6,
                                        children: [
                                          Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                            decoration: BoxDecoration(
                                              color: NeetTokens.accentPrimary.withValues(alpha: 0.16),
                                              borderRadius: BorderRadius.circular(6),
                                            ),
                                            child: Text(
                                              'Q ${qIdx + 1} of ${_questions.length}',
                                              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: NeetTokens.accentPrimary),
                                            ),
                                          ),
                                          if (q['topic_name'] != null)
                                            Container(
                                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                              decoration: BoxDecoration(
                                                color: NeetTokens.bgSecondary,
                                                borderRadius: BorderRadius.circular(6),
                                                border: Border.all(color: NeetTokens.border),
                                              ),
                                              child: Text(
                                                q['topic_name'].toString(),
                                                style: const TextStyle(fontSize: 11, color: NeetTokens.textSecondary),
                                              ),
                                            ),
                                        ],
                                      ),
                                      const SizedBox(height: 14),
                                      NeetMathText(
                                        q['text']?.toString() ?? '',
                                        style: const TextStyle(
                                          fontSize: 16,
                                          fontWeight: FontWeight.w600,
                                          color: NeetTokens.textPrimary,
                                          height: 1.5,
                                        ),
                                      ),
                                      const SizedBox(height: 18),
                                      ...options.map((opt) {
                                        final k = opt['key']!;
                                        final isSel = selected == k;
                                        final isRight = eval != null && correctOpt == k;
                                        final isWrongSel = eval != null && isSel && !isRight;

                                        Color borderCol = isSel ? NeetTokens.accentPrimary : NeetTokens.border;
                                        Color bgCol = NeetTokens.bgSecondary;
                                        if (isRight) {
                                          borderCol = NeetTokens.biologyColor;
                                          bgCol = NeetTokens.biologyColor.withValues(alpha: 0.16);
                                        } else if (isWrongSel) {
                                          borderCol = NeetTokens.error;
                                          bgCol = NeetTokens.error.withValues(alpha: 0.16);
                                        } else if (isSel) {
                                          bgCol = NeetTokens.accentPrimary.withValues(alpha: 0.14);
                                        }

                                        return Padding(
                                          padding: const EdgeInsets.only(bottom: 10),
                                          child: InkWell(
                                            onTap: eval != null
                                                ? null
                                                : () {
                                                    NeetTokens.hapticSelection();
                                                    setState(() => _selectedPending[qId] = k);
                                                  },
                                            borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                                            child: Container(
                                              padding: const EdgeInsets.all(14),
                                              decoration: BoxDecoration(
                                                color: bgCol,
                                                borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                                                border: Border.all(color: borderCol, width: (isSel || isRight) ? 1.8 : 1),
                                              ),
                                              child: Row(
                                                children: [
                                                  Container(
                                                    width: 28,
                                                    height: 28,
                                                    alignment: Alignment.center,
                                                    decoration: BoxDecoration(
                                                      shape: BoxShape.circle,
                                                      color: isRight
                                                          ? NeetTokens.biologyColor
                                                          : isWrongSel
                                                              ? NeetTokens.error
                                                              : isSel
                                                                  ? NeetTokens.accentPrimary
                                                                  : NeetTokens.bgCard,
                                                    ),
                                                    child: Text(
                                                      k,
                                                      style: TextStyle(
                                                        fontWeight: FontWeight.w800,
                                                        color: (isSel || isRight || isWrongSel) ? Colors.white : NeetTokens.textSecondary,
                                                      ),
                                                    ),
                                                  ),
                                                  const SizedBox(width: 12),
                                                  Expanded(
                                                    child: NeetMathText(
                                                      opt['text']!,
                                                      style: const TextStyle(fontSize: 14, color: NeetTokens.textPrimary, height: 1.4),
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                          ),
                                        );
                                      }),
                                      if (eval == null) ...[
                                        const SizedBox(height: 8),
                                        SizedBox(
                                          width: double.infinity,
                                          height: 48,
                                          child: ElevatedButton(
                                            onPressed: (_selectedPending[qId] != null && !_isChecking) ? () => _checkAnswer(qId) : null,
                                            style: ElevatedButton.styleFrom(
                                              backgroundColor: NeetTokens.accentGlow,
                                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                            ),
                                            child: _isChecking
                                                ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                                                : const Text('Check Answer & View Solution', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
                                          ),
                                        ),
                                      ] else ...[
                                        const SizedBox(height: 12),
                                        Container(
                                          width: double.infinity,
                                          padding: const EdgeInsets.all(14),
                                          decoration: BoxDecoration(
                                            color: (eval['isCorrect'] == true ? NeetTokens.biologyColor : NeetTokens.error).withValues(alpha: 0.1),
                                            borderRadius: BorderRadius.circular(12),
                                            border: Border.all(
                                              color: (eval['isCorrect'] == true ? NeetTokens.biologyColor : NeetTokens.error).withValues(alpha: 0.5),
                                            ),
                                          ),
                                          child: Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              Row(
                                                children: [
                                                  Icon(
                                                    eval['isCorrect'] == true ? Icons.check_circle_rounded : Icons.cancel_rounded,
                                                    color: eval['isCorrect'] == true ? NeetTokens.biologyColor : NeetTokens.error,
                                                    size: 18,
                                                  ),
                                                  const SizedBox(width: 8),
                                                  Text(
                                                    eval['isCorrect'] == true
                                                        ? 'Correct! Option $correctOpt'
                                                        : 'Correct Answer is Option $correctOpt',
                                                    style: TextStyle(
                                                      fontSize: 13,
                                                      fontWeight: FontWeight.w800,
                                                      color: eval['isCorrect'] == true ? NeetTokens.biologyColor : NeetTokens.error,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                              if ((eval['ncertReference'] ?? q['ncert_reference']) != null) ...[
                                                const SizedBox(height: 6),
                                                Text(
                                                  'Ref: ${eval['ncertReference'] ?? q['ncert_reference']}',
                                                  style: const TextStyle(fontSize: 11, color: NeetTokens.accentSecondary, fontWeight: FontWeight.w700),
                                                ),
                                              ],
                                              const SizedBox(height: 8),
                                              NeetMathText(
                                                eval['explanation']?.toString() ?? '',
                                                style: const TextStyle(fontSize: 13, color: NeetTokens.textPrimary, height: 1.5),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ],
                                    ],
                                  ),
                                );
                              },
                            ),
            ),

            // Bottom Navigation Bar
            if (_questions.isNotEmpty)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(
                  color: NeetTokens.bgSecondary,
                  border: Border(top: BorderSide(color: NeetTokens.border)),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    OutlinedButton(
                      onPressed: _currentIndex > 0 ? () => _jumpTo(_currentIndex - 1) : null,
                      child: const Text('← Prev'),
                    ),
                    Text(
                      '${_currentIndex + 1} / ${_questions.length}',
                      style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
                    ),
                    ElevatedButton(
                      onPressed: _currentIndex < _questions.length - 1 ? () => _jumpTo(_currentIndex + 1) : null,
                      style: ElevatedButton.styleFrom(backgroundColor: NeetTokens.accentGlow),
                      child: const Text('Next →', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}
