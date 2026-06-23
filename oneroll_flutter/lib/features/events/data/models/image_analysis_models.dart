class ImageAnalysisResult {
  final String caption;
  final List<String> tags;
  final String category;
  final double confidenceScore;
  final Map<String, dynamic> metadata;

  const ImageAnalysisResult({
    required this.caption,
    required this.tags,
    required this.category,
    required this.confidenceScore,
    required this.metadata,
  });

  factory ImageAnalysisResult.fromGeminiResponse(Map<String, dynamic> json) {
    final text = _firstGeminiText(json);
    if (text.isEmpty) {
      return const ImageAnalysisResult(
        caption: 'Image uploaded',
        tags: [],
        category: 'other',
        confidenceScore: 0,
        metadata: {},
      );
    }

    return ImageAnalysisResult(
      caption: text.split('\n').firstWhere((line) => line.trim().isNotEmpty, orElse: () => 'Image uploaded').trim(),
      tags: _tagsFromText(text),
      category: _categoryFromText(text),
      confidenceScore: 0.7,
      metadata: json,
    );
  }

  factory ImageAnalysisResult.fromMap(Map<String, dynamic> map) {
    return ImageAnalysisResult(
      caption: map['caption'] as String? ?? 'Image uploaded',
      tags: (map['tags'] as List?)?.cast<String>() ?? const [],
      category: map['category'] as String? ?? 'other',
      confidenceScore: (map['confidenceScore'] as num?)?.toDouble() ?? 0,
      metadata: (map['metadata'] as Map?)?.cast<String, dynamic>() ?? const {},
    );
  }

  Map<String, dynamic> toMap() => {
        'caption': caption,
        'tags': tags,
        'category': category,
        'confidenceScore': confidenceScore,
        'metadata': metadata,
      };
}

class EventSummary {
  final String summaryText;
  final List<String> highlights;
  final List<String> keyMoments;
  final Map<String, int> mediaStats;
  final String generatedAt;

  const EventSummary({
    required this.summaryText,
    required this.highlights,
    required this.keyMoments,
    required this.mediaStats,
    required this.generatedAt,
  });

  factory EventSummary.fromGeminiResponse(Map<String, dynamic> json) {
    final text = _firstGeminiText(json);
    return EventSummary(
      summaryText: text.isEmpty ? 'Event summary generated' : text,
      highlights: _bulletLines(text),
      keyMoments: text
          .split('\n')
          .where((line) => line.toLowerCase().contains('moment'))
          .map((line) => line.trim())
          .where((line) => line.isNotEmpty)
          .toList(),
      mediaStats: _mediaStats(text),
      generatedAt: DateTime.now().toIso8601String(),
    );
  }

  Map<String, dynamic> toMap() => {
        'summaryText': summaryText,
        'highlights': highlights,
        'keyMoments': keyMoments,
        'mediaStats': mediaStats,
        'generatedAt': generatedAt,
      };
}

class SmartSearchResult {
  final String originalQuery;
  final String enhancedQuery;
  final List<String> relatedQueries;
  final List<String> suggestions;

  const SmartSearchResult({
    required this.originalQuery,
    required this.enhancedQuery,
    required this.relatedQueries,
    required this.suggestions,
  });

  factory SmartSearchResult.fromGeminiResponse(Map<String, dynamic> json) {
    final text = _firstGeminiText(json);
    return SmartSearchResult(
      originalQuery: _fieldLine(text, 'Original Query'),
      enhancedQuery: _fieldLine(text, 'Enhanced Query'),
      relatedQueries: _bulletLines(text),
      suggestions: _bulletLines(text),
    );
  }
}

class ContentAnalysis {
  final String safetyRating;
  final String appropriateContent;
  final String inappropriateContent;
  final double safetyScore;
  final Map<String, dynamic> detailedAnalysis;

  const ContentAnalysis({
    required this.safetyRating,
    required this.appropriateContent,
    required this.inappropriateContent,
    required this.safetyScore,
    required this.detailedAnalysis,
  });

  factory ContentAnalysis.fromGeminiResponse(Map<String, dynamic> json) {
    final text = _firstGeminiText(json);
    final lower = text.toLowerCase();
    final safe = lower.contains('safe') || lower.contains('appropriate');
    final unsafe = lower.contains('unsafe') || lower.contains('inappropriate');
    return ContentAnalysis(
      safetyRating: unsafe ? 'unsafe' : (safe ? 'safe' : 'unknown'),
      appropriateContent: safe ? text : '',
      inappropriateContent: unsafe ? text : '',
      safetyScore: unsafe ? 0 : (safe ? 1 : 0.5),
      detailedAnalysis: {'analysisText': text},
    );
  }

  Map<String, dynamic> toMap() => {
        'safetyRating': safetyRating,
        'appropriateContent': appropriateContent,
        'inappropriateContent': inappropriateContent,
        'safetyScore': safetyScore,
        'detailedAnalysis': detailedAnalysis,
      };
}

class MediaWithAnnotations {
  final String id;
  final String storagePath;
  final String? caption;
  final List<String>? tags;
  final String? category;
  final DateTime createdAt;
  final Map<String, dynamic>? aiMetadata;

  const MediaWithAnnotations({
    required this.id,
    required this.storagePath,
    this.caption,
    this.tags,
    this.category,
    required this.createdAt,
    this.aiMetadata,
  });

  factory MediaWithAnnotations.fromMap(Map<String, dynamic> map) {
    return MediaWithAnnotations(
      id: map['id'] as String,
      storagePath: map['storagePath'] as String,
      caption: map['caption'] as String?,
      tags: (map['tags'] as List?)?.cast<String>(),
      category: map['category'] as String?,
      createdAt: DateTime.parse(map['createdAt'] as String),
      aiMetadata: (map['aiMetadata'] as Map?)?.cast<String, dynamic>(),
    );
  }

  Map<String, dynamic> toMap() => {
        'id': id,
        'storagePath': storagePath,
        'caption': caption,
        'tags': tags,
        'category': category,
        'createdAt': createdAt.toIso8601String(),
        'aiMetadata': aiMetadata,
      };
}

String _firstGeminiText(Map<String, dynamic> json) {
  final candidates = json['candidates'];
  if (candidates is! List || candidates.isEmpty) return '';
  final content = candidates.first['content'];
  if (content is! Map<String, dynamic>) return '';
  final parts = content['parts'];
  if (parts is! List || parts.isEmpty) return '';
  final text = parts.first['text'];
  return text is String ? text : '';
}

List<String> _tagsFromText(String text) {
  return text
      .split(RegExp(r'[,\n]'))
      .map((tag) => tag.trim().replaceFirst(RegExp(r'^[-*]\s*'), ''))
      .where((tag) => tag.isNotEmpty)
      .take(12)
      .toList();
}

String _categoryFromText(String text) {
  final lower = text.toLowerCase();
  if (lower.contains('wedding') || lower.contains('marriage')) return 'wedding';
  if (lower.contains('beach') || lower.contains('ocean')) return 'beach';
  if (lower.contains('night') || lower.contains('party')) return 'night';
  if (lower.contains('indoor') || lower.contains('home')) return 'indoor';
  return 'other';
}

List<String> _bulletLines(String text) {
  return text
      .split('\n')
      .where((line) => line.trim().startsWith('-') || line.trim().startsWith('*'))
      .map((line) => line.trim().replaceFirst(RegExp(r'^[-*]\s*'), ''))
      .where((line) => line.isNotEmpty)
      .toList();
}

Map<String, int> _mediaStats(String text) {
  final stats = <String, int>{};
  final photoMatch = RegExp(r'(\d+)\s*photos?', caseSensitive: false).firstMatch(text);
  final videoMatch = RegExp(r'(\d+)\s*videos?', caseSensitive: false).firstMatch(text);
  if (photoMatch != null) stats['photos'] = int.parse(photoMatch.group(1)!);
  if (videoMatch != null) stats['videos'] = int.parse(videoMatch.group(1)!);
  return stats;
}

String _fieldLine(String text, String field) {
  final prefix = '$field:';
  return text
      .split('\n')
      .firstWhere((line) => line.trim().toLowerCase().startsWith(prefix.toLowerCase()), orElse: () => '')
      .replaceFirst(RegExp('^$field:', caseSensitive: false), '')
      .trim();
}
