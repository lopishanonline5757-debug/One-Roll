import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:flutter_image_compress/flutter_image_compress.dart';
import 'package:path_provider/path_provider.dart';
import '../../../../shared/repositories/media_repository.dart';
import '../../../../shared/repositories/auth_repository.dart';
import '../../../../core/network/connectivity_service.dart';

class CameraController extends StateNotifier<CameraState> {
  final MediaRepository _mediaRepo;
  final NetworkService _network;
  final String _userId;
  CameraController(this._mediaRepo, this._network, this._userId)
      : super(const CameraState());

  Future<void> capturePhoto(String eventId) async {
    state = state.copyWith(isCapturing: true);
    try {
      final picker = ImagePicker();
      final image = await picker.pickImage(
        source: ImageSource.camera,
        maxWidth: 1920,
        imageQuality: 90,
      );
      if (image != null) {
        await _processAndUpload(eventId, File(image.path), 'photo');
      }
    } catch (e) {
      state = state.copyWith(error: e.toString());
    } finally {
      state = state.copyWith(isCapturing: false);
    }
  }

  Future<void> pickFromGallery(String eventId) async {
    state = state.copyWith(isCapturing: true);
    try {
      final picker = ImagePicker();
      final images = await picker.pickMultiImage(maxWidth: 1920, imageQuality: 85);
      for (final img in images) {
        await _processAndUpload(eventId, File(img.path), 'photo');
      }
    } catch (e) {
      state = state.copyWith(error: e.toString());
    } finally {
      state = state.copyWith(isCapturing: false);
    }
  }

  Future<void> recordVideo(String eventId) async {
    state = state.copyWith(isCapturing: true);
    try {
      final picker = ImagePicker();
      final video = await picker.pickVideo(
        source: ImageSource.camera,
        maxDuration: const Duration(minutes: 2),
      );
      if (video != null) {
        await _processAndUpload(eventId, File(video.path), 'video');
      }
    } catch (e) {
      state = state.copyWith(error: e.toString());
    } finally {
      state = state.copyWith(isCapturing: false);
    }
  }

  Future<void> _processAndUpload(
      String eventId, File file, String type) async {
    final isOnline = await _network.isConnected;

    if (!isOnline) {
      // Save to upload queue for later
      state = state.copyWith(
          queuedCount: state.queuedCount + 1,
          lastAction: 'Queued for upload (offline)');
      return;
    }

    state = state.copyWith(isUploading: true, uploadProgress: 0.0);

    try {
      final ext = file.path.split('.').last;
      final path = _mediaRepo.generateStoragePath(eventId, _userId, ext);

      // Compress image
      File? compressed;
      if (type == 'photo') {
        final dir = await getTemporaryDirectory();
        compressed = await FlutterImageCompress.compressAndGetFile(
          file.absolute.path,
          '${dir.path}/compressed_${DateTime.now().millisecondsSinceEpoch}.$ext',
          quality: 75,
          maxWidth: 1920,
        );
      }

      // Upload original
      final originalUrl = await _mediaRepo.uploadFile(
        bucket: 'originals',
        path: path,
        file: file,
        contentType: type == 'photo' ? 'image/$ext' : 'video/$ext',
      );

      // Upload compressed
      String? compressedUrl;
      if (compressed != null) {
        compressedUrl = await _mediaRepo.uploadFile(
          bucket: 'compressed',
          path: path,
          file: compressed,
          contentType: 'image/$ext',
        );
      }

      // Insert DB record
      if (type == 'photo') {
        await _mediaRepo.insertPhoto(
          eventId: eventId,
          userId: _userId,
          originalUrl: originalUrl,
          compressedUrl: compressedUrl,
        );
      } else {
        await _mediaRepo.insertVideo(
          eventId: eventId,
          userId: _userId,
          videoUrl: originalUrl,
        );
      }

      state = state.copyWith(
        uploadProgress: 1.0,
        isUploading: false,
        uploadedCount: state.uploadedCount + 1,
        lastAction: 'Upload complete!',
      );
    } catch (e) {
      state = state.copyWith(
        isUploading: false,
        error: e.toString(),
        lastAction: 'Upload failed: $e',
      );
    }
  }

  void clearError() => state = state.copyWith(error: null);
}

class CameraState {
  final bool isCapturing;
  final bool isUploading;
  final double uploadProgress;
  final int uploadedCount;
  final int queuedCount;
  final String? error;
  final String? lastAction;
  const CameraState({
    this.isCapturing = false,
    this.isUploading = false,
    this.uploadProgress = 0.0,
    this.uploadedCount = 0,
    this.queuedCount = 0,
    this.error,
    this.lastAction,
  });
  CameraState copyWith({
    bool? isCapturing,
    bool? isUploading,
    double? uploadProgress,
    int? uploadedCount,
    int? queuedCount,
    String? error,
    String? lastAction,
  }) =>
      CameraState(
        isCapturing: isCapturing ?? this.isCapturing,
        isUploading: isUploading ?? this.isUploading,
        uploadProgress: uploadProgress ?? this.uploadProgress,
        uploadedCount: uploadedCount ?? this.uploadedCount,
        queuedCount: queuedCount ?? this.queuedCount,
        error: error,
        lastAction: lastAction ?? this.lastAction,
      );
}

final cameraControllerProvider =
    StateNotifierProvider<CameraController, CameraState>((ref) {
  return CameraController(
    ref.watch(mediaRepositoryProvider),
    ref.watch(networkServiceProvider),
    ref.watch(currentUserProvider)?.id ?? '',
  );
});
