import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../shared/repositories/event_repository.dart';
import '../../../../shared/repositories/auth_repository.dart';

class JoinEventScreen extends ConsumerStatefulWidget {
  const JoinEventScreen({super.key});
  @override
  ConsumerState<JoinEventScreen> createState() => _JoinEventScreenState();
}

class _JoinEventScreenState extends ConsumerState<JoinEventScreen> {
  final _codeCtrl = TextEditingController();
  bool _isLoading = false;
  String? _error;

  @override
  void dispose() {
    _codeCtrl.dispose();
    super.dispose();
  }

  Future<void> _joinEvent() async {
    if (_codeCtrl.text.isEmpty) return;
    setState(() {
      _isLoading = true;
      _error = null;
    });
    try {
      final user = ref.read(currentUserProvider);
      if (user == null) {
        setState(() => _error = 'Please sign in first');
        return;
      }
      final event = await ref
          .read(eventRepositoryProvider)
          .joinByInviteCode(_codeCtrl.text.trim(), user.id);
      if (event == null) {
        setState(() => _error = 'Invalid invite code');
      } else {
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Joined "${event.name}"!')),
        );
        context.go(AppConstants.homeRoute);
      }
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: const Text('Join Event')),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 420),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Icon(Icons.qr_code_scanner,
                    size: 80, color: theme.colorScheme.primary),
                const SizedBox(height: 24),
                Text('Join an Event',
                    style: theme.textTheme.headlineSmall,
                    textAlign: TextAlign.center),
                const SizedBox(height: 8),
                Text('Enter the invite code or scan a QR code.',
                    style: theme.textTheme.bodyMedium?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant),
                    textAlign: TextAlign.center),
                const SizedBox(height: 32),
                TextField(
                  controller: _codeCtrl,
                  decoration: InputDecoration(
                    labelText: 'Invite Code',
                    errorText: _error,
                    prefixIcon: const Icon(Icons.vpn_key),
                  ),
                  onSubmitted: (_) => _joinEvent(),
                ),
                const SizedBox(height: 24),
                ElevatedButton(
                  onPressed: _isLoading ? null : _joinEvent,
                  child: _isLoading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2))
                      : const Text('Join'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
