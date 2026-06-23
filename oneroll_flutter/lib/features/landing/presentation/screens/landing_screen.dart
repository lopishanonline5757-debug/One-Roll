import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../core/theme/app_theme.dart';

/// Landing / marketing page.
class LandingScreen extends StatelessWidget {
  const LandingScreen({super.key});

@override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      body: SingleChildScrollView(
        child: Column(
          children: [
            // Hero Section
            _HeroSection(theme: theme),
            // Features
            _FeaturesSection(theme: theme),
            // Pricing
            _PricingSection(theme: theme),
            // FAQ
            _FaqSection(theme: theme),
            // Download CTA
            _DownloadSection(theme: theme),
            // Footer
            Container(
              padding: const EdgeInsets.all(24),
              color: theme.colorScheme.surfaceContainerHighest,
              child: Center(
                child: Text('${AppConstants.appName} – Premium black‑and‑white disposable camera event app.',
                    style: theme.textTheme.bodySmall),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _PhoneMockup extends StatelessWidget {
  final ThemeData theme;
  const _PhoneMockup({required this.theme});

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 8,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      child: Container(
        width: 320,
        height: 640,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(24),
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [Colors.white, Colors.grey.shade50],
          ),
        ),
        child: Column(
          children: [
            // Phone screen header
            Container(
              height: 60,
              decoration: BoxDecoration(
                borderRadius: const BorderRadius.vertical(top: 24),
                gradient: LinearGradient(
                  colors: [theme.colorScheme.primary, theme.colorScheme.secondary],
                ),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Padding(
                    padding: EdgeInsets.all(12),
                    child: Text('12:00', style: TextStyle(color: Colors.white)),
                  ),
                  Padding(
                    padding: const EdgeInsets.all(12),
                    child: Row(
                      children: [
                        Icon(Icons.signal_wifi_4_bar, color: Colors.white, size: 16),
                        const SizedBox(width: 4),
                        Icon(Icons.battery_full, color: Colors.white, size: 16),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            // Phone content
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Event preview
                    Container(
                      height: 80,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(12),
                        gradient: LinearGradient(
                          colors: [theme.colorScheme.primary.withOpacity(0.7), theme.colorScheme.secondary.withOpacity(0.5)],
                        ),
                      ),
                      child: Center(
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.photo_library, color: Colors.white, size: 20),
                            const SizedBox(width: 8),
                            const Text('Sarah & Tom Wedding',
                                style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 14)),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Text('Wedding Album', style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold)),
                    const SizedBox(height: 8),
                    Text('+15 photos', style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.primary)),
                    const SizedBox(height: 16),
                    // Photo grid
                    Expanded(
                      child: GridView.count(
                        crossAxisCount: 3,
                        mainAxisSpacing: 8,
                        crossAxisSpacing: 8,
                        children: [
                          const _PhonePhotoPlaceholder(color: Color(0xFF5C6BC0), icon: Icons.landscape),
                          const _PhonePhotoPlaceholder(color: Color(0xFF66BB6A), icon: Icons.forest),
                          const _PhonePhotoPlaceholder(color: Color(0xFFFF7043), icon: Icons.wb_sunny),
                          const _PhonePhotoPlaceholder(color: Color(0xFF42A5F5), icon: Icons.water_drop),
                          const _PhonePhotoPlaceholder(color: Color(0xFFAB47BC), icon: Icons.nightlight),
                          const _PhonePhotoPlaceholder(color: Color(0xFFEF5350), icon: Icons.favorite),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                    // Upload button
                    Container(
                      width: double.infinity,
                      height: 40,
                      decoration: BoxDecoration(
                        color: theme.colorScheme.primary,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Center(
                        child: Text('Upload Photos', style: const TextStyle(color: Colors.white)),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _PhonePhotoPlaceholder extends StatelessWidget {
  final Color color;
  final IconData icon;
  const _PhonePhotoPlaceholder({
    this.color = const Color(0xFFE0E0E0),
    this.icon = Icons.photo,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(8),
        gradient: LinearGradient(
          colors: [color, color.withOpacity(0.6)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Center(
        child: Icon(icon, color: Colors.white.withOpacity(0.5), size: 20),
      ),
    );
  }
}

class _HeroSection extends StatelessWidget {
  final ThemeData theme;
  const _HeroSection({required this.theme});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(24, 120, 24, 64),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            theme.colorScheme.primary.withOpacity(0.1),
            theme.colorScheme.surface,
          ],
        ),
      ),
      child: Column(
        children: [
          Icon(Icons.camera_alt, size: 80, color: theme.colorScheme.primary),
          const SizedBox(height: 24),
          Text(AppConstants.appName,
              style: theme.textTheme.displaySmall
                  ?.copyWith(fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          Text(AppConstants.tagline,
              style: theme.textTheme.headlineSmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant),
              textAlign: TextAlign.center),
          const SizedBox(height: 32),
          _PhoneMockup(theme: theme),
          const SizedBox(height: 32),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              ElevatedButton(
                onPressed: () => context.push(AppConstants.registerRoute),
                child: const Text('Get Started Free'),
              ),
              const SizedBox(width: 12),
              OutlinedButton(
                onPressed: () => context.push(AppConstants.loginRoute),
                child: const Text('Sign In'),
              ),
            ],
          ),
        ],
      ),
    );
  }
  }
  
class _FeaturesSection extends StatelessWidget {
  final ThemeData theme;
  const _FeaturesSection({required this.theme});

  @override
  Widget build(BuildContext context) {
    final features = [
      ('Create', Icons.add_circle, 'Set event name, date, reveal time, and photo limits.'),
      ('Invite', Icons.qr_code, 'Share QR codes or links for private guest access.'),
      ('Capture', Icons.camera_alt, 'Premium camera with compression and offline queue.'),
      ('Reveal', Icons.visibility, 'Photos stay hidden until reveal time.'),
      ('Share', Icons.photo_library, 'Shared album with likes, comments, and downloads.'),
      ('Realtime', Icons.sync, 'Live photo feed with Supabase realtime channels.'),
    ];
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        children: [
          Text('How it works', style: theme.textTheme.headlineMedium),
          const SizedBox(height: 32),
          Wrap(
            spacing: 16,
            runSpacing: 16,
            children: features.map((f) => SizedBox(
              width: 280,
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Icon(f.$2, size: 36, color: theme.colorScheme.primary),
                      const SizedBox(height: 12),
                      Text(f.$1,
                          style: theme.textTheme.titleMedium
                              ?.copyWith(fontWeight: FontWeight.bold)),
                      const SizedBox(height: 8),
                      Text(f.$3, style: theme.textTheme.bodyMedium),
                    ],
                  ),
                ),
              ),
            )).toList(),
          ),
        ],
      ),
    );
  }
}

class _PricingSection extends StatelessWidget {
  final ThemeData theme;
  const _PricingSection({required this.theme});

  @override
  Widget build(BuildContext context) {
    final plans = [
      ('Free', '\$0', ['10 guests', '10 photos each', 'Standard reveal']),
      ('Standard', '\$5/month', ['50 guests', '20 photos each', 'Downloads']),
      ('Premium', '\$25/month', ['150 guests', 'Unlimited photos', 'Host moderation']),
      ('Unlimited', '\$50/month', ['Unlimited guests', 'Unlimited photos', 'Premium album']),
    ];
    return Container(
      padding: const EdgeInsets.all(24),
      color: theme.colorScheme.surfaceContainerHighest.withOpacity(0.3),
      child: Column(
        children: [
          Text('Simple Plans', style: theme.textTheme.headlineMedium),
          const SizedBox(height: 8),
          Text('Guests join free. Hosts upgrade for higher limits.',
              style: theme.textTheme.bodyMedium
                  ?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          const SizedBox(height: 24),
          Wrap(
            spacing: 16,
            runSpacing: 16,
            alignment: WrapAlignment.center,
            children: plans.map((p) => SizedBox(
              width: 220,
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    children: [
                      Text(p.$1,
                          style: theme.textTheme.titleLarge
                              ?.copyWith(fontWeight: FontWeight.bold)),
                      const SizedBox(height: 8),
                      Text(p.$2,
                          style: theme.textTheme.headlineSmall
                              ?.copyWith(color: theme.colorScheme.primary)),
                      const SizedBox(height: 16),
                      ...p.$3.map((f) => Padding(
                            padding: const EdgeInsets.symmetric(vertical: 4),
                            child: Row(children: [
                              Icon(Icons.check, size: 16,
                                  color: theme.colorScheme.primary),
                              const SizedBox(width: 8),
                              Text(f),
                            ]),
                          )),
                    ],
                  ),
                ),
              ),
            )).toList(),
          ),
        ],
      ),
    );
  }
  }
  
class _FaqSection extends StatelessWidget {
  final ThemeData theme;
  const _FaqSection({required this.theme});

  @override
  Widget build(BuildContext context) {
    final faqs = [
      ('What is OneRoll?', 'A private disposable camera for events. Create an event, invite guests, and reveal photos together.'),
      ('Is it free?', 'Yes! Guests join free. Hosts can use the free plan or upgrade for more guests and features.'),
      ('How does reveal work?', 'Photos are hidden until the host-set reveal time, then everyone sees the shared album.'),
      ('Can I download photos?', 'Yes, on Standard plan and above, all members can download photos.'),
    ];
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        children: [
          Text('FAQ', style: theme.textTheme.headlineMedium),
          const SizedBox(height: 24),
          ...faqs.map((f) => ExpansionTile(
                title: Text(f.$1, style: const TextStyle(fontWeight: FontWeight.w600)),
                children: [Padding(padding: const EdgeInsets.all(16), child: Text(f.$2))],
              )),
        ],
      ),
    );
  }
}

class _DownloadSection extends StatelessWidget {
  final ThemeData theme;
  const _DownloadSection({required this.theme});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(48),
      child: Column(
        children: [
          Text('Ready to capture?', style: theme.textTheme.headlineMedium),
          const SizedBox(height: 16),
          Text('Download OneRoll and create your first event.',
              style: theme.textTheme.bodyLarge
                  ?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          const SizedBox(height: 24),
          ElevatedButton.icon(
            onPressed: () => context.push(AppConstants.registerRoute),
            icon: const Icon(Icons.download),
            label: const Text('Get Started Free'),
          ),
        ],
      ),
    );
  }
}
