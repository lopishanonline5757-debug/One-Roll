import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:hive/hive.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import '../../core/config/app_config.dart';
import '../../core/constants/app_constants.dart';
import '../repositories/media_repository.dart';
import '../repositories/auth_repository.dart';
import '../models/media_models.dart';

/// Background upload queue engine with retry and auto-sync.
class UploadQueueService {
  final MediaRepository _mediaRepo;
  final String _userId;
  late Box _box;

  UploadQueueService(this._mediaRepo, this._userId) {
    _box = Hive.box(AppConstants.uploadQueueBox);
  }

  /// Enqueue a file for upload.
  Future<void> enqueue({
    required String eventId,
    required File file,
    required String mediaType,
  }) async {
    final item = UploadQueueItem(
      id: '${DateTime.now().millisecondsSinceEpoch}',
      eventId: eventId,
      localFilePath: file.path,
      mediaType: mediaType,
      createdAt: DateTime.now(),
    );
    await _box.put(item.id, item.toJson());
  }

  /// Process all pending items in the queue.
  Future<void> processQueue() async {
    final items = _getPendingItems();
    int processed = 0;

    for (final item in items) {
      if (processed >= AppConfig.maxConcurrentUploads) break;

      try {
        await _uploadItem(item);
        processed++;
      } catch (e) {
        await _markFailed(item);
      }
    }
  }

  /// Upload a single queue item.
  Future<void> _uploadItem(UploadQueueItem item) async {
    final file = File(item.localFilePath);
    if (!file.existsSync()) {
      await _box.delete(item.id);
      return;
    }

    // Update status to uploading
    await _box.put(item.id, item.copyWith(status: 'uploading').toJson());

    final ext = item.localFilePath.split('.').last;
    final path = _mediaRepo.generateStoragePath(item.eventId, _userId, ext);

    // Upload to storage
    final url = await _mediaRepo.uploadFile(
      bucket: item.mediaType == 'photo' ? 'originals' : 'videos',
      path: path,
      file: file,
    );

    // Insert DB record
    if (item.mediaType == 'photo') {
      await _mediaRepo.insertPhoto(
        eventId: item.eventId,
        userId: _userId,
        originalUrl: url,
      );
    } else {
      await _mediaRepo.insertVideo(
        eventId: item.eventId,
        userId: _userId,
        videoUrl: url,
      );
    }

    // Mark complete and clean up
    await _box.put(item.id, item.copyWith(status: 'completed', progress: 1.0).toJson());
    await file.delete();
  }

  /// Mark item as failed with retry tracking.
  Future<void> _markFailed(UploadQueueItem item) async {
    if (item.retryCount >= AppConfig.uploadRetryAttempts) {
      await _box.put(item.id, item.copyWith(status: 'failed').toJson());
    } else {
      await _box.put(
        item.id,
        item.copyWith(status: 'pending', retryCount: item.retryCount + 1).toJson(),
      );
    }
  }

  /// Get all pending items.
  List<UploadQueueItem> _getPendingItems() {
    final items = <UploadQueueItem>[];
    for (final key in _box.keys) {
      final data = _box.get(key) as Map<dynamic, dynamic>;
      final json = Map<String, dynamic>.from(data);
      final item = UploadQueueItem.fromJson(json);
      if (item.status == 'pending' || item.status == 'failed') {
        items.add(item);
      }
    }
    items.sort((a, b) => a.createdAt.compareTo(b.createdAt));
    return items;
  }

  /// Get queue stats.
  Map<String, int> getStats() {
    int pending = 0, uploading = 0, completed = 0, failed = 0;
    for (final key in _box.keys) {
      final data = _box.get(key) as Map<dynamic, dynamic>;
      final status = data['status'] as String? ?? 'pending';
      switch (status) {
        case 'pending':
          pending++;
          break;
        case 'uploading':
          uploading++;
          break;
        case 'completed':
          completed++;
          break;
        case 'failed':
          failed++;
          break;
      }
    }
    return {
      'pending': pending,
      'uploading': uploading,
      'completed': completed,
      'failed': failed,
    };
  }

  /// Clear completed items.
  Future<void> clearCompleted() async {
    for (final key in _box.keys) {
      final data = _box.get(key) as Map<dynamic, dynamic>;
      if (data['status'] == 'completed') {
        await _box.delete(key);
      }
    }
  }

  /// Retry all failed items.
  Future<void> retryAll() async {
    for (final key in _box.keys) {
      final data = _box.get(key) as Map<dynamic, dynamic>;
      if (data['status'] == 'failed') {
        final json = Map<String, dynamic>.from(data);
        final item = UploadQueueItem.fromJson(json);
        await _box.put(key, item.copyWith(status: 'pending', retryCount: 0).toJson());
      }
    }
    await processQueue();
  }
}

final uploadQueueServiceProvider = Provider<UploadQueueService>((ref) {
  return UploadQueueService(
    ref.watch(mediaRepositoryProvider),
    ref.watch(currentUserProvider)?.id ?? '',
  );
});

/// Auto-sync listener: triggers queue processing when network is available.
class AutoSyncService {
  final UploadQueueService _queue;
  final Connectivity _connectivity = Connectivity();

  AutoSyncService(this._queue) {
    _connectivity.onConnectivityChanged.listen((results) {
      if (!results.contains(ConnectivityResult.none)) {
        _queue.processQueue();
      }
    });
  }

  /// Start listening for connectivity changes.
  void start() {
    _connectivity.onConnectivityChanged.listen((results) {
      if (!results.contains(ConnectivityResult.none)) {
        _queue.processQueue();
      }
    });
  }
}

final autoSyncServiceProvider = Provider<AutoSyncService>((ref) {
  return AutoSyncService(ref.watch(uploadQueueServiceProvider));
});
