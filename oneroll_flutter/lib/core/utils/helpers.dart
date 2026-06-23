import 'package:flutter/material.dart';

/// Responsive layout helper.
class ResponsiveUtils {
  ResponsiveUtils._();

  static bool isMobile(BuildContext ctx) =>
      MediaQuery.sizeOf(ctx).width < 600;
  static bool isTablet(BuildContext ctx) {
    final w = MediaQuery.sizeOf(ctx).width;
    return w >= 600 && w < 1024;
  }
  static bool isDesktop(BuildContext ctx) =>
      MediaQuery.sizeOf(ctx).width >= 1024;

  static double maxWidth(BuildContext ctx, {double mobile = 480, double tablet = 720, double desktop = 1080}) {
    if (isDesktop(ctx)) return desktop;
    if (isTablet(ctx)) return tablet;
    return mobile;
  }
}

/// Date formatting utilities.
class DateUtils2 {
  DateUtils2._();

  static String relative(DateTime dt) {
    final diff = DateTime.now().difference(dt);
    if (diff.inSeconds < 60) return 'just now';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    if (diff.inHours < 24) return '${diff.inHours}h ago';
    if (diff.inDays < 7) return '${diff.inDays}d ago';
    return '${dt.day}/${dt.month}/${dt.year}';
  }

  static String formatDate(DateTime dt) =>
      '${dt.day}/${dt.month}/${dt.year}';

  static String formatTime(DateTime dt) =>
      '${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';
}

/// File size formatter.
class FormatUtils {
  FormatUtils._();

  static String fileSize(int bytes) {
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1048576) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    if (bytes < 1073741824) {
      return '${(bytes / 1048576).toStringAsFixed(1)} MB';
    }
    return '${(bytes / 1073741824).toStringAsFixed(1)} GB';
  }
}
