import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/camera_controller.dart';

class CameraScreen extends ConsumerWidget {
  final String eventId;
  const CameraScreen({super.key, required this.eventId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final state = ref.watch(cameraControllerProvider);

    ref.listen<CameraState>(cameraControllerProvider, (_, next) {
      if (next.error != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(next.error!), backgroundColor: theme.colorScheme.error),
        );
      }
      if (next.lastAction != null && next.error == null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(next.lastAction!)),
        );
      }
    });

    return Scaffold(
      appBar: AppBar(
        title: const Text('Camera'),
        actions: [
          if (state.queuedCount > 0)
            Padding(
              padding: const EdgeInsets.only(right: 16),
              child: Chip(
                avatar: const Icon(Icons.cloud_queue, size: 18),
                label: Text('${state.queuedCount} queued'),
              ),
            ),
        ],
      ),
      body: Column(
        children: [
          // Upload progress
          if (state.isUploading)
            LinearProgressIndicator(value: state.uploadProgress),
          // Camera preview placeholder
          Expanded(
            child: Container(
              margin: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.black,
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: theme.colorScheme.outline),
              ),
              child: Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.camera_alt,
                        size: 80, color: theme.colorScheme.onSurfaceVariant),
                    const SizedBox(height: 16),
                    Text('Camera Preview',
                        style: theme.textTheme.titleMedium
                            ?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                    const SizedBox(height: 8),
                    Text('Tap a button below to capture',
                        style: theme.textTheme.bodySmall
                            ?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                  ],
                ),
              ),
            ),
          ),
          // Action buttons
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 0, 24, 32),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _CameraButton(
                  icon: Icons.photo_library,
                  label: 'Gallery',
                  onTap: state.isCapturing
                      ? null
                      : () => ref
                          .read(cameraControllerProvider.notifier)
                          .pickFromGallery(eventId),
                ),
                _CameraButton(
                  icon: Icons.camera_alt,
                  label: 'Photo',
                  size: 72,
                  onTap: state.isCapturing
                      ? null
                      : () => ref
                          .read(cameraControllerProvider.notifier)
                          .capturePhoto(eventId),
                ),
                _CameraButton(
                  icon: Icons.videocam,
                  label: 'Video',
                  onTap: state.isCapturing
                      ? null
                      : () => ref
                          .read(cameraControllerProvider.notifier)
                          .recordVideo(eventId),
                ),
              ],
            ),
          ),
          // Stats
          if (state.uploadedCount > 0)
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Text('${state.uploadedCount} uploaded',
                  style: theme.textTheme.bodySmall),
            ),
        ],
      ),
    );
  }
}

class _CameraButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final double size;
  const _CameraButton({
    required this.icon,
    required this.label,
    this.onTap,
    this.size = 56,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(size),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: size,
            height: size,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: theme.colorScheme.primary.withOpacity(onTap == null ? 0.3 : 1),
            ),
            child: Icon(icon, color: theme.colorScheme.onPrimary, size: size * 0.45),
          ),
          const SizedBox(height: 6),
          Text(label, style: theme.textTheme.labelSmall),
        ],
      ),
    );
  }
}
