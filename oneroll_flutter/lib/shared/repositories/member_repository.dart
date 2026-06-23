import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/media_models.dart';
import 'auth_repository.dart';

/// Repository for event member operations.
class MemberRepository {
  final SupabaseClient _client;
  MemberRepository(this._client);

  static const _table = 'members';

  /// Get all members of an event.
  Future<List<MemberModel>> getMembers(String eventId) async {
    final result = await _client
        .from(_table)
        .select('*, users:users(display_name, avatar_url, email)')
        .eq('event_id', eventId)
        .order('joined_at', ascending: true);
    return result.map((e) {
      final userData = e['users'] as Map<String, dynamic>?;
      return MemberModel(
        id: e['id'] as String,
        eventId: e['event_id'] as String,
        userId: e['user_id'] as String,
        role: e['role'] as String,
        displayName: userData?['display_name'] as String?,
        avatarUrl: userData?['avatar_url'] as String?,
        email: userData?['email'] as String?,
        joinedAt: DateTime.parse(e['joined_at'] as String),
      );
    }).toList();
  }

  /// Update member role.
  Future<void> updateRole(String memberId, String role) async {
    await _client.from(_table).update({'role': role}).eq('id', memberId);
  }

  /// Remove member.
  Future<void> removeMember(String memberId) async {
    await _client.from(_table).delete().eq('id', memberId);
  }

  /// Get current user's role in an event.
  Future<String?> getUserRole(String eventId, String userId) async {
    final result = await _client
        .from(_table)
        .select('role')
        .eq('event_id', eventId)
        .eq('user_id', userId)
        .maybeSingle();
    return result?['role'] as String?;
  }
}

final memberRepositoryProvider = Provider<MemberRepository>((ref) {
  return MemberRepository(ref.watch(supabaseClientProvider));
});

/// Repository for notification operations.
class NotificationRepository {
  final SupabaseClient _client;
  NotificationRepository(this._client);

  static const _table = 'notifications';

  /// Get user notifications.
  Future<List<NotificationModel>> getNotifications(String userId,
      {int limit = 50}) async {
    final result = await _client
        .from(_table)
        .select()
        .eq('user_id', userId)
        .order('created_at', ascending: false)
        .limit(limit);
    return result.map((e) => NotificationModel.fromJson(e)).toList();
  }

  /// Mark notification as read.
  Future<void> markAsRead(String notificationId) async {
    await _client
        .from(_table)
        .update({'is_read': true}).eq('id', notificationId);
  }

  /// Mark all as read.
  Future<void> markAllAsRead(String userId) async {
    await _client
        .from(_table)
        .update({'is_read': true}).eq('user_id', userId).eq('is_read', false);
  }

  /// Unread count.
  Future<int> unreadCount(String userId) async {
    final result = await _client
        .from(_table)
        .select()
        .eq('user_id', userId)
        .eq('is_read', false)
        .count(CountOption.exact);
    return result.count;
  }

  /// Realtime subscription.
  RealtimeChannel subscribe(String userId, Function() callback) {
    final channel = _client.channel('notifications-$userId');
    channel.onPostgresChanges(
      event: PostgresChangeEvent.all,
      schema: 'public',
      table: _table,
      filter: PostgresChangeFilter(
        type: PostgresFilterType.eq,
        column: 'user_id',
        value: userId,
      ),
      callback: (payload) => callback(),
    );
    channel.subscribe();
    return channel;
  }
}

final notificationRepositoryProvider = Provider<NotificationRepository>((ref) {
  return NotificationRepository(ref.watch(supabaseClientProvider));
});
