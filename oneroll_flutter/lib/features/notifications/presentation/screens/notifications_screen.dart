import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../shared/models/media_models.dart';
import '../../../../shared/repositories/member_repository.dart';
import '../../../../shared/repositories/auth_repository.dart';
import '../../../../core/utils/helpers.dart';

final notificationsProvider = FutureProvider.autoDispose<List<NotificationModel>>((ref) async {
  final user = ref.watch(currentUserProvider);
  if (user == null) return [];
  return ref.watch(notificationRepositoryProvider).getNotifications(user.id);
});

final unreadCountProvider = FutureProvider.autoDispose<int>((ref) async {
  final user = ref.watch(currentUserProvider);
  if (user == null) return 0;
  return ref.watch(notificationRepositoryProvider).unreadCount(user.id);
});

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final notifsAsync = ref.watch(notificationsProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          TextButton(
            onPressed: () async {
              final user = ref.read(currentUserProvider);
              if (user != null) {
                await ref.read(notificationRepositoryProvider).markAllAsRead(user.id);
                ref.invalidate(notificationsProvider);
              }
            },
            child: const Text('Mark all read'),
          ),
        ],
      ),
      body: notifsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
        data: (notifs) {
          if (notifs.isEmpty) {
            return Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.notifications_none,
                      size: 80, color: theme.colorScheme.onSurfaceVariant),
                  const SizedBox(height: 16),
                  Text('No notifications', style: theme.textTheme.titleMedium),
                ],
              ),
            );
          }
          return ListView.separated(
            itemCount: notifs.length,
            separatorBuilder: (_, __) => const Divider(height: 1),
            itemBuilder: (ctx, i) {
              final n = notifs[i];
              return ListTile(
                leading: CircleAvatar(
                  backgroundColor: n.isRead
                      ? theme.colorScheme.surfaceContainerHighest
                      : theme.colorScheme.primaryContainer,
                  child: Icon(_notifIcon(n.type),
                      color: n.isRead
                          ? theme.colorScheme.onSurfaceVariant
                          : theme.colorScheme.onPrimaryContainer),
                ),
                title: Text(n.title,
                    style: TextStyle(
                        fontWeight:
                            n.isRead ? FontWeight.normal : FontWeight.bold)),
                subtitle: Text(n.body),
                trailing: Text(DateUtils2.relative(n.createdAt),
                    style: theme.textTheme.labelSmall),
                onTap: () async {
                  if (!n.isRead) {
                    await ref
                        .read(notificationRepositoryProvider)
                        .markAsRead(n.id);
                    ref.invalidate(notificationsProvider);
                  }
                },
              );
            },
          );
        },
      ),
    );
  }

  IconData _notifIcon(String type) {
    return switch (type) {
      'event_invite' => Icons.mail,
      'photo_upload' => Icons.photo,
      'comment' => Icons.comment,
      'like' => Icons.favorite,
      'member_joined' => Icons.person_add,
      _ => Icons.notifications,
    };
  }
}
