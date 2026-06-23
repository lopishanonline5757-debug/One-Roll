/// Application-wide string constants.
class AppConstants {
  AppConstants._();

  static const String appName = 'OneRoll';
  static const String tagline = 'Everyone captures. One shared memory.';

  // Shared Preferences keys
  static const String keyThemeMode = 'theme_mode';
  static const String keyLocale = 'locale';
  static const String keyNotificationsEnabled = 'notifications_enabled';
  static const String keyOnboardingComplete = 'onboarding_complete';

  // Hive box names
  static const String uploadQueueBox = 'upload_queue';
  static const String cacheBox = 'cache';

  // Routes
  static const String rootRoute = '/';
  static const String authRoute = '/auth';
  static const String loginRoute = '/auth/login';
  static const String registerRoute = '/auth/register';
  static const String forgotPasswordRoute = '/auth/forgot-password';
  static const String homeRoute = '/home';
  static const String eventsRoute = '/events';
  static const String createEventRoute = '/events/create';
  static const String eventDetailRoute = '/events/:eventId';
  static const String joinEventRoute = '/events/join';
  static const String cameraRoute = '/camera';
  static const String galleryRoute = '/gallery';
  static const String photoViewerRoute = '/gallery/viewer';
  static const String membersRoute = '/members';
  static const String notificationsRoute = '/notifications';
  static const String profileRoute = '/profile';
  static const String settingsRoute = '/settings';
  static const String landingRoute = '/landing';

  // Supabase tables
  static const String tableUsers = 'users';
  static const String tableEvents = 'events';
  static const String tableMembers = 'members';
  static const String tableAlbums = 'albums';
  static const String tablePhotos = 'photos';
  static const String tableVideos = 'videos';
  static const String tableComments = 'comments';
  static const String tableLikes = 'likes';
  static const String tableNotifications = 'notifications';

  // Roles
  static const String roleOwner = 'owner';
  static const String roleAdmin = 'admin';
  static const String roleMember = 'member';
}
