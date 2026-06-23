import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../shared/models/event_model.dart';
import '../../../shared/repositories/auth_repository.dart';
import '../../../shared/repositories/event_repository.dart';

class CreateEventState {
  final bool isLoading;
  final String? error;
  final EventModel? createdEvent;
  const CreateEventState({this.isLoading = false, this.error, this.createdEvent});
  CreateEventState copyWith({bool? isLoading, String? error, EventModel? createdEvent}) =>
      CreateEventState(
        isLoading: isLoading ?? this.isLoading,
        error: error,
        createdEvent: createdEvent ?? this.createdEvent,
      );
}

class CreateEventController extends StateNotifier<CreateEventState> {
  final EventRepository _repo;
  final String _userId;
  CreateEventController(this._repo, this._userId)
      : super(const CreateEventState());

  Future<void> createEvent({
    required String name,
    String? description,
    required DateTime eventDate,
    DateTime? revealAt,
    bool isPublic = false,
    String plan = 'free',
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final limits = _getPlanLimits(plan);
      final event = await _repo.createEvent(
        name: name,
        ownerId: _userId,
        description: description,
        eventDate: eventDate,
        revealAt: revealAt,
        isPublic: isPublic,
        plan: plan,
        maxGuests: limits.$1,
        maxPhotosPerGuest: limits.$2,
      );
      state = state.copyWith(isLoading: false, createdEvent: event);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  (int, int) _getPlanLimits(String plan) {
    switch (plan) {
      case 'standard':
        return (50, 20);
      case 'premium':
        return (150, -1);
      case 'unlimited':
        return (-1, -1);
      default:
        return (10, 10);
    }
  }
}

final createEventControllerProvider =
    StateNotifierProvider<CreateEventController, CreateEventState>((ref) {
  final repo = ref.watch(eventRepositoryProvider);
  final user = ref.watch(currentUserProvider);
  return CreateEventController(repo, user?.id ?? '');
});
