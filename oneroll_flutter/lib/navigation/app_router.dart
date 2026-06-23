import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../shared/repositories/auth_repository.dart';
import '../core/constants/app_constants.dart';

// Screens
import '../features/landing/presentation/screens/landing_screen.dart';
import '../features/authentication/presentation/screens/login_screen.dart';
import '../features/authentication/presentation/screens/register_screen.dart';
import '../features/authentication/presentation/screens/forgot_password_screen.dart';
import '../features/home/presentation/screens/home_screen.dart';
import '../features/events/presentation/screens/create_event_screen.dart';
import '../features/events/presentation/screens/event_detail_screen.dart';
import '../features/events/presentation/screens/join_event_screen.dart';
import '../features/camera/presentation/screens/camera_screen.dart';
import '../features/gallery/presentation/screens/gallery_screen.dart';
import '../features/members/presentation/screens/members_screen.dart';
import '../features/notifications/presentation/screens/notifications_screen.dart';
import '../features/profile/presentation/screens/profile_screen.dart';
import '../features/settings/presentation/screens/settings_screen.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);

  return GoRouter(
    initialLocation: AppConstants.landingRoute,
    redirect: (context, state) {
      final isLoggedIn = authState.whenOrNull(
            data: (data) => data.session != null,
          ) ??
          false;
      final isAuthRoute = state.matchedLocation.startsWith('/auth');
      final isLanding = state.matchedLocation == AppConstants.landingRoute;

      // If not logged in and trying to access protected route
      if (!isLoggedIn && !isAuthRoute && !isLanding) {
        return AppConstants.loginRoute;
      }
      // If logged in and on auth or landing, go to home
      if (isLoggedIn && (isAuthRoute || isLanding)) {
        return AppConstants.homeRoute;
      }
      return null;
    },
    routes: [
      // Root redirects to landing
      GoRoute(
        path: AppConstants.rootRoute,
        redirect: (ctx, state) => AppConstants.landingRoute,
      ),
      // Landing
      GoRoute(
        path: AppConstants.landingRoute,
        builder: (ctx, state) => const LandingScreen(),
      ),
      // Auth
      GoRoute(
        path: AppConstants.loginRoute,
        builder: (ctx, state) => const LoginScreen(),
      ),
      GoRoute(
        path: AppConstants.registerRoute,
        builder: (ctx, state) => const RegisterScreen(),
      ),
      GoRoute(
        path: AppConstants.forgotPasswordRoute,
        builder: (ctx, state) => const ForgotPasswordScreen(),
      ),
      // Home
      GoRoute(
        path: AppConstants.homeRoute,
        builder: (ctx, state) => const HomeScreen(),
      ),
      // Events
      GoRoute(
        path: AppConstants.createEventRoute,
        builder: (ctx, state) => const CreateEventScreen(),
      ),
      GoRoute(
        path: AppConstants.joinEventRoute,
        builder: (ctx, state) => const JoinEventScreen(),
      ),
      GoRoute(
        path: '/events/:eventId',
        builder: (ctx, state) {
          final eventId = state.pathParameters['eventId']!;
          return EventDetailScreen(eventId: eventId);
        },
      ),
      // Camera
      GoRoute(
        path: AppConstants.cameraRoute,
        builder: (ctx, state) {
          final eventId = state.uri.queryParameters['eventId'] ?? '';
          return CameraScreen(eventId: eventId);
        },
      ),
      // Gallery
      GoRoute(
        path: AppConstants.galleryRoute,
        builder: (ctx, state) {
          final eventId = state.uri.queryParameters['eventId'] ?? '';
          return GalleryScreen(eventId: eventId);
        },
      ),
      // Members
      GoRoute(
        path: AppConstants.membersRoute,
        builder: (ctx, state) {
          final eventId = state.uri.queryParameters['eventId'] ?? '';
          return MembersScreen(eventId: eventId);
        },
      ),
      // Notifications
      GoRoute(
        path: AppConstants.notificationsRoute,
        builder: (ctx, state) => const NotificationsScreen(),
      ),
      // Profile
      GoRoute(
        path: AppConstants.profileRoute,
        builder: (ctx, state) => const ProfileScreen(),
      ),
      // Settings
      GoRoute(
        path: AppConstants.settingsRoute,
        builder: (ctx, state) => const SettingsScreen(),
      ),
    ],
  );
});
