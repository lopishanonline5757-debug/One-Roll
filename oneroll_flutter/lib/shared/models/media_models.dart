import 'package:equatable/equatable.dart';

/// Photo model.
class PhotoModel extends Equatable {
  final String id;
  final String eventId;
  final String userId;
  final String originalUrl;
  final String? compressedUrl;
  final String? thumbnailUrl;
  final String? caption;
  final int width;
  final int height;
  final int likeCount;
  final bool isLiked;
  final DateTime createdAt;

  const PhotoModel({
    required this.id,
    required this.eventId,
    required this.userId,
    required this.originalUrl,
    this.compressedUrl,
    this.thumbnailUrl,
    this.caption,
    this.width = 0,
    this.height = 0,
    this.likeCount = 0,
    this.isLiked = false,
    required this.createdAt,
  });

  factory PhotoModel.fromJson(Map<String, dynamic> json) {
    return PhotoModel(
      id: json['id'] as String,
      eventId: json['event_id'] as String,
      userId: json['user_id'] as String,
      originalUrl: json['original_url'] as String,
      compressedUrl: json['compressed_url'] as String?,
      thumbnailUrl: json['thumbnail_url'] as String?,
      caption: json['caption'] as String?,
      width: json['width'] as int? ?? 0,
      height: json['height'] as int? ?? 0,
      likeCount: json['like_count'] as int? ?? 0,
      isLiked: json['is_liked'] as bool? ?? false,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'event_id': eventId,
        'user_id': userId,
        'original_url': originalUrl,
        'compressed_url': compressedUrl,
        'thumbnail_url': thumbnailUrl,
        'caption': caption,
        'width': width,
        'height': height,
        'like_count': likeCount,
        'created_at': createdAt.toIso8601String(),
      };

  @override
  List<Object?> get props => [id, eventId, userId];
}

/// Video model.
class VideoModel extends Equatable {
  final String id;
  final String eventId;
  final String userId;
  final String videoUrl;
  final String? thumbnailUrl;
  final String? caption;
  final int durationSeconds;
  final DateTime createdAt;

  const VideoModel({
    required this.id,
    required this.eventId,
    required this.userId,
    required this.videoUrl,
    this.thumbnailUrl,
    this.caption,
    this.durationSeconds = 0,
    required this.createdAt,
  });

  factory VideoModel.fromJson(Map<String, dynamic> json) {
    return VideoModel(
      id: json['id'] as String,
      eventId: json['event_id'] as String,
      userId: json['user_id'] as String,
      videoUrl: json['video_url'] as String,
      thumbnailUrl: json['thumbnail_url'] as String?,
      caption: json['caption'] as String?,
      durationSeconds: json['duration_seconds'] as int? ?? 0,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'event_id': eventId,
        'user_id': userId,
        'video_url': videoUrl,
        'thumbnail_url': thumbnailUrl,
        'caption': caption,
        'duration_seconds': durationSeconds,
        'created_at': createdAt.toIso8601String(),
      };

  @override
  List<Object?> get props => [id, eventId, userId];
}

/// Comment model.
class CommentModel extends Equatable {
  final String id;
  final String photoId;
  final String userId;
  final String? userDisplayName;
  final String? userAvatarUrl;
  final String content;
  final DateTime createdAt;

  const CommentModel({
    required this.id,
    required this.photoId,
    required this.userId,
    this.userDisplayName,
    this.userAvatarUrl,
    required this.content,
    required this.createdAt,
  });

  factory CommentModel.fromJson(Map<String, dynamic> json) {
    return CommentModel(
      id: json['id'] as String,
      photoId: json['photo_id'] as String,
      userId: json['user_id'] as String,
      userDisplayName: json['user_display_name'] as String?,
      userAvatarUrl: json['user_avatar_url'] as String?,
      content: json['content'] as String,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'photo_id': photoId,
        'user_id': userId,
        'content': content,
        'created_at': createdAt.toIso8601String(),
      };

  @override
  List<Object?> get props => [id, photoId, userId];
}

/// Member model.
class MemberModel extends Equatable {
  final String id;
  final String eventId;
  final String userId;
  final String role;
  final String? displayName;
  final String? avatarUrl;
  final String? email;
  final DateTime joinedAt;

  const MemberModel({
    required this.id,
    required this.eventId,
    required this.userId,
    required this.role,
    this.displayName,
    this.avatarUrl,
    this.email,
    required this.joinedAt,
  });

  factory MemberModel.fromJson(Map<String, dynamic> json) {
    return MemberModel(
      id: json['id'] as String,
      eventId: json['event_id'] as String,
      userId: json['user_id'] as String,
      role: json['role'] as String,
      displayName: json['display_name'] as String?,
      avatarUrl: json['avatar_url'] as String?,
      email: json['email'] as String?,
      joinedAt: DateTime.parse(json['joined_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'event_id': eventId,
        'user_id': userId,
        'role': role,
        'display_name': displayName,
        'avatar_url': avatarUrl,
        'email': email,
        'joined_at': joinedAt.toIso8601String(),
      };

  @override
  List<Object?> get props => [id, eventId, userId, role];
}

/// Notification model.
class NotificationModel extends Equatable {
  final String id;
  final String userId;
  final String type;
  final String title;
  final String body;
  final String? eventId;
  final bool isRead;
  final DateTime createdAt;

  const NotificationModel({
    required this.id,
    required this.userId,
    required this.type,
    required this.title,
    required this.body,
    this.eventId,
    this.isRead = false,
    required this.createdAt,
  });

  factory NotificationModel.fromJson(Map<String, dynamic> json) {
    return NotificationModel(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      type: json['type'] as String,
      title: json['title'] as String,
      body: json['body'] as String,
      eventId: json['event_id'] as String?,
      isRead: json['is_read'] as bool? ?? false,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  @override
  List<Object?> get props => [id, userId, type];
}

/// Upload queue item (offline-first).
class UploadQueueItem extends Equatable {
  final String id;
  final String eventId;
  final String localFilePath;
  final String mediaType; // 'photo' or 'video'
  final String status; // 'pending', 'uploading', 'completed', 'failed'
  final int retryCount;
  final double progress;
  final DateTime createdAt;

  const UploadQueueItem({
    required this.id,
    required this.eventId,
    required this.localFilePath,
    required this.mediaType,
    this.status = 'pending',
    this.retryCount = 0,
    this.progress = 0.0,
    required this.createdAt,
  });

  factory UploadQueueItem.fromJson(Map<String, dynamic> json) {
    return UploadQueueItem(
      id: json['id'] as String,
      eventId: json['event_id'] as String,
      localFilePath: json['local_file_path'] as String,
      mediaType: json['media_type'] as String,
      status: json['status'] as String? ?? 'pending',
      retryCount: json['retry_count'] as int? ?? 0,
      progress: (json['progress'] as num?)?.toDouble() ?? 0.0,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'event_id': eventId,
        'local_file_path': localFilePath,
        'media_type': mediaType,
        'status': status,
        'retry_count': retryCount,
        'progress': progress,
        'created_at': createdAt.toIso8601String(),
      };

  UploadQueueItem copyWith({
    String? status,
    int? retryCount,
    double? progress,
  }) {
    return UploadQueueItem(
      id: id,
      eventId: eventId,
      localFilePath: localFilePath,
      mediaType: mediaType,
      status: status ?? this.status,
      retryCount: retryCount ?? this.retryCount,
      progress: progress ?? this.progress,
      createdAt: createdAt,
    );
  }

  @override
  List<Object?> get props => [id, status, progress];
}
