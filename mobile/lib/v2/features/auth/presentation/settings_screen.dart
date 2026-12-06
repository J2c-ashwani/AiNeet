import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/tokens.dart';
import '../../../core/api/api_client.dart';
import '../../../core/security/secure_storage.dart';
import '../../../core/cache/offline_cache.dart';

const kAppVersion = '2.0.0';

class NativeSettingsScreen extends StatefulWidget {
  final VoidCallback onLogout;
  const NativeSettingsScreen({super.key, required this.onLogout});

  @override
  State<NativeSettingsScreen> createState() => _NativeSettingsScreenState();
}

class _NativeSettingsScreenState extends State<NativeSettingsScreen> {
  bool _notificationsEnabled = true;

  @override
  void initState() {
    super.initState();
    _loadNotificationPreference();
  }

  Future<void> _loadNotificationPreference() async {
    final cached = await OfflineCacheService.getCachedUserData('pref_push_notifications');
    if (cached is Map && cached['enabled'] is bool && mounted) {
      setState(() => _notificationsEnabled = cached['enabled'] as bool);
    }
  }

  Future<void> _toggleNotifications(bool enabled) async {
    setState(() => _notificationsEnabled = enabled);
    await OfflineCacheService.cacheUserData('pref_push_notifications', {'enabled': enabled}, ttlSeconds: 31536000);
    try {
      if (!enabled) {
        await NeetApiClient().updateFcmToken(token: '');
      }
    } catch (_) {}
  }

  Future<void> _launchUrl(String urlString) async {
    final url = Uri.parse(urlString);
    if (await canLaunchUrl(url)) {
      await launchUrl(url, mode: LaunchMode.externalApplication);
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Could not open link')),
        );
      }
    }
  }

  void _showChangePasswordDialog() {
    final pwdController = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: NeetTokens.bgSecondary,
        title: Text('Change Password'),
        content: TextField(
          controller: pwdController,
          obscureText: true,
          decoration: const InputDecoration(hintText: 'New Password'),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text('Cancel'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: NeetTokens.accentPrimary,
              foregroundColor: Colors.white,
            ),
            onPressed: () async {
              final nextPwd = pwdController.text.trim();
              if (nextPwd.length < 8) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Password must be at least 8 characters.', style: TextStyle(color: Colors.white))),
                );
                return;
              }
              Navigator.pop(ctx);
              try {
                await NeetApiClient().dio.post('/api/auth/update-password', data: {
                  'password': nextPwd,
                });
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Password updated successfully', style: TextStyle(color: Colors.white))),
                  );
                }
              } catch (e) {
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Failed to update password. Please retry.', style: TextStyle(color: Colors.white))),
                  );
                }
              }
            },
            child: const Text('Save'),
          ),
        ],
      ),
    ).whenComplete(() => pwdController.dispose());
  }

  void _showDeleteAccountDialog() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: NeetTokens.bgSecondary,
        title: const Text('Delete Account'),
        content: const Text('Are you sure? This action cannot be undone and all your data will be permanently deleted.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: NeetTokens.error,
              foregroundColor: Colors.white,
            ),
            onPressed: () async {
              Navigator.pop(ctx);
              try {
                await NeetApiClient().deleteAccount();
                await SecureStorageService.clearSession();
                await OfflineCacheService.clearAll();
                widget.onLogout();
              } catch (e) {
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Failed to delete account')),
                  );
                }
              }
            },
            child: Text('Delete'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: NeetTokens.bgPrimary,
      appBar: AppBar(
        title: Text('Settings'),
        backgroundColor: NeetTokens.bgPrimary,
        elevation: 0,
      ),
      body: ListView(
        children: [
          _buildSectionHeader('Account'),
          ListTile(
            leading: Icon(Icons.lock_outline),
            title: Text('Change Password'),
            onTap: _showChangePasswordDialog,
          ),
          ListTile(
            leading: Icon(Icons.delete_outline, color: NeetTokens.error),
            title: Text('Delete Account', style: TextStyle(color: NeetTokens.error)),
            onTap: _showDeleteAccountDialog,
          ),

          _buildSectionHeader('Notifications'),
          SwitchListTile(
            secondary: Icon(Icons.notifications_none),
            title: Text('Push Notifications'),
            subtitle: Text(
              _notificationsEnabled ? 'Daily revision & mock alerts active' : 'Notifications paused',
              style: TextStyle(color: NeetTokens.textMuted, fontSize: 12),
            ),
            value: _notificationsEnabled,
            onChanged: _toggleNotifications,
            activeThumbColor: NeetTokens.accentPrimary,
          ),

          _buildSectionHeader('About'),
          ListTile(
            leading: Icon(Icons.info_outline),
            title: Text('App Version'),
            trailing: Text(kAppVersion, style: TextStyle(color: NeetTokens.textMuted)),
          ),
          ListTile(
            leading: Icon(Icons.privacy_tip_outlined),
            title: Text('Privacy Policy'),
            onTap: () => _launchUrl('${NeetApiClient.defaultBaseUrl}/privacy'),
            trailing: Icon(Icons.open_in_new, size: 16),
          ),
          ListTile(
            leading: Icon(Icons.description_outlined),
            title: Text('Terms of Service'),
            onTap: () => _launchUrl('${NeetApiClient.defaultBaseUrl}/terms'),
            trailing: Icon(Icons.open_in_new, size: 16),
          ),
          ListTile(
            leading: Icon(Icons.receipt_long_outlined),
            title: Text('Refund & Cancellation Policy'),
            onTap: () => _launchUrl('${NeetApiClient.defaultBaseUrl}/refund-policy'),
            trailing: Icon(Icons.open_in_new, size: 16),
          ),
          ListTile(
            leading: Icon(Icons.manage_accounts_outlined),
            title: Text('Account & Data Deletion Guide'),
            onTap: () => _launchUrl('${NeetApiClient.defaultBaseUrl}/account-deletion'),
            trailing: Icon(Icons.open_in_new, size: 16),
          ),

          _buildSectionHeader('Danger Zone'),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: NeetTokens.bgSecondary,
                foregroundColor: NeetTokens.error,
                padding: const EdgeInsets.symmetric(vertical: 16),
                side: BorderSide(color: NeetTokens.error),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              icon: Icon(Icons.logout),
              label: Text('Log Out'),
              onPressed: widget.onLogout,
            ),
          ),
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 24, 16, 8),
      child: Text(
        title.toUpperCase(),
        style: TextStyle(
          fontSize: 13,
          fontWeight: FontWeight.bold,
          color: NeetTokens.textMuted,
          letterSpacing: 1.2,
        ),
      ),
    );
  }
}
