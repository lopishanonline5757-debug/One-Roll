import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:uuid/uuid.dart';
import '../models/media_models.dart';
import 'auth_repository.dart';

/// Repository for photo & video operations via Supabase.
class MediaRepository {
  final SupabaseClient _client;
  MediaRepository(this._client);

  static const _photosTable = 'photos';
  static const _videosTable = 'videos';
  static const _commentsTable = 'comments';
  static const _likesTable = 'likes';

  /// Upload file to Supabase Storage and return public URL.
  Future<String> uploadFile({
    required String bucket,
    required String path,
    required File file,
    String? contentType,
  }) async {
    await _client.storage.from(bucket).upload(path, file,
        fileOptions: FileOptions(contentType: contentType));
    return _client.storage.from(bucket).getPublicUrl(path);
  }

  /// Insert photo record.
  Future<PhotoModel> insertPhoto({
    required String eventId,
    required String userId,
    required String originalUrl,
    String? compressedUrl,
    String? thumbnailUrl,
    String? caption,
    int width = 0,
    int height = 0,
  }) async {
    final data = {
      'event_id': eventId,
      'user_id': userId,
      'original_url': originalUrl,
      'compressed_url': compressedUrl,
      'thumbnail_url': thumbnailUrl,
      'caption': caption,
      'width': width,
      'height': height,
    };
    final result =
        await _client.from(_photosTable).insert(data).select().single();
    return PhotoModel.fromJson(result);
  }

  /// Insert video record.
  Future<VideoModel> insertVideo({
    required String eventId,
    required String userId,
    required String videoUrl,
    String? thumbnailUrl,
    String? caption,
    int durationSeconds = 0,
  }) async {
    final data = {
      'event_id': eventId,
      'user_id': userId,
      'video_url': videoUrl,
      'thumbnail_url': thumbnailUrl,
      'caption': caption,
      'duration_seconds': durationSeconds,
    };
    final result =
        await _client.from(_videosTable).insert(data).select().single();
    return VideoModel.fromJson(result);
  }

  /// Get photos for an event with pagination.
  Future<List<PhotoModel>> getPhotos(String eventId,
      {int page = 0, int limit = 30}) async {
    final offset = page * limit;
    final result = await _client
        .from(_photosTable)
        .select()
        .eq('event_id', eventId)
        .order('created_at', ascending: false)
        .range(offset, offset + limit - 1);
    return result.map((e) => PhotoModel.fromJson(e)).toList();
  }

  /// Get videos for an event.
  Future<List<VideoModel>> getVideos(String eventId) async {
    final result = await _client
        .from(_videosTable)
        .select()
        .eq('event_id', eventId)
        .order('created_at', ascending: false);
    return result.map((e) => VideoModel.fromJson(e)).toList();
  }

  /// Delete photo.
  Future<void> deletePhoto(String photoId) async {
    await _client.from(_photosTable).delete().eq('id', photoId);
  }

  /// Toggle like on a photo.
  Future<bool> toggleLike(String photoId, String userId) async {
    final existing = await _client
        .from(_likesTable)
        .select()
        .eq('photo_id', photoId)
        .eq('user_id', userId)
        .maybeSingle();
    if (existing != null) {
      await _client.from(_likesTable).delete().eq('id', existing['id']);
      return false;
    }
    await _client.from(_likesTable).insert({
      'photo_id': photoId,
      'user_id': userId,
    });
    return true;
  }

  /// Add comment.
  Future<CommentModel> addComment({
    required String photoId,
    required String userId,
    required String content,
  }) async {
    final result = await _client.from(_commentsTable).insert({
      'photo_id': photoId,
      'user_id': userId,
      'content': content,
    }).select().single();
    return CommentModel.fromJson(result);
  }

  /// Get comments for a photo.
  Future<List<CommentModel>> getComments(String photoId) async {
    final result = await _client
        .from(_commentsTable)
        .select()
        .eq('photo_id', photoId)
        .order('created_at', ascending: true);
    return result.map((e) => CommentModel.fromJson(e)).toList();
  }

  /// Realtime subscription to photos.
  RealtimeChannel subscribeToPhotos(String eventId, Function() callback) {
    final channel = _client.channel('photos-$eventId');
    channel.onPostgresChanges(
      event: PostgresChangeEvent.all,
      schema: 'public',
      table: _photosTable,
      filter: PostgresChangeFilter(
        type: PostgresFilterType.eq,
        column: 'event_id',
        value: eventId,
      ),
      callback: (payload) => callback(),
    );
    channel.subscribe();
    return channel;
  }

  /// Generate unique storage path.
  String generateStoragePath(String eventId, String userId, String ext) {
    return '$eventId/$userId/${const Uuid().v4()}.$ext';
  }
}

final mediaRepositoryProvider = Provider<MediaRepository>((ref) {
  return MediaRepository(ref.watch(supabaseClientProvider));
});
