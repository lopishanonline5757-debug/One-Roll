import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/event_model.dart';

/// Repository for event CRUD operations via Supabase.
class EventRepository {
  final SupabaseClient _client;
  EventRepository(this._client);

  static const _table = 'events';

  /// Create a new event.
  Future<EventModel> createEvent({
    required String name,
    required String ownerId,
    String? description,
    required DateTime eventDate,
    DateTime? revealAt,
    bool isPublic = false,
    String plan = 'free',
    int maxGuests = 10,
    int maxPhotosPerGuest = 10,
  }) async {
    final data = {
      'name': name,
      'owner_id': ownerId,
      'description': description,
      'event_date': eventDate.toIso8601String(),
      'reveal_at': revealAt?.toIso8601String(),
      'is_public': isPublic,
      'plan': plan,
      'max_guests': maxGuests,
      'max_photos_per_guest': maxPhotosPerGuest,
    };
    final result = await _client.from(_table).insert(data).select().single();
    return EventModel.fromJson(result);
  }

  /// Get event by ID.
  Future<EventModel?> getEvent(String eventId) async {
    final result =
        await _client.from(_table).select().eq('id', eventId).maybeSingle();
    return result != null ? EventModel.fromJson(result) : null;
  }

  /// List events for a user (as owner or member).
  Future<List<EventModel>> getUserEvents(String userId, {int page = 0, int limit = 20}) async {
    final offset = page * limit;
    // Get events where user is a member
    final result = await _client
        .from('members')
        .select('events(*)')
        .eq('user_id', userId)
        .range(offset, offset + limit - 1);
    final events = <EventModel>[];
    for (final row in result) {
      final eventData = row['events'] as Map<String, dynamic>?;
      if (eventData != null) {
        events.add(EventModel.fromJson(eventData));
      }
    }
    return events;
  }

  /// Search events by name.
  Future<List<EventModel>> searchEvents(String query) async {
    final result = await _client
        .from(_table)
        .select()
        .ilike('name', '%$query%')
        .eq('is_public', true)
        .limit(20);
    return result.map((e) => EventModel.fromJson(e)).toList();
  }

  /// Update event.
  Future<EventModel> updateEvent(String eventId, Map<String, dynamic> updates) async {
    updates['updated_at'] = DateTime.now().toIso8601String();
    final result =
        await _client.from(_table).update(updates).eq('id', eventId).select().single();
    return EventModel.fromJson(result);
  }

  /// Delete event.
  Future<void> deleteEvent(String eventId) async {
    await _client.from(_table).delete().eq('id', eventId);
  }

  /// Join event by invite code.
  Future<EventModel?> joinByInviteCode(String inviteCode, String userId) async {
    final event = await _client
        .from(_table)
        .select()
        .eq('invite_code', inviteCode)
        .maybeSingle();
    if (event == null) return null;

    await _client.from('members').insert({
      'event_id': event['id'],
      'user_id': userId,
      'role': 'member',
      'joined_at': DateTime.now().toIso8601String(),
    });
    return EventModel.fromJson(event);
  }

  /// Leave event.
  Future<void> leaveEvent(String eventId, String userId) async {
    await _client
        .from('members')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', userId);
  }

  /// Realtime subscription to events.
  RealtimeChannel subscribeToEvents(Function() callback) {
    final channel = _client.channel('events-changes');
    channel.onPostgresChanges(
      event: PostgresChangeEvent.all,
      schema: 'public',
      table: _table,
      callback: (payload) => callback(),
    );
    channel.subscribe();
    return channel;
  }
}

final eventRepositoryProvider = Provider<EventRepository>((ref) {
  return EventRepository(ref.watch(supabaseClientProvider));
});
