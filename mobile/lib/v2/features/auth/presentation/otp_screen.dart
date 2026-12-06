import 'dart:async';
import 'package:flutter/material.dart';
import '../../../core/constants/tokens.dart';
import '../../../core/api/api_client.dart';
import '../../../core/security/secure_storage.dart';

class NativeOtpScreen extends StatefulWidget {
  final String email;
  final VoidCallback onOtpSuccess;
  final String otpType; // 'signup' or 'recovery'

  const NativeOtpScreen({
    super.key,
    required this.email,
    required this.onOtpSuccess,
    this.otpType = 'signup',
  });

  @override
  State<NativeOtpScreen> createState() => _NativeOtpScreenState();
}

class _NativeOtpScreenState extends State<NativeOtpScreen> {
  final _otpController = TextEditingController();
  bool _isLoading = false;
  String? _errorMessage;
  String? _successMessage;
  int _cooldown = 60;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _startCooldown();
  }

  @override
  void dispose() {
    _timer?.cancel();
    _otpController.dispose();
    super.dispose();
  }

  void _startCooldown() {
    setState(() => _cooldown = 60);
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_cooldown > 0) {
        setState(() => _cooldown--);
      } else {
        timer.cancel();
      }
    });
  }

  Future<void> _handleResend() async {
    setState(() {
      _errorMessage = null;
      _successMessage = null;
    });

    try {
      if (widget.otpType == 'recovery') {
        await NeetApiClient().resetPassword(widget.email);
      } else {
        await NeetApiClient().resendOtp(widget.email);
      }
      if (!mounted) return;
      _startCooldown();
      setState(() => _successMessage = 'A new verification code has been sent to your email.');
    } catch (e) {
      if (!mounted) return;
      setState(() => _errorMessage = 'Failed to resend code. Please try again.');
    }
  }

  Future<void> _handleVerify() async {
    final otp = _otpController.text.trim();
    if (otp.length < 6) {
      setState(() => _errorMessage = 'Please enter the full verification code');
      return;
    }

    setState(() {
      _isLoading = true;
      _errorMessage = null;
      _successMessage = null;
    });

    try {
      final res = await NeetApiClient().verifyOtp(widget.email, otp, type: widget.otpType);
      if (res.statusCode == 200 && res.data is Map) {
        final data = res.data as Map;
        final token = (data['token'] ?? data['access_token'])?.toString();
        if (token != null && token.isNotEmpty) {
          await SecureStorageService.saveSession(
            token: token,
            refreshToken: (data['refresh_token'] ?? data['refreshToken'])?.toString(),
            userId: data['user']?['id']?.toString() ?? '',
            email: widget.email,
          );
          if (!mounted) return;
          widget.onOtpSuccess();
          return;
        }
      }
      if (!mounted) return;
      setState(() {
        _errorMessage = (res.data is Map ? res.data['error']?.toString() : null) ?? 'Invalid code. Please check and try again.';
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _errorMessage = 'Verification failed. Please try again.';
      });
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isRecovery = widget.otpType == 'recovery';
    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: NeetTokens.textPrimary),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                isRecovery ? 'Reset Password' : 'Verify Email',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                  color: NeetTokens.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'We sent a verification code to ${widget.email}',
                style: TextStyle(fontSize: 16, color: NeetTokens.textMuted),
              ),
              const SizedBox(height: 32),

              if (_errorMessage != null)
                Container(
                  padding: const EdgeInsets.all(12),
                  margin: const EdgeInsets.only(bottom: 16),
                  decoration: BoxDecoration(
                    color: NeetTokens.error.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: NeetTokens.error.withValues(alpha: 0.5)),
                  ),
                  child: Text(
                    _errorMessage!,
                    style: TextStyle(color: NeetTokens.error),
                  ),
                ),

              if (_successMessage != null)
                Container(
                  padding: const EdgeInsets.all(12),
                  margin: const EdgeInsets.only(bottom: 16),
                  decoration: BoxDecoration(
                    color: NeetTokens.success.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: NeetTokens.success.withValues(alpha: 0.5)),
                  ),
                  child: Text(
                    _successMessage!,
                    style: TextStyle(color: NeetTokens.success),
                  ),
                ),

              TextField(
                controller: _otpController,
                keyboardType: TextInputType.number,
                maxLength: 8,
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 24, letterSpacing: 8, color: NeetTokens.textPrimary),
                decoration: InputDecoration(
                  counterText: '',
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  filled: true,
                  fillColor: NeetTokens.bgSecondary,
                ),
                onChanged: (v) {
                  if (v.length == 8) _handleVerify();
                },
              ),
              const SizedBox(height: 32),

              ElevatedButton(
                onPressed: _isLoading ? null : _handleVerify,
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  backgroundColor: NeetTokens.accentPrimary,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: _isLoading
                    ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                    : const Text('Verify', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              ),

              const SizedBox(height: 24),

              TextButton(
                onPressed: _cooldown > 0 ? null : _handleResend,
                child: Text(
                  _cooldown > 0 ? 'Resend code in ${_cooldown}s' : 'Resend Code',
                  style: TextStyle(
                    color: _cooldown > 0 ? NeetTokens.textMuted : NeetTokens.accentPrimary,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
