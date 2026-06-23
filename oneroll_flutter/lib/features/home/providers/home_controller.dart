import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../shared/models/event_model.dart';
import '../../../shared/repositories/auth_repository.dart';
import '../../../shared/repositories/event_repository.dart';

/// Home screen state.
class HomeState {
  final List<EventModel> events;
  final bool isLoading;
  final String? error;
  final String searchQuery;
  const HomeState({
    this.events = const [],
    this.isLoading = false,
    this.error,
    this.searchQuery = '',
  });
  HomeState copyWith({
    List<EventModel>? events,
    bool? isLoading,
    String? error,
    String? searchQuery,
  }) =>
      HomeState(
        events: events ?? this.events,
        isLoading: isLoading ?? this.isLoading,
        error: error,
        searchQuery: searchQuery ?? this.searchQuery,
      );
}

class HomeController extends StateNotifier<HomeState> {
  final EventRepository _eventRepo;
  final String _userId;
  HomeController(this._eventRepo, this._userId) : super(const HomeState()) {
    loadEvents();
  }

  Future<void> loadEvents() async {
    state = state.copyWith(isLoading: true);
    try {
      final events = await _eventRepo.getUserEvents(_userId);
      state = state.copyWith(events: events, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<void> searchEvents(String query) async {
    state = state.copyWith(searchQuery: query, isLoading: true);
    try {
      final events = await _eventRepo.searchEvents(query);
      state = state.copyWith(events: events, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  void clearSearch() {
    state = state.copyWith(searchQuery: '');
    loadEvents();
  }
}

final homeControllerProvider =
    StateNotifierProvider<HomeController, HomeState>((ref) {
  final repo = ref.watch(eventRepositoryProvider);
  final user = ref.watch(currentUserProvider);
  return HomeController(repo, user?.id ?? '');
});
