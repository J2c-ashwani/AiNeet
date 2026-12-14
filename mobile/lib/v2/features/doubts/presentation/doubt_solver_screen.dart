import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:io';
import '../../../core/constants/tokens.dart';
import '../../../core/api/api_client.dart';
import '../../../core/widgets/neet_math_text.dart';

class NativeDoubtSolverScreen extends StatefulWidget {
  const NativeDoubtSolverScreen({super.key});

  @override
  State<NativeDoubtSolverScreen> createState() => _NativeDoubtSolverScreenState();
}

class _NativeDoubtSolverScreenState extends State<NativeDoubtSolverScreen> {
  final _questionController = TextEditingController();
  final List<Map<String, dynamic>> _chatHistory = [];
  final NeetApiClient _apiClient = NeetApiClient();
  final ImagePicker _picker = ImagePicker();
  bool _isSolving = false;

  Future<void> _handleAskDoubt({String? imageBase64, String? imagePath, String? mimeType}) async {
    final text = _questionController.text.trim();
    if (text.isEmpty && imageBase64 == null) return;

    NeetTokens.hapticMedium();

    setState(() {
      _chatHistory.add({
        'sender': 'user',
        'message': text,
        'imagePath': imagePath,
      });
      _isSolving = true;
      _questionController.clear();
    });

    try {
      final res = await _apiClient.solveDoubt(text, imageBase64: imageBase64, mimeType: mimeType);
      if (res.statusCode == 200 && res.data != null && mounted) {
        final answer = res.data['solution'] ?? res.data['answer'] ?? res.data['text'] ?? 'Solution provided.';
        setState(() {
          _chatHistory.add({
            'sender': 'ai',
            'message': answer.toString(),
            'isError': false,
            'ncertGrounded': res.data['ncertGrounded'] == true,
            'trustBadge': res.data['trustBadge'],
            'sourceChunks': res.data['sourceChunks'] ?? [],
            'confidenceScore': res.data['confidenceScore'],
          });
          _isSolving = false;
        });
        NeetTokens.hapticSuccess();
      } else {
        throw Exception('Failed to solve doubt');
      }
    } catch (e) {
      String errMsg = 'AI service is temporarily unavailable. Please try again in a moment.';
      if (e is DioException && e.response?.data is Map) {
        errMsg = e.response!.data['error']?.toString() ?? errMsg;
      } else if (e is DioException && e.response?.statusCode == 413) {
        errMsg = 'Image file was too large. Try cropping closer to the question.';
      }
      if (mounted) {
        setState(() {
          _chatHistory.add({
            'sender': 'ai',
            'message': errMsg,
            'isError': true,
            'retryText': text,
            'retryImage': imageBase64,
            'retryImagePath': imagePath,
            'retryMimeType': mimeType,
          });
          _isSolving = false;
        });
        NeetTokens.hapticLight();
      }
    }
  }

  Future<void> _handleImagePick(ImageSource source) async {
    NeetTokens.hapticLight();
    try {
      final XFile? image = await _picker.pickImage(
        source: source,
        imageQuality: 78,
        maxWidth: 1280,
      );
      if (image != null) {
        final bytes = await image.readAsBytes();
        final base64String = base64Encode(bytes);
        final mimeType = image.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
        _handleAskDoubt(imageBase64: base64String, imagePath: image.path, mimeType: mimeType);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Could not access ${source == ImageSource.camera ? 'camera' : 'gallery'}: check app permissions.'),
            backgroundColor: NeetTokens.error,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        backgroundColor: NeetTokens.bgSecondary,
        elevation: 0,
        title: Row(
          children: const [
            Icon(Icons.lightbulb_outline, color: NeetTokens.biologyColor),
            SizedBox(width: 8),
            Text(
              'AI Doubt Solver',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w800,
                color: NeetTokens.textPrimary,
              ),
            ),
          ],
        ),
      ),
      body: SafeArea(
        child: Column(
          children: [
            // Chat & Explanation List
            Expanded(
              child: _chatHistory.isEmpty
                  ? Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            Icons.auto_awesome,
                            size: 48,
                            color: NeetTokens.accentPrimary.withValues(alpha: 0.5),
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Ask any Physics, Chemistry, or Biology doubt',
                            style: TextStyle(
                              fontSize: 14,
                              color: NeetTokens.textMuted,
                            ),
                          ),
                        ],
                      ),
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _chatHistory.length,
                      itemBuilder: (context, index) {
                        final chat = _chatHistory[index];
                        final isUser = chat['sender'] == 'user';
                        final isError = chat['isError'] == true;

                        if (isError) {
                          return Container(
                            margin: const EdgeInsets.only(bottom: 12),
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: NeetTokens.error.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                              border: Border.all(color: NeetTokens.error.withValues(alpha: 0.5)),
                            ),
                            child: Column(
                              children: [
                                Row(
                                  children: [
                                    Icon(Icons.cloud_off_outlined, color: NeetTokens.error),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Text(
                                        chat['message'] ?? '',
                                        style: TextStyle(color: NeetTokens.error),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 12),
                                ElevatedButton(
                                  onPressed: () {
                                    // Remove the error message and retry
                                    setState(() {
                                      _chatHistory.removeAt(index);
                                      // If the previous message was the user's prompt, remove it too so we don't duplicate
                                      if (index > 0 && _chatHistory[index - 1]['sender'] == 'user') {
                                        _chatHistory.removeAt(index - 1);
                                      }
                                    });
                                    _questionController.text = chat['retryText'] ?? '';
                                    _handleAskDoubt(
                                      imageBase64: chat['retryImage'],
                                      imagePath: chat['retryImagePath'],
                                      mimeType: chat['retryMimeType'],
                                    );
                                  },
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: NeetTokens.error.withValues(alpha: 0.2),
                                    foregroundColor: NeetTokens.error,
                                  ),
                                  child: Text('Retry'),
                                ),
                              ],
                            ),
                          );
                        }

                        return Align(
                          alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                          child: Container(
                            margin: const EdgeInsets.only(bottom: 12),
                            padding: const EdgeInsets.all(16),
                            constraints: BoxConstraints(
                              maxWidth: MediaQuery.of(context).size.width * 0.82,
                            ),
                            decoration: BoxDecoration(
                              color: isUser ? NeetTokens.accentGlow : NeetTokens.bgSecondary,
                              borderRadius: BorderRadius.circular(NeetTokens.radiusMd),
                              border: isUser ? null : Border.all(color: NeetTokens.border),
                            ),
                            child: Column(
                              crossAxisAlignment: isUser ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                              children: [
                                if (chat['imagePath'] != null)
                                  Padding(
                                    padding: const EdgeInsets.only(bottom: 8.0),
                                    child: ClipRRect(
                                      borderRadius: BorderRadius.circular(8),
                                      child: Image.file(
                                        File(chat['imagePath']),
                                        height: 150,
                                        width: 150,
                                        fit: BoxFit.cover,
                                      ),
                                    ),
                                  ),
                                if (!isUser && !isError && (chat['ncertGrounded'] == true || (chat['sourceChunks'] is List && (chat['sourceChunks'] as List).isNotEmpty)))
                                  Padding(
                                    padding: const EdgeInsets.only(bottom: 8.0),
                                    child: Wrap(
                                      spacing: 6,
                                      runSpacing: 4,
                                      children: [
                                        Container(
                                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                          decoration: BoxDecoration(
                                            color: NeetTokens.biologyColor.withValues(alpha: 0.16),
                                            borderRadius: BorderRadius.circular(12),
                                            border: Border.all(color: NeetTokens.biologyColor.withValues(alpha: 0.35)),
                                          ),
                                          child: Row(
                                            mainAxisSize: MainAxisSize.min,
                                            children: [
                                              const Icon(Icons.verified_outlined, size: 12, color: NeetTokens.biologyColor),
                                              const SizedBox(width: 4),
                                              Text(
                                                chat['trustBadge'] is Map && chat['trustBadge']['show'] == true
                                                    ? '${chat['trustBadge']['label']} • ${chat['trustBadge']['similarity']}%'
                                                    : 'NCERT Referenced',
                                                style: const TextStyle(
                                                  fontSize: 10,
                                                  fontWeight: FontWeight.w700,
                                                  color: NeetTokens.biologyColor,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                if (chat['message']?.isNotEmpty == true)
                                  NeetMathText(
                                    chat['message'] ?? '',
                                    style: TextStyle(
                                      fontSize: 14,
                                      color: isUser ? Colors.white : NeetTokens.textPrimary,
                                      height: 1.45,
                                    ),
                                  ),
                                if (!isUser && chat['sourceChunks'] is List && (chat['sourceChunks'] as List).isNotEmpty)
                                  Padding(
                                    padding: const EdgeInsets.only(top: 10),
                                    child: ExpansionTile(
                                      tilePadding: EdgeInsets.zero,
                                      dense: true,
                                      title: Text(
                                        'NCERT Sources (${(chat['sourceChunks'] as List).length})',
                                        style: const TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w700,
                                          color: NeetTokens.accentPrimary,
                                        ),
                                      ),
                                      children: (chat['sourceChunks'] as List).map<Widget>((chunk) {
                                        final c = Map<String, dynamic>.from(chunk as Map);
                                        return Padding(
                                          padding: const EdgeInsets.only(bottom: 6),
                                          child: Text(
                                            '• ${c['chapterTitle'] ?? 'NCERT'}${c['pageNumber'] != null ? ' (p.${c['pageNumber']})' : ''}: ${c['excerpt'] ?? ''}',
                                            style: const TextStyle(fontSize: 11, color: NeetTokens.textMuted, height: 1.3),
                                          ),
                                        );
                                      }).toList(),
                                    ),
                                  ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
            ),

            if (_isSolving)
              Padding(
                padding: const EdgeInsets.all(8.0),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: const [
                    SizedBox(
                      width: 16,
                      height: 16,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: NeetTokens.accentPrimary,
                      ),
                    ),
                    SizedBox(width: 8),
                    Text(
                      'AI is analyzing NCERT textbook sources...',
                      style: TextStyle(
                        fontSize: 12,
                        color: NeetTokens.textMuted,
                      ),
                    ),
                  ],
                ),
              ),

            // Input Bar
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: NeetTokens.bgSecondary,
                border: Border(top: BorderSide(color: NeetTokens.border)),
              ),
              child: Row(
                children: [
                  IconButton(
                    icon: Icon(
                      Icons.camera_alt_outlined,
                      color: NeetTokens.chemistryColor,
                    ),
                    tooltip: 'Take photo',
                    onPressed: () => _handleImagePick(ImageSource.camera),
                  ),
                  IconButton(
                    icon: Icon(
                      Icons.photo_library_outlined,
                      color: NeetTokens.physicsColor,
                    ),
                    tooltip: 'Upload from gallery',
                    onPressed: () => _handleImagePick(ImageSource.gallery),
                  ),
                  Expanded(
                    child: TextField(
                      controller: _questionController,
                      style: TextStyle(color: NeetTokens.textPrimary),
                      decoration: const InputDecoration(
                        hintText: 'Type or snap a question...',
                        hintStyle: TextStyle(color: NeetTokens.textMuted),
                        border: InputBorder.none,
                      ),
                    ),
                  ),
                  IconButton(
                    icon: Icon(
                      Icons.send_rounded,
                      color: NeetTokens.accentPrimary,
                    ),
                    onPressed: () => _handleAskDoubt(),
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
