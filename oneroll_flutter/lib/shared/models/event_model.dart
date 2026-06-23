import 'package:equatable/equatable.dart';

/// Event model.
class EventModel extends Equatable {
  final String id;
  final String name;
  final String? description;
  final String ownerId;
  final DateTime eventDate;
  final DateTime? revealAt;
  final bool isPublic;
  final String plan;
  final int maxGuests;
  final int maxPhotosPerGuest;
  final String? coverImageUrl;
  final String? inviteCode;
  final int photoCount;
  final int memberCount;
  final DateTime createdAt;
  final DateTime? updatedAt;

  const EventModel({
    required this.id,
    required this.name,
    this.description,
    required this.ownerId,
    required this.eventDate,
    this.revealAt,
    this.isPublic = false,
    this.plan = 'free',
    this.maxGuests = 10,
    this.maxPhotosPerGuest = 10,
    this.coverImageUrl,
    this.inviteCode,
    this.photoCount = 0,
    this.memberCount = 1,
    required this.createdAt,
    this.updatedAt,
  });

  factory EventModel.fromJson(Map<String, dynamic> json) {
    return EventModel(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      ownerId: json['owner_id'] as String,
      eventDate: DateTime.parse(json['event_date'] as String),
      revealAt: json['reveal_at'] != null
          ? DateTime.parse(json['reveal_at'] as String)
          : null,
      isPublic: json['is_public'] as bool? ?? false,
      plan: json['plan'] as String? ?? 'free',
      maxGuests: json['max_guests'] as int? ?? 10,
      maxPhotosPerGuest: json['max_photos_per_guest'] as int? ?? 10,
      coverImageUrl: json['cover_image_url'] as String?,
      inviteCode: json['invite_code'] as String?,
      photoCount: json['photo_count'] as int? ?? 0,
      memberCount: json['member_count'] as int? ?? 1,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'description': description,
        'owner_id': ownerId,
        'event_date': eventDate.toIso8601String(),
        'reveal_at': revealAt?.toIso8601String(),
        'is_public': isPublic,
        'plan': plan,
        'max_guests': maxGuests,
        'max_photos_per_guest': maxPhotosPerGuest,
        'cover_image_url': coverImageUrl,
        'invite_code': inviteCode,
        'photo_count': photoCount,
        'member_count': memberCount,
        'created_at': createdAt.toIso8601String(),
      };

  EventModel copyWith({
    String? name,
    String? description,
    DateTime? eventDate,
    DateTime? revealAt,
    bool? isPublic,
    String? plan,
    String? coverImageUrl,
    String? inviteCode,
  }) {
    return EventModel(
      id: id,
      name: name ?? this.name,
      description: description ?? this.description,
      ownerId: ownerId,
      eventDate: eventDate ?? this.eventDate,
      revealAt: revealAt ?? this.revealAt,
      isPublic: isPublic ?? this.isPublic,
      plan: plan ?? this.plan,
      maxGuests: maxGuests,
      maxPhotosPerGuest: maxPhotosPerGuest,
      coverImageUrl: coverImageUrl ?? this.coverImageUrl,
      inviteCode: inviteCode ?? this.inviteCode,
      photoCount: photoCount,
      memberCount: memberCount,
      createdAt: createdAt,
      updatedAt: DateTime.now(),
    );
  }

  @override
  List<Object?> get props => [id, name, ownerId, eventDate, plan];
}
