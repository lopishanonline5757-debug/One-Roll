class AppConfig {
  // Supabase configuration
  static const String supabaseUrl = String.fromEnvironment('SUPABASE_URL');
  static const String supabaseAnonKey = String.fromEnvironment('SUPABASE_ANON_KEY');
  
  // Gemini AI configuration
  static const String geminiApiKey = String.fromEnvironment('GEMINI_API_KEY');
  
  // App configuration
  static const String appName = 'OneRoll';
  static const String uploadQueueBox = 'upload_queue_box';
  
  // Environment variable keys
  static const String envSupabaseUrl = 'SUPABASE_URL';
  static const String envSupabaseAnonKey = 'SUPABASE_ANON_KEY';
  static const String envGeminiApiKey = 'GEMINI_API_KEY';
  
  // AI configuration
  static const int geminiMaxTokens = 1024;
  static const double geminiTemperature = 0.7;
  static const String geminiModel = 'gemini-1.5-flash-latest';
  
  // Processing configuration
  static const int maxConcurrentUploads = 3;
  static const Duration uploadTimeout = Duration(minutes: 5);
  static const Duration aiProcessingTimeout = Duration(seconds: 30);
  
  // Cache configuration
  static const Duration aiResponseCacheDuration = Duration(hours: 24);
  static const int maxCachedResponses = 100;
}
