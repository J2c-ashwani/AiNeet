import 'dart:async';
import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../../../core/constants/tokens.dart';
import '../../../core/cache/offline_cache.dart';
import '../../../core/api/api_client.dart';
import '../../../core/widgets/neet_math_text.dart';

class NativeTestEngineScreen extends StatefulWidget {
  final String testTitle;
  final Map<String, dynamic>? initialTestData;
  final Map<String, dynamic>? testConfig;
  final Function(Map<String, dynamic> resultData) onSubmitTest;
  final Future<Response> Function(List<Map<String, dynamic>> answers, int timeTakenSeconds)? customSubmit;

  const NativeTestEngineScreen({
    super.key,
    required this.testTitle,
    this.initialTestData,
    this.testConfig,
    required this.onSubmitTest,
    this.customSubmit,
  });

  @override
  State<NativeTestEngineScreen> createState() => _NativeTestEngineScreenState();
}

class _NativeTestEngineScreenState extends State<NativeTestEngineScreen> {
  late final PageController _pageController;
  late final ScrollController _stripScrollController;
  int _currentIndex = 0;
  final Map<int, String> _selectedAnswers = {};
  final Set<int> _markedForReview = {};

  int _remainingSeconds = 20 * 60; // Default 20 minutes
  int _elapsedSeconds = 0;
  Timer? _timer;

  List<Map<String, dynamic>> _questions = [];
  bool _isLoading = true;
  bool _isSubmitting = false;
  String? _testId;

  final NeetApiClient _apiClient = NeetApiClient();

  @override
  void initState() {
    super.initState();
    _pageController = PageController();
    _stripScrollController = ScrollController();
    _loadQuestions();
  }

  Future<void> _loadQuestions() async {
    setState(() {
      _isLoading = true;
    });

    try {
      if (widget.initialTestData != null) {
        final data = widget.initialTestData!;
        final rawQuestions = (data['questions'] as List<dynamic>?) ?? [];
        _questions = rawQuestions.map((q) => Map<String, dynamic>.from(q as Map)).toList();
        _testId = data['testId']?.toString() ?? data['id']?.toString() ?? DateTime.now().millisecondsSinceEpoch.toString();
        if (data['timeLimit'] is int) {
          _remainingSeconds = data['timeLimit'] as int;
        } else if (data['time_limit'] is int) {
          _remainingSeconds = data['time_limit'] as int;
        } else if (_questions.isNotEmpty) {
          _remainingSeconds = _questions.length * 90;
        }

        await OfflineCacheService.cacheUserData('questions_current', {'questions': _questions, 'testId': _testId});
      } else if (widget.testConfig != null) {
        final cfg = widget.testConfig!;
        final res = await _apiClient.generateTest(
          type: cfg['type'] ?? 'custom',
          subject: cfg['subject']?.toString(),
          topic: cfg['topic']?.toString(),
          difficulty: cfg['difficulty']?.toString(),
          questionCount: cfg['count'] as int? ?? cfg['questionCount'] as int? ?? 15,
        );

        if (res.statusCode == 200 && res.data != null) {
          final data = res.data as Map;
          final rawQuestions = (data['questions'] as List<dynamic>?) ?? [];
          _questions = rawQuestions.map((q) => Map<String, dynamic>.from(q as Map)).toList();
          _testId = data['testId']?.toString() ?? data['id']?.toString() ?? DateTime.now().millisecondsSinceEpoch.toString();
          if (data['timeLimit'] is int) {
            _remainingSeconds = data['timeLimit'] as int;
          } else if (_questions.isNotEmpty) {
            _remainingSeconds = _questions.length * 90;
          }

          await OfflineCacheService.cacheUserData('questions_current', {'questions': _questions, 'testId': _testId});
        } else {
          throw Exception('Failed to generate test questions');
        }
      } else {
        final cached = await OfflineCacheService.getCachedUserData('questions_current');
        if (cached != null && cached['questions'] != null) {
          final List<dynamic> cachedQ = cached['questions'];
          _questions = cachedQ.map((q) => Map<String, dynamic>.from(q as Map)).toList();
          _testId = cached['testId']?.toString();
        } else {
          // Fallback demo questions if opened directly without prior configuration
          _questions = _getFallbackQuestions();
          _testId = 'demo_${DateTime.now().millisecondsSinceEpoch}';
        }
      }

      await _restoreTestState();

      if (mounted) {
        setState(() => _isLoading = false);
        _startTimer();
      }
    } catch (e) {
      if (mounted) {
        final cached = await OfflineCacheService.getCachedUserData('questions_current');
        if (cached != null && cached['questions'] != null) {
          final List<dynamic> cachedQ = cached['questions'];
          setState(() {
            _questions = cachedQ.map((q) => Map<String, dynamic>.from(q as Map)).toList();
            _testId = cached['testId']?.toString();
            _isLoading = false;
          });
          await _restoreTestState();
          _startTimer();
        } else {
          setState(() {
            _questions = _getFallbackQuestions();
            _testId = 'demo_${DateTime.now().millisecondsSinceEpoch}';
            _isLoading = false;
          });
          _startTimer();
        }
      }
    }
  }

  List<Map<String, dynamic>> _getFallbackQuestions() {
    return [
      {
        'id': 'demo_1',
        'text': 'A thermodynamic system undergoes an isothermal expansion. Which of the following remains constant?',
        'option_a': 'Internal Energy',
        'option_b': 'Volume',
        'option_c': 'Pressure',
        'option_d': 'Work Done',
        'subject': 'physics',
        'correct_option': 'A',
        'explanation': 'In an isothermal process for an ideal gas, temperature remains constant, so change in internal energy dU = 0.',
      },
      {
        'id': 'demo_2',
        'text': 'Which of the following molecules has a square planar geometry according to VSEPR theory?',
        'option_a': 'CH4',
        'option_b': 'XeF4',
        'option_c': 'SF4',
        'option_d': 'NH3',
        'subject': 'chemistry',
        'correct_option': 'B',
        'explanation': 'XeF4 has 4 bond pairs and 2 lone pairs on Xenon (sp3d2 hybridization), leading to a square planar geometry.',
      },
      {
        'id': 'demo_3',
        'text': 'The powerhouse of the eukaryotic cell responsible for ATP production through oxidative phosphorylation is:',
        'option_a': 'Endoplasmic Reticulum',
        'option_b': 'Ribosome',
        'option_c': 'Mitochondria',
        'option_d': 'Golgi Apparatus',
        'subject': 'biology',
        'correct_option': 'C',
        'explanation': 'Mitochondria are the primary site of aerobic cellular respiration and ATP generation.',
      },
    ];
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pageController.dispose();
    _stripScrollController.dispose();
    super.dispose();
  }

  void _jumpToQuestion(int idx) {
    if (idx < 0 || idx >= _questions.length) return;
    _pageController.jumpToPage(idx);
    if (mounted) setState(() => _currentIndex = idx);
    if (_stripScrollController.hasClients) {
      final target = (idx * 42.0 - 120.0).clamp(0.0, _stripScrollController.position.maxScrollExtent);
      _stripScrollController.animateTo(target, duration: const Duration(milliseconds: 220), curve: Curves.easeOut);
    }
  }

  void _startTimer() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      if (_remainingSeconds <= 1) {
        timer.cancel();
        _handleAutoSubmit();
      } else {
        setState(() {
          _remainingSeconds--;
          _elapsedSeconds++;
        });
      }
    });
  }

  String get _draftCacheKey => 'active_test_answers_${_testId ?? 'default'}';

  Color _subjectColor(String subject) {
    final s = subject.toLowerCase();
    if (s.contains('chem')) return NeetTokens.chemistryColor;
    if (s.contains('bio') || s.contains('botany') || s.contains('zoology')) {
      return NeetTokens.biologyColor;
    }
    return NeetTokens.physicsColor;
  }

  Future<void> _restoreTestState() async {
    final saved = await OfflineCacheService.getCachedUserData(_draftCacheKey);
    if (saved != null && saved is Map<String, dynamic> && mounted) {
      setState(() {
        saved.forEach((key, value) {
          final idx = int.tryParse(key);
          if (idx != null) {
            _selectedAnswers[idx] = value.toString();
          }
        });
      });
    }
  }

  Future<void> _persistAnswer(int index, String optionKey) async {
    setState(() => _selectedAnswers[index] = optionKey);
    NeetTokens.hapticSelection();

    final mapToSave = _selectedAnswers.map((k, v) => MapEntry(k.toString(), v));
    await OfflineCacheService.cacheUserData(_draftCacheKey, mapToSave);
  }

  Future<void> _clearAnswer(int index) async {
    setState(() => _selectedAnswers.remove(index));
    NeetTokens.hapticLight();

    final mapToSave = _selectedAnswers.map((k, v) => MapEntry(k.toString(), v));
    await OfflineCacheService.cacheUserData(_draftCacheKey, mapToSave);
  }

  Future<void> _confirmAndSubmit() async {
    final answered = _selectedAnswers.length;
    final markedCount = _markedForReview.length;
    final unanswered = (_questions.length - answered).clamp(0, _questions.length);

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: NeetTokens.bgSecondary,
        title: const Text('Submit Test?', style: TextStyle(color: NeetTokens.textPrimary, fontWeight: FontWeight.w800)),
        content: Text(
          'Answered: $answered\nMarked for Review: $markedCount\nUnattempted: $unanswered\n\nOnce submitted, your answers will be locked and graded.',
          style: const TextStyle(color: NeetTokens.textSecondary, height: 1.5),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Keep Reviewing'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: NeetTokens.biologyColor),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Submit & Grade', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
          ),
        ],
      ),
    );

    if (confirmed == true && mounted) {
      await _handleAutoSubmit();
    }
  }

  void _toggleMarkForReview(int index) {
    setState(() {
      if (_markedForReview.contains(index)) {
        _markedForReview.remove(index);
      } else {
        _markedForReview.add(index);
      }
    });
    NeetTokens.hapticLight();
  }

  Future<void> _handleAutoSubmit() async {
    if (_isSubmitting) return;
    _isSubmitting = true;
    _timer?.cancel();
    NeetTokens.hapticMedium();

    BuildContext? dialogCtx;
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (dCtx) {
        dialogCtx = dCtx;
        return Center(
          child: Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: NeetTokens.bgSecondary,
              borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
              border: Border.all(color: NeetTokens.border),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: const [
                CircularProgressIndicator(color: NeetTokens.accentGlow),
                SizedBox(height: 16),
                Text(
                  'Submitting & Grading Test...',
                  style: TextStyle(color: NeetTokens.textPrimary, fontWeight: FontWeight.w700),
                ),
              ],
            ),
          ),
        );
      },
    );

    // Format answers array according to API contract: [{ questionId, selectedOption, timeSpent }]
    final List<Map<String, dynamic>> answerPayload = [];
    for (int i = 0; i < _questions.length; i++) {
      final q = _questions[i];
      final selected = _selectedAnswers[i];
      answerPayload.add({
        'questionId': q['id']?.toString() ?? '',
        'selectedOption': selected,
        'timeSpent': _questions.isNotEmpty ? (_elapsedSeconds ~/ _questions.length) : 30,
      });
    }

    try {
      // Score local fallback demo questions locally instead of hitting server DB (avoids 404 Test not found)
      if (widget.customSubmit == null && (_testId ?? '').startsWith('demo_')) {
        int correct = 0;
        int incorrect = 0;
        int unattempted = 0;
        final List<Map<String, dynamic>> localExp = [];
        for (int i = 0; i < _questions.length; i++) {
          final q = _questions[i];
          final sel = _selectedAnswers[i];
          final corr = q['correct_option']?.toString() ?? 'A';
          if (sel == null) {
            unattempted++;
          } else if (sel == corr) {
            correct++;
          } else {
            incorrect++;
          }
          localExp.add({
            ...q,
            'selected_option': sel,
            'correct_option': corr,
            'is_correct': sel != null && sel == corr,
          });
        }
        await OfflineCacheService.removeKey(_draftCacheKey);
        await OfflineCacheService.removeKey('questions_current');
        if (mounted) {
          if (dialogCtx != null && dialogCtx!.mounted) Navigator.pop(dialogCtx!);
          widget.onSubmitTest({
            'score': (correct * 4) - incorrect,
            'totalQuestions': _questions.length,
            'totalMarks': _questions.length * 4,
            'correct': correct,
            'incorrect': incorrect,
            'unattempted': unattempted,
            'explanations': localExp,
          });
        }
        return;
      }

      final res = widget.customSubmit != null
          ? await widget.customSubmit!(answerPayload, _elapsedSeconds)
          : await _apiClient.submitTest(
              testId: _testId ?? DateTime.now().millisecondsSinceEpoch.toString(),
              answers: answerPayload,
              timeTakenSeconds: _elapsedSeconds,
            );

      await OfflineCacheService.removeKey(_draftCacheKey);
      await OfflineCacheService.removeKey('questions_current');

      if (mounted) {
        if (dialogCtx != null && dialogCtx!.mounted) Navigator.pop(dialogCtx!);
        if (res.statusCode == 200 && res.data != null) {
          final scorecard = _buildScorecard(res.data);
          widget.onSubmitTest(scorecard);
        } else {
          final errData = res.data;
          throw Exception((errData is Map ? errData['error']?.toString() : null) ?? 'Submission rejected by server');
        }
      }
    } catch (e) {
      if (mounted) {
        if (dialogCtx != null && dialogCtx!.mounted) Navigator.pop(dialogCtx!);
        final rawData = e is DioException ? e.response?.data : null;
        final errorMsg = e is DioException
            ? ((rawData is Map ? rawData['error']?.toString() : null) ?? e.message ?? 'Network error')
            : e.toString();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to submit test: $errorMsg', style: const TextStyle(color: Colors.white)),
            backgroundColor: NeetTokens.error,
            duration: const Duration(seconds: 8),
            action: SnackBarAction(
              label: 'Retry',
              textColor: Colors.white,
              onPressed: _handleAutoSubmit,
            ),
          ),
        );
      }
    } finally {
      _isSubmitting = false;
    }
  }

  Map<String, dynamic> _buildScorecard(dynamic apiData) {
    if (apiData is Map) {
      final scoreObj = (apiData['score'] is Map) ? apiData['score'] as Map : null;
      final flatNumericScore = apiData['score'] is num ? (apiData['score'] as num).toInt() : null;
      final answersList = (apiData['answers'] is List)
          ? apiData['answers'] as List
          : (apiData['explanations'] is List)
              ? apiData['explanations'] as List
              : [];

      if (scoreObj != null || flatNumericScore != null) {
        final List<Map<String, dynamic>> explanations = [];
        for (var a in answersList) {
          if (a is Map) {
            final aMap = Map<String, dynamic>.from(a);
            final isCorrect = aMap['is_correct'] == 1 || aMap['is_correct'] == true || aMap['isCorrect'] == true;
            explanations.add({
              'question': aMap['text'] ?? 'NEET Question',
              'userAnswer': aMap['selected_option'] ?? aMap['selectedOption'] ?? aMap['userAnswer'] ?? 'Unattempted',
              'correctAnswer': aMap['correct_option'] ?? aMap['correctOption'] ?? aMap['correctAnswer'] ?? 'Verified',
              'explanation': aMap['explanation'] ?? 'Official NCERT step-by-step conceptual breakdown.',
              'isCorrect': isCorrect,
            });
          }
        }

        final totalQs = scoreObj?['totalQuestions'] ?? apiData['totalQuestions'] ?? _questions.length;
        return {
          'testId': apiData['testId'] ?? _testId,
          'score': scoreObj?['scaledScore'] ?? scoreObj?['rawScore'] ?? flatNumericScore ?? 0,
          'totalQuestions': totalQs,
          'totalMarks': scoreObj?['totalMarks'] ?? apiData['totalMarks'] ?? ((totalQs is int ? totalQs : _questions.length) * 4),
          'correct': scoreObj?['correct'] ?? apiData['correct'] ?? 0,
          'incorrect': scoreObj?['incorrect'] ?? apiData['incorrect'] ?? 0,
          'unattempted': scoreObj?['unanswered'] ?? apiData['unattempted'] ?? 0,
          'accuracy': scoreObj?['accuracy'] ?? apiData['accuracy'] ?? 0,
          'timeTakenSeconds': _elapsedSeconds,
          'explanations': explanations,
          'xpEarned': apiData['xpEarned'] ?? 0,
          'streak': apiData['streak'] ?? 0,
          'level': apiData['level'] ?? 1,
        };
      }
    }

    // Secondary fallback using locally verified questions (never defaulting to 'A')
    int correct = 0;
    int incorrect = 0;
    int unattempted = 0;
    final List<Map<String, dynamic>> explanations = [];

    for (int i = 0; i < _questions.length; i++) {
      final q = _questions[i];
      final userAnswer = _selectedAnswers[i];
      final correctAnswer = q['correct_option']?.toString().toUpperCase();
      final isCorrect = correctAnswer != null && userAnswer != null && userAnswer.toUpperCase() == correctAnswer;

      if (userAnswer == null) {
        unattempted++;
      } else if (isCorrect) {
        correct++;
      } else {
        incorrect++;
      }

      explanations.add({
        'question': q['text'] ?? 'Question ${i + 1}',
        'userAnswer': userAnswer ?? 'Unattempted',
        'correctAnswer': correctAnswer ?? 'Pending Verification',
        'explanation': q['explanation'] ?? 'Official NCERT step-by-step conceptual breakdown.',
        'isCorrect': isCorrect,
      });
    }

    final score = (correct * 4) - (incorrect * 1);

    return {
      'score': score,
      'totalQuestions': _questions.length,
      'correct': correct,
      'incorrect': incorrect,
      'unattempted': unattempted,
      'accuracy': _questions.isNotEmpty ? ((correct / _questions.length) * 100).round() : 0,
      'timeTakenSeconds': _elapsedSeconds,
      'explanations': explanations,
    };
  }

  void _showQuestionPalette() {
    NeetTokens.hapticLight();
    final int total = _questions.length;
    final paletteScroll = ScrollController();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: NeetTokens.bgSecondary,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) {
        return SafeArea(
          child: SizedBox(
            height: MediaQuery.of(ctx).size.height * 0.78,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'All Questions ($total Qs)',
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
                      ),
                      Row(
                        children: [
                          TextButton(
                            onPressed: () {
                              Navigator.pop(ctx);
                              _jumpToQuestion(total - 1);
                            },
                            child: Text(
                              'Last (Q$total)',
                              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: NeetTokens.accentPrimary),
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.close, color: NeetTokens.textMuted),
                            onPressed: () => Navigator.pop(ctx),
                          ),
                        ],
                      ),
                    ],
                  ),
                  if (total > 20) ...[
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          ActionChip(
                            label: const Text('Start (Q1)', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                            backgroundColor: NeetTokens.bgCard,
                            onPressed: () {
                              if (paletteScroll.hasClients) {
                                paletteScroll.animateTo(0, duration: const Duration(milliseconds: 220), curve: Curves.easeOut);
                              }
                            },
                          ),
                          const SizedBox(width: 8),
                          ActionChip(
                            label: Text('Middle (Q${(total ~/ 2) + 1})', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                            backgroundColor: NeetTokens.bgCard,
                            onPressed: () {
                              if (paletteScroll.hasClients) {
                                paletteScroll.animateTo(
                                  paletteScroll.position.maxScrollExtent * 0.5,
                                  duration: const Duration(milliseconds: 220),
                                  curve: Curves.easeOut,
                                );
                              }
                            },
                          ),
                          const SizedBox(width: 8),
                          ActionChip(
                            label: Text('Scroll to End (Q$total)', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                            backgroundColor: NeetTokens.bgCard,
                            onPressed: () {
                              if (paletteScroll.hasClients) {
                                paletteScroll.animateTo(
                                  paletteScroll.position.maxScrollExtent,
                                  duration: const Duration(milliseconds: 220),
                                  curve: Curves.easeOut,
                                );
                              }
                            },
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 8),
                  ],
                  Expanded(
                    child: GridView.builder(
                      controller: paletteScroll,
                      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 5,
                        crossAxisSpacing: 10,
                        mainAxisSpacing: 10,
                        childAspectRatio: 1.0,
                      ),
                      itemCount: total,
                      itemBuilder: (_, idx) {
                        final isAnswered = _selectedAnswers.containsKey(idx);
                        final isMarked = _markedForReview.contains(idx);
                        final isCurrent = idx == _currentIndex;

                        Color bgColor = NeetTokens.bgCard;
                        Color textColor = NeetTokens.textSecondary;
                        if (isCurrent) {
                          bgColor = NeetTokens.accentPrimary;
                          textColor = Colors.white;
                        } else if (isMarked) {
                          bgColor = NeetTokens.warning;
                          textColor = Colors.black;
                        } else if (isAnswered) {
                          bgColor = NeetTokens.biologyColor;
                          textColor = Colors.white;
                        }

                        return InkWell(
                          onTap: () {
                            Navigator.pop(ctx);
                            _jumpToQuestion(idx);
                          },
                          borderRadius: BorderRadius.circular(8),
                          child: Container(
                            decoration: BoxDecoration(
                              color: bgColor,
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(
                                color: isCurrent ? Colors.white : NeetTokens.border,
                                width: isCurrent ? 2 : 1,
                              ),
                            ),
                            alignment: Alignment.center,
                            child: Text(
                              '${idx + 1}',
                              style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: textColor),
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    ).whenComplete(paletteScroll.dispose);
  }

  String _formatTimer(int seconds) {
    final mins = (seconds ~/ 60).toString().padLeft(2, '0');
    final secs = (seconds % 60).toString().padLeft(2, '0');
    return '$mins:$secs';
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        backgroundColor: NeetTokens.bgPrimary,
        appBar: AppBar(backgroundColor: NeetTokens.bgSecondary, title: Text(widget.testTitle)),
        body: Center(child: CircularProgressIndicator(color: NeetTokens.accentGlow)),
      );
    }

    if (_questions.isEmpty) {
      return Scaffold(
        backgroundColor: NeetTokens.bgPrimary,
        appBar: AppBar(backgroundColor: NeetTokens.bgSecondary, title: Text(widget.testTitle)),
        body: const Center(
          child: Text('No questions available for this configuration.', style: TextStyle(color: NeetTokens.textPrimary)),
        ),
      );
    }

    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        backgroundColor: NeetTokens.bgSecondary,
        elevation: 0,
        title: InkWell(
          onTap: _showQuestionPalette,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                widget.testTitle,
                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: NeetTokens.textPrimary),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              Text(
                'Q ${_currentIndex + 1} of ${_questions.length} • ${_selectedAnswers.length} Answered ▾',
                style: const TextStyle(fontSize: 12, color: NeetTokens.accentSecondary, fontWeight: FontWeight.w600),
              ),
            ],
          ),
        ),
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 12),
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: _remainingSeconds < 180 ? NeetTokens.error.withValues(alpha: 0.2) : NeetTokens.bgCard,
              borderRadius: BorderRadius.circular(NeetTokens.radiusSm),
              border: Border.all(color: _remainingSeconds < 180 ? NeetTokens.error : NeetTokens.border),
            ),
            child: Row(
              children: [
                Icon(
                  Icons.timer_outlined,
                  size: 16,
                  color: _remainingSeconds < 180 ? NeetTokens.error : NeetTokens.physicsColor,
                ),
                const SizedBox(width: 6),
                Text(
                  _formatTimer(_remainingSeconds),
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w800,
                    color: _remainingSeconds < 180 ? NeetTokens.error : NeetTokens.textPrimary,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: [
            // Direct Horizontal Question Strip + Jump-to-Last Control (All 1..N reachable immediately)
            Container(
              height: 46,
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: NeetTokens.bgSecondary.withValues(alpha: 0.9),
                border: Border(bottom: BorderSide(color: NeetTokens.border)),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: ListView.separated(
                      controller: _stripScrollController,
                      scrollDirection: Axis.horizontal,
                      itemCount: _questions.length,
                      separatorBuilder: (_, _) => const SizedBox(width: 6),
                      itemBuilder: (_, idx) {
                        final isCurrent = idx == _currentIndex;
                        final isAnswered = _selectedAnswers.containsKey(idx);
                        final isMarked = _markedForReview.contains(idx);
                        return GestureDetector(
                          onTap: () => _jumpToQuestion(idx),
                          child: Container(
                            width: 34,
                            alignment: Alignment.center,
                            decoration: BoxDecoration(
                              color: isCurrent
                                  ? NeetTokens.accentPrimary
                                  : isMarked
                                      ? NeetTokens.warning
                                      : isAnswered
                                          ? NeetTokens.biologyColor.withValues(alpha: 0.25)
                                          : NeetTokens.bgCard,
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(
                                color: isCurrent
                                    ? Colors.white
                                    : isAnswered
                                        ? NeetTokens.biologyColor
                                        : NeetTokens.border,
                              ),
                            ),
                            child: Text(
                              '${idx + 1}',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: isCurrent || isMarked
                                    ? (isMarked && !isCurrent ? Colors.black : Colors.white)
                                    : NeetTokens.textPrimary,
                              ),
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  InkWell(
                    onTap: () => _jumpToQuestion(_questions.length - 1),
                    borderRadius: BorderRadius.circular(8),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: NeetTokens.accentPrimary.withValues(alpha: 0.16),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: NeetTokens.accentPrimary.withValues(alpha: 0.45)),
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

            // Question Pages
            Expanded(
              child: PageView.builder(
                controller: _pageController,
                onPageChanged: (index) {
                  setState(() => _currentIndex = index);
                  if (_stripScrollController.hasClients) {
                    final target = (index * 40.0 - 100.0).clamp(0.0, _stripScrollController.position.maxScrollExtent);
                    _stripScrollController.animateTo(target, duration: const Duration(milliseconds: 200), curve: Curves.easeOut);
                  }
                },
                itemCount: _questions.length,
                itemBuilder: (context, qIndex) {
                  final q = _questions[qIndex];
                  final selectedAnswer = _selectedAnswers[qIndex];
                  final isMarked = _markedForReview.contains(qIndex);
                  final subject = q['subject']?.toString() ?? 'physics';

                  // Options parser (handles option_a, option_b, option_c, option_d)
                  final options = [
                    {'key': 'A', 'text': q['option_a']?.toString() ?? ''},
                    {'key': 'B', 'text': q['option_b']?.toString() ?? ''},
                    {'key': 'C', 'text': q['option_c']?.toString() ?? ''},
                    {'key': 'D', 'text': q['option_d']?.toString() ?? ''},
                  ].where((opt) => opt['text']!.trim().isNotEmpty).toList();

                  return SingleChildScrollView(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Subject & Bookmark Row
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                              decoration: BoxDecoration(
                                color: _subjectColor(subject).withValues(alpha: 0.15),
                                borderRadius: BorderRadius.circular(NeetTokens.radiusSm),
                              ),
                              child: Text(
                                subject.toUpperCase(),
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w800,
                                  color: _subjectColor(subject),
                                ),
                              ),
                            ),
                            IconButton(
                              icon: Icon(
                                isMarked ? Icons.bookmark : Icons.bookmark_outline,
                                color: isMarked ? NeetTokens.warning : NeetTokens.textMuted,
                              ),
                              onPressed: () => _toggleMarkForReview(qIndex),
                              tooltip: 'Mark for Review',
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),

                        // Question Text & Optional Diagram
                        NeetMathText(
                          q['text']?.toString() ?? 'Question prompt missing',
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            color: NeetTokens.textPrimary,
                            height: 1.5,
                          ),
                        ),
                        if (q['image_url'] != null && q['image_url'].toString().isNotEmpty) ...[
                          const SizedBox(height: 14),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                            child: Image.network(
                              q['image_url'].toString(),
                              fit: BoxFit.contain,
                              errorBuilder: (_, _, _) => const SizedBox.shrink(),
                            ),
                          ),
                        ],
                        const SizedBox(height: 24),

                        // Options List
                        ...options.map((opt) {
                          final key = opt['key']!;
                          final text = opt['text']!;
                          final isSelected = selectedAnswer == key;

                          return Container(
                            margin: const EdgeInsets.only(bottom: 12),
                            child: InkWell(
                              onTap: () => _persistAnswer(qIndex, key),
                              borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                              child: Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: isSelected
                                      ? NeetTokens.accentGlow.withValues(alpha: 0.15)
                                      : NeetTokens.bgSecondary,
                                  borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                                  border: Border.all(
                                    color: isSelected ? NeetTokens.accentGlow : NeetTokens.border,
                                    width: isSelected ? 2 : 1,
                                  ),
                                ),
                                child: Row(
                                  children: [
                                    Container(
                                      width: 28,
                                      height: 28,
                                      decoration: BoxDecoration(
                                        shape: BoxShape.circle,
                                        color: isSelected ? NeetTokens.accentGlow : NeetTokens.bgCard,
                                        border: Border.all(
                                          color: isSelected ? NeetTokens.accentGlow : NeetTokens.textMuted,
                                        ),
                                      ),
                                      alignment: Alignment.center,
                                      child: Text(
                                        key,
                                        style: TextStyle(
                                          fontSize: 13,
                                          fontWeight: FontWeight.w800,
                                          color: isSelected ? Colors.white : NeetTokens.textSecondary,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 14),
                                    Expanded(
                                      child: NeetMathText(
                                        text,
                                        style: TextStyle(
                                          fontSize: 14,
                                          fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                                          color: isSelected ? NeetTokens.textPrimary : NeetTokens.textSecondary,
                                          height: 1.4,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          );
                        }),
                      ],
                    ),
                  );
                },
              ),
            ),

            // Bottom Navigation & Submit Bar
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: NeetTokens.bgSecondary,
                border: Border(top: BorderSide(color: NeetTokens.border)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  OutlinedButton.icon(
                    icon: const Icon(Icons.grid_view_rounded, size: 16, color: NeetTokens.accentSecondary),
                    label: Text(
                      'All ${_questions.length}',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: NeetTokens.accentSecondary),
                    ),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                      side: BorderSide(color: NeetTokens.border),
                    ),
                    onPressed: _showQuestionPalette,
                  ),
                  Expanded(
                    child: Wrap(
                      alignment: WrapAlignment.end,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      spacing: 8,
                      runSpacing: 6,
                      children: [
                        if (_selectedAnswers.containsKey(_currentIndex))
                          TextButton(
                            onPressed: () => _clearAnswer(_currentIndex),
                            child: const Text('Clear', style: TextStyle(color: NeetTokens.warning, fontWeight: FontWeight.w700)),
                          ),
                        OutlinedButton(
                          onPressed: _currentIndex > 0
                              ? () => _pageController.previousPage(
                                    duration: const Duration(milliseconds: 250),
                                    curve: Curves.easeInOut,
                                  )
                              : null,
                          style: OutlinedButton.styleFrom(
                            foregroundColor: NeetTokens.textSecondary,
                            side: BorderSide(color: NeetTokens.border),
                          ),
                          child: const Text('Prev'),
                        ),
                        if (_currentIndex < _questions.length - 1)
                          ElevatedButton(
                            onPressed: () => _pageController.nextPage(
                              duration: const Duration(milliseconds: 250),
                              curve: Curves.easeInOut,
                            ),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: NeetTokens.accentGlow,
                              foregroundColor: Colors.white,
                            ),
                            child: const Text('Next', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
                          )
                        else
                          ElevatedButton(
                            onPressed: _confirmAndSubmit,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: const Color(0xFF047857),
                              foregroundColor: Colors.white,
                            ),
                            child: const Text('Submit Test', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
                          ),
                      ],
                    ),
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
