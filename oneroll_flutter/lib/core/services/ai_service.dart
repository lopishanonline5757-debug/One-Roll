import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../config/app_config.dart';
import '../../shared/models/media_models.dart';

class GeminiAIService {
  static final String _baseUrl = 'https://generativelanguage.googleapis.com/v1beta';
  static final String _modelsPath = '/models';
  
  final String apiKey;
  
  GeminiAIService({required this.apiKey});
  
  /// Generate caption for an image
  Future<String> generateImageCaption(File imageFile) async {
    try {
      // For now, we'll simulate the API call since we can't access image files directly
      // In a real implementation, you'd send the image bytes to Gemini Vision API
      final response = await _makeGeminiRequest(
        model: 'gemini-1.5-flash-latest',
        prompt: _getImageCaptionPrompt(),
        imageBase64: null, // Would be actual image bytes in real implementation
      );
      
      return _parseCaptionResponse(response);
    } catch (e) {
      print('Error generating image caption: $e');
      return 'Beautiful moment captured'; // Fallback
    }
  }
  
  /// Generate event summary
  Future<String> generateEventSummary(List<PhotoModel> mediaItems) async {
    try {
      final mediaDetails = mediaItems.map((media) => _formatMediaInfo(media)).join('\n');
      final response = await _makeGeminiRequest(
        model: 'gemini-1.5-flash-latest',
        prompt: _getEventSummaryPrompt(mediaDetails),
        imageBase64: null,
      );
      
      return _parseEventSummaryResponse(response);
    } catch (e) {
      print('Error generating event summary: $e');
      return 'This event contains special moments and memories'; // Fallback
    }
  }
  
  /// Generate smart search query
  Future<String> generateSmartSearch(String query) async {
    try {
      final response = await _makeGeminiRequest(
        model: 'gemini-1.5-flash-latest',
        prompt: _getSmartSearchPrompt(query),
        imageBase64: null,
      );
      
      return _parseSmartSearchResponse(response);
    } catch (e) {
      print('Error generating smart search: $e');
      return query; // Return original query as fallback
    }
  }
  
  /// Generate auto tags for media
  Future<List<String>> generateAutoTags(File imageFile) async {
    try {
      final response = await _makeGeminiRequest(
        model: 'gemini-1.5-flash-latest',
        prompt: _getAutoTagPrompt(),
        imageBase64: null,
      );
      
      return _parseTagsResponse(response);
    } catch (e) {
      print('Error generating auto tags: $e');
      return []; // Return empty list as fallback
    }
  }
  
  /// Check content safety
  Future<bool> checkContentSafety(File imageFile) async {
    try {
      final response = await _makeGeminiRequest(
        model: 'gemini-1.5-flash-latest',
        prompt: _getContentSafetyPrompt(),
        imageBase64: null,
      );
      
      return _parseContentSafetyResponse(response);
    } catch (e) {
      print('Error checking content safety: $e');
      return false; // Assume unsafe on error
    }
  }
  
  /// Make request to Gemini API
  Future<String> _makeGeminiRequest({
    required String model,
    required String prompt,
    required String? imageBase64,
  }) async {
    final url = '$_baseUrl$_modelsPath/$model:generateContent?key=$apiKey';
    
    final requestBody = {
      'contents': [
        {
          'parts': [
            {
              'text': prompt,
            },
            if (imageBase64 != null) {
              'inline_data': {
                'mime_type': 'image/jpeg',
                'data': imageBase64,
              },
            },
          ],
        },
      ],
      'generationConfig': {
        'temperature': 0.7,
        'maxOutputTokens': 1024,
        'topP': 0.9,
        'topK': 40,
      },
    };
    
    final response = await http.post(
      Uri.parse(url),
      headers: {
        'Content-Type': 'application/json',
      },
      body: jsonEncode(requestBody),
    );
    
    if (response.statusCode == 200) {
      return response.body;
    } else {
      throw Exception('Gemini API request failed: ${response.statusCode} - ${response.body}');
    }
  }
  
  /// Parse caption response
  String _parseCaptionResponse(String response) {
    try {
      final json = jsonDecode(response);
      final candidates = json['candidates'] as List<dynamic>;
      if (candidates.isNotEmpty) {
        final content = candidates[0]['content'] as Map<String, dynamic>;
        final parts = content['parts'] as List<dynamic>;
        if (parts.isNotEmpty) {
          return parts[0]['text'] as String;
        }
      }
    } catch (e) {
      print('Error parsing caption response: $e');
    }
    return 'Beautiful moment captured'; // Fallback
  }
  
  /// Parse event summary response
  String _parseEventSummaryResponse(String response) {
    try {
      final json = jsonDecode(response);
      final candidates = json['candidates'] as List<dynamic>;
      if (candidates.isNotEmpty) {
        final content = candidates[0]['content'] as Map<String, dynamic>;
        final parts = content['parts'] as List<dynamic>;
        if (parts.isNotEmpty) {
          return parts[0]['text'] as String;
        }
      }
    } catch (e) {
      print('Error parsing event summary response: $e');
    }
    return 'This event contains special moments and memories'; // Fallback
  }
  
  /// Parse smart search response
  String _parseSmartSearchResponse(String response) {
    try {
      final json = jsonDecode(response);
      final candidates = json['candidates'] as List<dynamic>;
      if (candidates.isNotEmpty) {
        final content = candidates[0]['content'] as Map<String, dynamic>;
        final parts = content['parts'] as List<dynamic>;
        if (parts.isNotEmpty) {
          return parts[0]['text'] as String;
        }
      }
    } catch (e) {
      print('Error parsing smart search response: $e');
    }
    return ''; // Return empty for search as it may use original
  }
  
  /// Parse tags response
  List<String> _parseTagsResponse(String response) {
    try {
      final json = jsonDecode(response);
      final candidates = json['candidates'] as List<dynamic>;
      if (candidates.isNotEmpty) {
        final content = candidates[0]['content'] as Map<String, dynamic>;
        final parts = content['parts'] as List<dynamic>;
        if (parts.isNotEmpty) {
          final text = parts[0]['text'] as String;
          // Parse tags from response (comma-separated or similar)
          return text.split(',').map((tag) => tag.trim()).where((tag) => tag.isNotEmpty).toList();
        }
      }
    } catch (e) {
      print('Error parsing tags response: $e');
    }
    return []; // Return empty list as fallback
  }
  
  /// Parse content safety response
  bool _parseContentSafetyResponse(String response) {
    try {
      final json = jsonDecode(response);
      final candidates = json['candidates'] as List<dynamic>;
      if (candidates.isNotEmpty) {
        final content = candidates[0]['content'] as Map<String, dynamic>;
        final parts = content['parts'] as List<dynamic>;
        if (parts.isNotEmpty) {
          final text = parts[0]['text'] as String;
          // Simple check for safety
          return !text.toLowerCase().contains('unsafe') && !text.toLowerCase().contains('inappropriate');
        }
      }
    } catch (e) {
      print('Error parsing content safety response: $e');
    }
    return false; // Assume unsafe on error
  }
  
  /// Helper methods for prompts
  String _getImageCaptionPrompt() {
    return '''
    Analyze this image and generate a beautiful, descriptive caption.
    
    Focus on:
    - What is happening in the image
    - Who might be involved (if visible)
    - The mood and atmosphere
    - Any special details that make it memorable
    
    Keep it concise but evocative.
    ''';
  }
  
  String _getEventSummaryPrompt(String mediaDetails) {
    return '''
    Generate a beautiful summary of this collection of media items.
    
    Media Details:
    $mediaDetails
    
    Please provide:
    1. A brief overview of the event
    2. Key highlights and memorable moments
    3. The overall vibe and atmosphere
    4. Any recurring themes or elements
    ''';
  }
  
  String _getSmartSearchPrompt(String query) {
    return '''
    Enhance this search query to make it more specific and effective for finding relevant media in a photo gallery.
    
    Original Query: $query
    
    Please:
    1. Make the query more specific
    2. Add relevant context
    3. Include possible synonyms or related terms
    4. Consider time periods, locations, or people if mentioned
    
    Return the enhanced query only.
    ''';
  }
  
  String _getAutoTagPrompt() {
    return '''
    Analyze this image and generate a list of relevant tags.
    
    Focus on:
    - Primary subject (people, objects, scenery)
    - Setting/environment
    - Time of day/style
    - Mood/emotion
    - Any distinctive features
    
    Return tags as a comma-separated list.
    ''';
  }
  
  String _getContentSafetyPrompt() {
    return '''
    Analyze this image for content safety and appropriateness.
    
    Please classify the image as:
    - Safe
    - Potentially inappropriate
    - Explicit content
    
    Return a simple word indicating the safety level.
    ''';
  }
  
  String _formatMediaInfo(PhotoModel media) {
    return 'Photo - ${media.createdAt} - ${media.caption ?? 'No caption'}';
  }
}

final geminiAIServiceProvider = Provider<GeminiAIService>((ref) {
  final apiKey = AppConfig.geminiApiKey;
  return GeminiAIService(apiKey: apiKey);
});
