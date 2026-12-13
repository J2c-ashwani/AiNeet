import 'package:flutter/material.dart';
import '../../../core/constants/tokens.dart';
import '../../../core/api/api_client.dart';
import '../../../core/widgets/neet_math_text.dart';

class NativeNcertOneLinersScreen extends StatefulWidget {
  final String? initialSubject;
  final int? initialClassLevel;
  final int? initialChapterId;
  final String? initialChapterTitle;

  const NativeNcertOneLinersScreen({
    super.key,
    this.initialSubject,
    this.initialClassLevel,
    this.initialChapterId,
    this.initialChapterTitle,
  });

  @override
  State<NativeNcertOneLinersScreen> createState() => _NativeNcertOneLinersScreenState();
}

class _NativeNcertOneLinersScreenState extends State<NativeNcertOneLinersScreen> {
  final NeetApiClient _apiClient = NeetApiClient();
  final TextEditingController _searchCtrl = TextEditingController();

  String _subject = 'all';
  String _classLevel = 'all';
  String _category = 'all';
  int? _chapterId;
  String? _chapterFilterTitle;
  String _searchQuery = '';

  bool _isLoading = true;
  String? _error;
  List<Map<String, dynamic>> _oneLiners = [];
  final Set<int> _revealedTraps = {};

  static const List<String> _categories = [
    'all',
    'NCERT Line',
    'Formula & Law',
    'Exception & Trap',
    'Reaction & Reagent',
    'Scientist & Value',
    'Diagram & Graph',
  ];

  @override
  void initState() {
    super.initState();
    if (widget.initialSubject != null) {
      _subject = widget.initialSubject!.toLowerCase();
    }
    if (widget.initialClassLevel != null) {
      _classLevel = widget.initialClassLevel.toString();
    }
    _chapterId = widget.initialChapterId;
    _chapterFilterTitle = widget.initialChapterTitle;
    _loadOneLiners();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadOneLiners() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });
    try {
      final res = await _apiClient.getNcertOneLiners(
        subjectId: _subject == 'all' ? null : _subject,
        classLevel: _classLevel == 'all' ? null : int.tryParse(_classLevel),
        chapterId: _chapterId,
      );
      if (!mounted) return;
      if (res.statusCode == 200 && res.data is Map) {
        final raw = (res.data['oneLiners'] as List<dynamic>?) ?? [];
        setState(() {
          _oneLiners = raw.map((e) => Map<String, dynamic>.from(e as Map)).toList();
          _isLoading = false;
        });
      } else {
        setState(() {
          _error = 'Could not load NCERT One-Liners.';
          _isLoading = false;
        });
      }
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _error = 'Unable to load NCERT One-Liners. Check connection and retry.';
        _isLoading = false;
      });
    }
  }

  Color _colorForSubject(int? sid) {
    switch (sid) {
      case 1:
        return NeetTokens.physicsColor;
      case 2:
        return NeetTokens.chemistryColor;
      case 3:
        return NeetTokens.biologyColor;
      default:
        return NeetTokens.accentPrimary;
    }
  }

  String _nameForSubject(int? sid) {
    switch (sid) {
      case 1:
        return 'Physics';
      case 2:
        return 'Chemistry';
      case 3:
        return 'Biology';
      default:
        return 'NEET';
    }
  }

  Color _colorForCategory(String cat) {
    switch (cat) {
      case 'Exception & Trap':
        return NeetTokens.warning;
      case 'Formula & Law':
        return NeetTokens.physicsColor;
      case 'Reaction & Reagent':
        return NeetTokens.chemistryColor;
      case 'Scientist & Value':
        return NeetTokens.biologyColor;
      default:
        return NeetTokens.accentPrimary;
    }
  }

  @override
  Widget build(BuildContext context) {
    final q = _searchQuery.trim().toLowerCase();
    final filtered = _oneLiners.where((item) {
      if (_category != 'all' && item['category'] != _category) return false;
      if (_chapterFilterTitle != null && _chapterId == null) {
        final ct = (item['chapter_title'] ?? '').toString().toLowerCase();
        if (!ct.contains(_chapterFilterTitle!.toLowerCase())) return false;
      }
      if (q.isNotEmpty) {
        final text = (item['one_liner'] ?? '').toString().toLowerCase();
        final ch = (item['chapter_title'] ?? '').toString().toLowerCase();
        final trap = (item['exam_trap_note'] ?? '').toString().toLowerCase();
        if (!text.contains(q) && !ch.contains(q) && !trap.contains(q)) return false;
      }
      return true;
    }).toList();

    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        backgroundColor: NeetTokens.bgSecondary,
        elevation: 0,
        title: Row(
          children: [
            const Icon(Icons.bolt_rounded, color: NeetTokens.warning),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                _chapterFilterTitle != null ? 'One-Liners: $_chapterFilterTitle' : 'NCERT One-Liners',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: NeetTokens.textPrimary),
              ),
            ),
          ],
        ),
        actions: [
          if (_chapterId != null || _chapterFilterTitle != null)
            TextButton(
              onPressed: () {
                setState(() {
                  _chapterId = null;
                  _chapterFilterTitle = null;
                });
                _loadOneLiners();
              },
              child: const Text('All Chapters', style: TextStyle(color: NeetTokens.accentPrimary, fontSize: 12)),
            ),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: [
            Container(
              color: NeetTokens.bgSecondary,
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  TextField(
                    controller: _searchCtrl,
                    onChanged: (v) => setState(() => _searchQuery = v),
                    style: const TextStyle(color: NeetTokens.textPrimary, fontSize: 13),
                    decoration: InputDecoration(
                      hintText: 'Search formulas, reactions, exceptions, or chapters...',
                      hintStyle: const TextStyle(color: NeetTokens.textMuted, fontSize: 12),
                      prefixIcon: const Icon(Icons.search, color: NeetTokens.textMuted, size: 18),
                      suffixIcon: _searchQuery.isNotEmpty
                          ? IconButton(
                              icon: const Icon(Icons.clear, size: 18, color: NeetTokens.textMuted),
                              onPressed: () {
                                _searchCtrl.clear();
                                setState(() => _searchQuery = '');
                              },
                            )
                          : null,
                      filled: true,
                      fillColor: NeetTokens.bgPrimary,
                      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(NeetTokens.radiusSm),
                        borderSide: const BorderSide(color: NeetTokens.border),
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        _buildChip('All', 'all', _subject, (v) {
                          setState(() {
                            _subject = v;
                            _chapterId = null;
                            _chapterFilterTitle = null;
                          });
                          _loadOneLiners();
                        }),
                        const SizedBox(width: 6),
                        _buildChip('⚡ Physics', 'physics', _subject, (v) {
                          setState(() {
                            _subject = v;
                            _chapterId = null;
                            _chapterFilterTitle = null;
                          });
                          _loadOneLiners();
                        }, color: NeetTokens.physicsColor),
                        const SizedBox(width: 6),
                        _buildChip('🧪 Chemistry', 'chemistry', _subject, (v) {
                          setState(() {
                            _subject = v;
                            _chapterId = null;
                            _chapterFilterTitle = null;
                          });
                          _loadOneLiners();
                        }, color: NeetTokens.chemistryColor),
                        const SizedBox(width: 6),
                        _buildChip('🧬 Biology', 'biology', _subject, (v) {
                          setState(() {
                            _subject = v;
                            _chapterId = null;
                            _chapterFilterTitle = null;
                          });
                          _loadOneLiners();
                        }, color: NeetTokens.biologyColor),
                        const SizedBox(width: 10),
                        _buildChip('Cl 11', '11', _classLevel, (v) {
                          setState(() => _classLevel = _classLevel == v ? 'all' : v);
                          _loadOneLiners();
                        }, color: NeetTokens.accentSecondary),
                        const SizedBox(width: 6),
                        _buildChip('Cl 12', '12', _classLevel, (v) {
                          setState(() => _classLevel = _classLevel == v ? 'all' : v);
                          _loadOneLiners();
                        }, color: NeetTokens.accentSecondary),
                      ],
                    ),
                  ),
                  const SizedBox(height: 8),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: _categories.map((cat) {
                        final selected = _category == cat;
                        final col = cat == 'all' ? NeetTokens.accentPrimary : _colorForCategory(cat);
                        return Padding(
                          padding: const EdgeInsets.only(right: 6),
                          child: InkWell(
                            onTap: () => setState(() => _category = cat),
                            borderRadius: BorderRadius.circular(14),
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                              decoration: BoxDecoration(
                                color: selected ? col.withValues(alpha: 0.2) : NeetTokens.bgPrimary,
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(color: selected ? col : NeetTokens.border),
                              ),
                              child: Text(
                                cat == 'all' ? 'All Types' : cat,
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                                  color: selected ? col : NeetTokens.textMuted,
                                ),
                              ),
                            ),
                          ),
                        );
                      }).toList(),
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
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(_error!, textAlign: TextAlign.center, style: const TextStyle(color: NeetTokens.textSecondary)),
                                const SizedBox(height: 12),
                                ElevatedButton(onPressed: _loadOneLiners, child: const Text('Retry')),
                              ],
                            ),
                          ),
                        )
                      : filtered.isEmpty
                          ? const Center(
                              child: Text(
                                'No NCERT One-Liners match this filter yet.',
                                style: TextStyle(color: NeetTokens.textMuted),
                              ),
                            )
                          : ListView.builder(
                              padding: const EdgeInsets.all(16),
                              itemCount: filtered.length,
                              itemBuilder: (context, idx) {
                                final item = filtered[idx];
                                final id = (item['id'] as num?)?.toInt() ?? idx;
                                final sid = (item['subject_id'] as num?)?.toInt();
                                final subjCol = _colorForSubject(sid);
                                final cat = (item['category'] ?? 'NCERT Line').toString();
                                final catCol = _colorForCategory(cat);
                                final trap = item['exam_trap_note']?.toString();
                                final showTrap = _revealedTraps.contains(id);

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
                                      Wrap(
                                        spacing: 6,
                                        runSpacing: 6,
                                        children: [
                                          Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                            decoration: BoxDecoration(
                                              color: subjCol.withValues(alpha: 0.16),
                                              borderRadius: BorderRadius.circular(8),
                                            ),
                                            child: Text(
                                              '${_nameForSubject(sid)} Cl ${item['class_level']} • ${item['chapter_title']}',
                                              style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: subjCol),
                                            ),
                                          ),
                                          Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                            decoration: BoxDecoration(
                                              color: catCol.withValues(alpha: 0.15),
                                              borderRadius: BorderRadius.circular(8),
                                            ),
                                            child: Text(
                                              cat,
                                              style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: catCol),
                                            ),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 10),
                                      NeetMathText(
                                        (item['one_liner'] ?? '').toString(),
                                        style: const TextStyle(
                                          fontSize: 14,
                                          fontWeight: FontWeight.w600,
                                          color: NeetTokens.textPrimary,
                                          height: 1.45,
                                        ),
                                      ),
                                      if (trap != null && trap.isNotEmpty) ...[
                                        const SizedBox(height: 10),
                                        InkWell(
                                          onTap: () {
                                            NeetTokens.hapticSelection();
                                            setState(() {
                                              if (showTrap) {
                                                _revealedTraps.remove(id);
                                              } else {
                                                _revealedTraps.add(id);
                                              }
                                            });
                                          },
                                          borderRadius: BorderRadius.circular(8),
                                          child: Container(
                                            width: double.infinity,
                                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                                            decoration: BoxDecoration(
                                              color: showTrap
                                                  ? NeetTokens.warning.withValues(alpha: 0.12)
                                                  : NeetTokens.bgPrimary,
                                              borderRadius: BorderRadius.circular(8),
                                              border: Border.all(
                                                color: showTrap ? NeetTokens.warning.withValues(alpha: 0.5) : NeetTokens.border,
                                              ),
                                            ),
                                            child: showTrap
                                                ? Row(
                                                    crossAxisAlignment: CrossAxisAlignment.start,
                                                    children: [
                                                      const Icon(Icons.tips_and_updates_outlined, size: 16, color: NeetTokens.warning),
                                                      const SizedBox(width: 8),
                                                      Expanded(
                                                        child: Text(
                                                          'NTA Exam Trap: $trap',
                                                          style: const TextStyle(fontSize: 12, color: NeetTokens.textSecondary, height: 1.35),
                                                        ),
                                                      ),
                                                    ],
                                                  )
                                                : Row(
                                                    children: const [
                                                      Icon(Icons.visibility_outlined, size: 14, color: NeetTokens.accentPrimary),
                                                      SizedBox(width: 6),
                                                      Text(
                                                        'Tap to reveal NTA Exam Trap & Tip',
                                                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: NeetTokens.accentPrimary),
                                                      ),
                                                    ],
                                                  ),
                                          ),
                                        ),
                                      ],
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

  Widget _buildChip(String label, String val, String curr, Function(String) onSelect, {Color? color}) {
    final selected = curr == val;
    final c = color ?? NeetTokens.accentPrimary;
    return InkWell(
      onTap: () {
        NeetTokens.hapticSelection();
        onSelect(val);
      },
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
        decoration: BoxDecoration(
          color: selected ? c.withValues(alpha: 0.2) : NeetTokens.bgPrimary,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: selected ? c : NeetTokens.border),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: selected ? FontWeight.w800 : FontWeight.w500,
            color: selected ? c : NeetTokens.textMuted,
          ),
        ),
      ),
    );
  }
}
