import 'package:flutter/material.dart';
import 'package:flutter_math_fork/flutter_math.dart';

/// Enterprise STEM & Markdown Renderer for NEET Physics, Chemistry & Biology.
///
/// Supports:
/// - Block equations (`$$...$$`, `\[...\]`)
/// - Inline equations (`$...$`, `\(...\)`)
/// - `\ce{...}` chemical notation normalized to clean TeX subscripts/superscripts/arrows
/// - Basic Markdown emphasis (`**bold**`, `*italic*`, `` `code` ``)
/// - Graceful, crash-free fallback to normalized Unicode notation if AI emits incomplete TeX
class NeetMathText extends StatelessWidget {
  final String data;
  final TextStyle? style;
  final TextAlign textAlign;
  final int? maxLines;
  final TextOverflow? overflow;

  const NeetMathText(
    this.data, {
    super.key,
    this.style,
    this.textAlign = TextAlign.start,
    this.maxLines,
    this.overflow,
  });

  static final RegExp _tokenRegex = RegExp(
    r'(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?!\d[\d,]*\.?\d*(?:\s|$))[^$\n]+?\$|\*\*[^*\n]+?\*\*|`[^`\n]+?`|\*[^*\n]+?\*)',
    multiLine: true,
  );

  /// Normalize `\ce{...}` mhchem syntax into standard KaTeX-compatible TeX.
  static String _normalizeTex(String raw) {
    var tex = raw.trim();
    // Replace \ce{...} supporting one level of nested braces like \ce{SO4^{2-}}
    tex = tex.replaceAllMapped(RegExp(r'\\ce\{((?:[^{}]|\{[^{}]*\})*)\}'), (m) {
      var inner = m.group(1) ?? '';
      inner = inner
          .replaceAll('<=>', r'\rightleftharpoons ')
          .replaceAll('<->', r'\leftrightarrow ')
          .replaceAll('->', r'\rightarrow ')
          .replaceAll('<-', r'\leftarrow ')
          .replaceAll('^', '^')
          .replaceAllMapped(RegExp(r'([A-Za-z)\]])(\d+)'), (n) => '${n.group(1)}_{${n.group(2)}}');
      return '\\mathrm{$inner}';
    });
    return tex;
  }

  /// Readable Unicode fallback if a malformed TeX expression cannot be parsed.
  static String _texToReadableFallback(String raw) {
    var s = raw
        .replaceAll(r'\rightarrow', '→')
        .replaceAll(r'\to', '→')
        .replaceAll(r'\leftarrow', '←')
        .replaceAll(r'\rightleftharpoons', '⇌')
        .replaceAll(r'\times', '×')
        .replaceAll(r'\cdot', '·')
        .replaceAll(r'\pm', '±')
        .replaceAll(r'\leq', '≤')
        .replaceAll(r'\geq', '≥')
        .replaceAll(r'\neq', '≠')
        .replaceAll(r'\approx', '≈')
        .replaceAll(r'\infty', '∞')
        .replaceAll(r'\degree', '°')
        .replaceAll(r'\circ', '°')
        .replaceAll(r'\Delta', 'Δ')
        .replaceAll(r'\alpha', 'α')
        .replaceAll(r'\beta', 'β')
        .replaceAll(r'\gamma', 'γ')
        .replaceAll(r'\theta', 'θ')
        .replaceAll(r'\lambda', 'λ')
        .replaceAll(r'\mu', 'μ')
        .replaceAll(r'\pi', 'π')
        .replaceAll(r'\sigma', 'σ')
        .replaceAll(r'\omega', 'ω')
        .replaceAll(r'\Omega', 'Ω')
        .replaceAll(r'\phi', 'φ')
        .replaceAll(r'\psi', 'ψ')
        .replaceAllMapped(RegExp(r'\\frac\{([^{}]*)\}\{([^{}]*)\}'), (m) => '(${m.group(1)})/(${m.group(2)})')
        .replaceAllMapped(RegExp(r'\\sqrt\{([^{}]*)\}'), (m) => '√(${m.group(1)})')
        .replaceAllMapped(RegExp(r'\\(?:text|mathrm|mathbf|ce)\{([^{}]*)\}'), (m) => m.group(1) ?? '');
    return s.replaceAll('{', '').replaceAll('}', '');
  }

  @override
  Widget build(BuildContext context) {
    final baseStyle = style ?? DefaultTextStyle.of(context).style;
    final fontSize = baseStyle.fontSize ?? 14.0;
    final cleaned = data.trim();

    if (cleaned.isEmpty) {
      return Text('', style: baseStyle, textAlign: textAlign);
    }

    final matches = _tokenRegex.allMatches(cleaned).toList();
    if (matches.isEmpty) {
      return Text(
        cleaned,
        style: baseStyle,
        textAlign: textAlign,
        maxLines: maxLines,
        overflow: overflow,
      );
    }

    final List<InlineSpan> spans = [];
    int cursor = 0;

    for (final match in matches) {
      if (match.start > cursor) {
        spans.add(TextSpan(text: cleaned.substring(cursor, match.start), style: baseStyle));
      }

      final token = match.group(0) ?? '';
      if (token.startsWith(r'$$') && token.endsWith(r'$$')) {
        final expr = _normalizeTex(token.substring(2, token.length - 2));
        spans.add(_buildMathSpan(expr, baseStyle, fontSize, isBlock: true));
      } else if (token.startsWith(r'\[') && token.endsWith(r'\]')) {
        final expr = _normalizeTex(token.substring(2, token.length - 2));
        spans.add(_buildMathSpan(expr, baseStyle, fontSize, isBlock: true));
      } else if (token.startsWith(r'\(') && token.endsWith(r'\)')) {
        final expr = _normalizeTex(token.substring(2, token.length - 2));
        spans.add(_buildMathSpan(expr, baseStyle, fontSize, isBlock: false));
      } else if (token.startsWith(r'$') && token.endsWith(r'$') && token.length >= 2) {
        final expr = _normalizeTex(token.substring(1, token.length - 1));
        spans.add(_buildMathSpan(expr, baseStyle, fontSize, isBlock: false));
      } else if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
        spans.add(TextSpan(
          text: token.substring(2, token.length - 2),
          style: baseStyle.copyWith(fontWeight: FontWeight.w800),
        ));
      } else if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
        spans.add(TextSpan(
          text: token.substring(1, token.length - 1),
          style: baseStyle.copyWith(
            fontFamily: 'monospace',
            backgroundColor: Colors.white.withValues(alpha: 0.08),
          ),
        ));
      } else if (token.startsWith('*') && token.endsWith('*') && token.length >= 2) {
        spans.add(TextSpan(
          text: token.substring(1, token.length - 1),
          style: baseStyle.copyWith(fontStyle: FontStyle.italic),
        ));
      } else {
        spans.add(TextSpan(text: token, style: baseStyle));
      }

      cursor = match.end;
    }

    if (cursor < cleaned.length) {
      spans.add(TextSpan(text: cleaned.substring(cursor), style: baseStyle));
    }

    return Text.rich(
      TextSpan(children: spans, style: baseStyle),
      textAlign: textAlign,
      maxLines: maxLines,
      overflow: overflow ?? TextOverflow.clip,
    );
  }

  InlineSpan _buildMathSpan(
    String tex,
    TextStyle baseStyle,
    double fontSize, {
    required bool isBlock,
  }) {
    final mathWidget = Math.tex(
      tex,
      mathStyle: isBlock ? MathStyle.display : MathStyle.text,
      textStyle: baseStyle.copyWith(fontSize: isBlock ? fontSize + 1.5 : fontSize),
      onErrorFallback: (err) => Text(
        _texToReadableFallback(tex),
        style: baseStyle,
      ),
    );

    if (isBlock) {
      return WidgetSpan(
        alignment: PlaceholderAlignment.middle,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 6),
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: mathWidget,
          ),
        ),
      );
    }

    return WidgetSpan(
      alignment: PlaceholderAlignment.middle,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 2),
        child: mathWidget,
      ),
    );
  }
}
