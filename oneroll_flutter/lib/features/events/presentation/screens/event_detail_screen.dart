import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:qr_flutter/qr_flutter.dart';
import 'package:share_plus/share_plus.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../core/utils/helpers.dart';
import '../../../../shared/models/event_model.dart';
import '../../../../shared/repositories/event_repository.dart';
import '../../../../shared/repositories/auth_repository.dart';

/// Provider to fetch a single event by ID.
final eventDetailProvider =
    FutureProvider.autoDispose.family<EventModel?, String>((ref, id) async {
  return ref.watch(eventRepositoryProvider).getEvent(id);
});

class EventDetailScreen extends ConsumerWidget {
  final String eventId;
  const EventDetailScreen({super.key, required this.eventId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final eventAsync = ref.watch(eventDetailProvider(eventId));

    return eventAsync.when(
      loading: () =>
          const Scaffold(body: Center(child: CircularProgressIndicator())),
      error: (e, _) => Scaffold(
        appBar: AppBar(),
        body: Center(child: Text('Error: $e')),
      ),
      data: (event) {
        if (event == null) {
          return Scaffold(
            appBar: AppBar(),
            body: const Center(child: Text('Event not found')),
          );
        }
        return _buildDetail(context, event);
      },
    );
  }

  Widget _buildDetail(BuildContext context, EventModel event) {
    final theme = Theme.of(context);
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          SliverAppBar.large(
            title: Text(event.name),
            actions: [
              IconButton(
                icon: const Icon(Icons.share),
                onPressed: () => _shareInvite(event),
              ),
              PopupMenuButton(
                itemBuilder: (_) => [
                  const PopupMenuItem(value: 'edit', child: Text('Edit')),
                  const PopupMenuItem(value: 'members', child: Text('Members')),
                  const PopupMenuItem(value: 'leave', child: Text('Leave Event')),
                  const PopupMenuItem(value: 'delete', child: Text('Delete', style: TextStyle(color: Colors.red))),
                ],
                onSelected: (v) => _handleAction(context, v, event),
              ),
            ],
            flexibleSpace: FlexibleSpaceBar(
              background: event.coverImageUrl != null
                  ? CachedNetworkImage(
                      imageUrl: event.coverImageUrl!,
                      fit: BoxFit.cover,
                    )
                  : Container(color: theme.colorScheme.surfaceContainerHighest),
            ),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Info cards
                  _InfoRow(icon: Icons.calendar_today, label: 'Date',
                      value: DateUtils2.formatDate(event.eventDate)),
                  _InfoRow(icon: Icons.people, label: 'Members',
                      value: '${event.memberCount}'),
                  _InfoRow(icon: Icons.photo, label: 'Photos',
                      value: '${event.photoCount}'),
                  _InfoRow(icon: Icons.star, label: 'Plan',
                      value: event.plan[0].toUpperCase() + event.plan.substring(1)),
                  _InfoRow(icon: event.isPublic ? Icons.public : Icons.lock,
                      label: 'Visibility',
                      value: event.isPublic ? 'Public' : 'Private'),
                  if (event.revealAt != null)
                    _InfoRow(icon: Icons.visibility, label: 'Reveal',
                        value: DateUtils2.formatDate(event.revealAt!)),
                  if (event.description != null) ...[
                    const SizedBox(height: 16),
                    Text(event.description!, style: theme.textTheme.bodyLarge),
                  ],
                  const SizedBox(height: 24),
                  // Invite QR Code
                  if (event.inviteCode != null) ...[
                    Center(
                      child: Column(children: [
                        Text('Invite Code',
                            style: theme.textTheme.titleMedium),
                        const SizedBox(height: 12),
                        QrImageView(
                          data: event.inviteCode!,
                          version: QrVersions.auto,
                          size: 200,
                          eyeStyle: const QrEyeStyle(
                              eyeShape: QrEyeShape.roundedRect),
                          dataModuleStyle: const QrDataModuleStyle(
                              dataModuleShape: QrDataModuleShape.roundedRect),
                        ),
                        const SizedBox(height: 8),
                        Text(event.inviteCode!,
                            style: theme.textTheme.titleLarge
                                ?.copyWith(fontWeight: FontWeight.bold)),
                      ]),
                    ),
                  ],
                  const SizedBox(height: 24),
                  // Action buttons
                  Row(children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () =>
                            context.push('/camera?eventId=${event.id}'),
                        icon: const Icon(Icons.camera_alt),
                        label: const Text('Camera'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () =>
                            context.push('/gallery?eventId=${event.id}'),
                        icon: const Icon(Icons.photo_library),
                        label: const Text('Gallery'),
                      ),
                    ),
                  ]),
                  const SizedBox(height: 12),
                  OutlinedButton.icon(
                    onPressed: () =>
                        context.push('/members?eventId=${event.id}'),
                    icon: const Icon(Icons.people_outline),
                    label: const Text('View Members'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _shareInvite(EventModel event) {
    final code = event.inviteCode ?? event.id;
    Share.share(
        'Join my event "${event.name}" on OneRoll!\nInvite code: $code');
  }

  void _handleAction(BuildContext context, String action, EventModel event) {
    switch (action) {
      case 'members':
        context.push('/members?eventId=${event.id}');
        break;
      case 'delete':
        _confirmDelete(context, event);
        break;
      case 'leave':
        context.pop();
        break;
    }
  }

  void _confirmDelete(BuildContext context, EventModel event) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Delete Event?'),
        content: Text('Are you sure you want to delete "${event.name}"?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          TextButton(
            onPressed: () {
              Navigator.pop(ctx);
              context.pop();
            },
            child: const Text('Delete', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  const _InfoRow({required this.icon, required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Icon(icon, size: 20, color: theme.colorScheme.onSurfaceVariant),
          const SizedBox(width: 12),
          Text('$label: ', style: theme.textTheme.bodyMedium),
          Text(value,
              style: theme.textTheme.bodyMedium
                  ?.copyWith(fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}
