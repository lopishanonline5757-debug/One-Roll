import 'package:flutter_test/flutter_test.dart';
import 'package:oneroll_flutter/shared/models/user_model.dart';
import 'package:oneroll_flutter/shared/models/event_model.dart';
import 'package:oneroll_flutter/shared/models/media_models.dart';

void main() {
  group('UserModel', () {
    test('fromJson creates valid model', () {
      final json = {
        'id': 'user-1',
        'email': 'test@example.com',
        'display_name': 'Test User',
        'avatar_url': null,
        'created_at': '2024-01-01T00:00:00.000Z',
      };
      final user = UserModel.fromJson(json);
      expect(user.id, 'user-1');
      expect(user.email, 'test@example.com');
      expect(user.displayName, 'Test User');
    });

    test('copyWith creates new instance', () {
      const user = UserModel(
        id: 'user-1',
        email: 'test@example.com',
        createdAt: null as dynamic,
      );
      final updated = user.copyWith(displayName: 'New Name');
      expect(updated.displayName, 'New Name');
      expect(updated.email, 'test@example.com');
    });
  });

  group('EventModel', () {
    test('fromJson creates valid model', () {
      final json = {
        'id': 'event-1',
        'name': 'Test Event',
        'owner_id': 'user-1',
        'event_date': '2024-12-25T00:00:00.000Z',
        'is_public': false,
        'plan': 'free',
        'max_guests': 10,
        'max_photos_per_guest': 10,
        'photo_count': 5,
        'member_count': 3,
        'created_at': '2024-01-01T00:00:00.000Z',
      };
      final event = EventModel.fromJson(json);
      expect(event.id, 'event-1');
      expect(event.name, 'Test Event');
      expect(event.photoCount, 5);
    });

    test('copyWith preserves unchanged fields', () {
      final event = EventModel(
        id: 'event-1',
        name: 'Original',
        ownerId: 'user-1',
        eventDate: DateTime(2024, 12, 25),
        createdAt: DateTime(2024),
      );
      final updated = event.copyWith(name: 'Updated');
      expect(updated.name, 'Updated');
      expect(updated.ownerId, 'user-1');
    });
  });

  group('UploadQueueItem', () {
    test('fromJson and copyWith work correctly', () {
      final json = {
        'id': 'q-1',
        'event_id': 'event-1',
        'local_file_path': '/path/to/file.jpg',
        'media_type': 'photo',
        'status': 'pending',
        'retry_count': 0,
        'progress': 0.0,
        'created_at': '2024-01-01T00:00:00.000Z',
      };
      final item = UploadQueueItem.fromJson(json);
      expect(item.id, 'q-1');
      expect(item.status, 'pending');

      final uploading = item.copyWith(status: 'uploading', progress: 0.5);
      expect(uploading.status, 'uploading');
      expect(uploading.progress, 0.5);
      expect(uploading.eventId, 'event-1');
    });
  });

  group('PhotoModel', () {
    test('fromJson creates valid model', () {
      final json = {
        'id': 'photo-1',
        'event_id': 'event-1',
        'user_id': 'user-1',
        'original_url': 'https://example.com/photo.jpg',
        'like_count': 5,
        'created_at': '2024-01-01T00:00:00.000Z',
      };
      final photo = PhotoModel.fromJson(json);
      expect(photo.id, 'photo-1');
      expect(photo.likeCount, 5);
    });
  });
}
