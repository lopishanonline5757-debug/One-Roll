import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/user_model.dart';

/// Authentication repository wrapping Supabase Auth.
class AuthRepository {
  final SupabaseClient _client;
  AuthRepository(this._client);

  SupabaseClient get client => _client;

  /// Current user session.
  Session? get currentSession => _client.auth.currentSession;

  /// Current user model.
  UserModel? get currentUser {
    final user = _client.auth.currentUser;
    if (user == null) return null;
    return UserModel(
      id: user.id,
      email: user.email ?? '',
      displayName: user.userMetadata?['display_name'] as String?,
      avatarUrl: user.userMetadata?['avatar_url'] as String?,
      createdAt: DateTime.parse(user.createdAt),
    );
  }

  /// Auth state changes stream.
  Stream<AuthState> get authStateChanges => _client.auth.onAuthStateChange;

  /// Sign up with email and password.
  Future<UserModel> signUpWithEmail({
    required String email,
    required String password,
    String? displayName,
  }) async {
    final response = await _client.auth.signUp(
      email: email,
      password: password,
      data: {
        'display_name': displayName,
      },
    );
    if (response.user == null) {
      throw AuthException('Sign up failed');
    }
    return UserModel(
      id: response.user!.id,
      email: email,
      displayName: displayName,
      createdAt: DateTime.now(),
    );
  }

  /// Sign in with email and password.
  Future<UserModel> signInWithEmail({
    required String email,
    required String password,
  }) async {
    final response = await _client.auth.signInWithPassword(
      email: email,
      password: password,
    );
    if (response.user == null) {
      throw AuthException('Sign in failed');
    }
    return UserModel(
      id: response.user!.id,
      email: response.user!.email ?? email,
      displayName: response.user!.userMetadata?['display_name'] as String?,
      avatarUrl: response.user!.userMetadata?['avatar_url'] as String?,
      createdAt: DateTime.parse(response.user!.createdAt),
    );
  }

  /// Sign in with Google OAuth.
  Future<void> signInWithGoogle() async {
    await _client.auth.signInWithOAuth(OAuthProvider.google);
  }

  /// Sign in with Apple.
  Future<void> signInWithApple() async {
    await _client.auth.signInWithOAuth(OAuthProvider.apple);
  }

  /// Continue as guest (anonymous).
  Future<UserModel> signInAnonymously() async {
    final response = await _client.auth.signInAnonymously();
    if (response.user == null) {
      throw AuthException('Anonymous sign in failed');
    }
    return UserModel(
      id: response.user!.id,
      email: '',
      displayName: 'Guest',
      createdAt: DateTime.now(),
    );
  }

  /// Send password reset email.
  Future<void> resetPassword(String email) async {
    await _client.auth.resetPasswordForEmail(email);
  }

  /// Sign out.
  Future<void> signOut() async {
    await _client.auth.signOut();
  }

  /// Update profile.
  Future<void> updateProfile({
    String? displayName,
    String? avatarUrl,
  }) async {
    await _client.auth.updateUser(UserAttributes(
      data: {
        'display_name': displayName,
        'avatar_url': avatarUrl,
      },
    ));
  }
}

final supabaseClientProvider = Provider<SupabaseClient>((ref) {
  return Supabase.instance.client;
});

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository(ref.watch(supabaseClientProvider));
});

final authStateProvider = StreamProvider<AuthState>((ref) {
  return ref.watch(authRepositoryProvider).authStateChanges;
});

final currentUserProvider = Provider<UserModel?>((ref) {
  final authState = ref.watch(authStateProvider);
  return authState.whenOrNull(
        data: (_) => ref.read(authRepositoryProvider).currentUser,
      ) ??
      ref.read(authRepositoryProvider).currentUser;
});
