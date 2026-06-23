import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../core/utils/helpers.dart';
import '../../../../core/widgets/common_widgets.dart';
import '../../../../shared/models/event_model.dart';
import '../../../authentication/presentation/screens/login_screen.dart';
import '../../providers/home_controller.dart';
import '../../../../shared/repositories/auth_repository.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final state = ref.watch(homeControllerProvider);
    final currentUser = ref.watch(currentUserProvider);

    return Scaffold(
      appBar: AppBar(
        title: Text(AppConstants.appName,
            style: theme.textTheme.titleLarge
                ?.copyWith(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () => context.push(AppConstants.notificationsRoute),
          ),
          IconButton(
            icon: CircleAvatar(
              radius: 16,
              backgroundImage: currentUser?.avatarUrl != null
                  ? CachedNetworkImageProvider(currentUser!.avatarUrl!)
                  : null,
              child: currentUser?.avatarUrl == null
                  ? const Icon(Icons.person, size: 18)
                  : null,
            ),
            onPressed: () => context.push(AppConstants.profileRoute),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          ref.read(homeControllerProvider.notifier).loadEvents();
        },
        child: state.isLoading && state.events.isEmpty
            ? const Center(child: CircularProgressIndicator())
            : state.events.isEmpty
                ? EmptyStateWidget(
                    icon: Icons.photo_camera_outlined,
                    title: 'No events yet',
                    subtitle: 'Create your first event to start capturing memories.',
                    actionLabel: 'Create Event',
                    onAction: () =>
                        context.push(AppConstants.createEventRoute),
                  )
                : CustomScrollView(
                    slivers: [
                      // Search bar
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: TextField(
                            decoration: InputDecoration(
                              hintText: 'Search events...',
                              prefixIcon: const Icon(Icons.search),
                              suffixIcon: state.searchQuery.isNotEmpty
                                  ? IconButton(
                                      icon: const Icon(Icons.clear),
                                      onPressed: () => ref
                                          .read(homeControllerProvider.notifier)
                                          .clearSearch(),
                                    )
                                  : null,
                            ),
                            onChanged: (v) => ref
                                .read(homeControllerProvider.notifier)
                                .searchEvents(v),
                          ),
                        ),
                      ),
                      // Section header
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          child: Text('Your Events',
                              style: theme.textTheme.titleMedium
                                  ?.copyWith(fontWeight: FontWeight.bold)),
                        ),
                      ),
                      // Event cards
                      SliverPadding(
                        padding: const EdgeInsets.all(16),
                        sliver: SliverList(
                          delegate: SliverChildBuilderDelegate(
                            (ctx, i) => _EventCard(event: state.events[i]),
                            childCount: state.events.length,
                          ),
                        ),
                      ),
                    ],
                  ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push(AppConstants.createEventRoute),
        icon: const Icon(Icons.add),
        label: const Text('Create Event'),
      ),
    );
  }
}

class _EventCard extends StatelessWidget {
  final EventModel event;
  const _EventCard({required this.event});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return PremiumCard(
      padding: EdgeInsets.zero,
      onTap: () => context.push('/events/${event.id}'),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Cover image or placeholder
          Container(
            height: 140,
            width: double.infinity,
            decoration: BoxDecoration(
              borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
              color: theme.colorScheme.surfaceContainerHighest,
              image: event.coverImageUrl != null
                  ? DecorationImage(
                      image: CachedNetworkImageProvider(event.coverImageUrl!),
                      fit: BoxFit.cover,
                    )
                  : null,
            ),
            child: event.coverImageUrl == null
                ? Center(
                    child: Icon(Icons.photo_library_outlined,
                        size: 48, color: theme.colorScheme.onSurfaceVariant))
                : null,
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(event.name,
                          style: theme.textTheme.titleMedium
                              ?.copyWith(fontWeight: FontWeight.bold),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis),
                    ),
                    if (event.isPublic)
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: theme.colorScheme.secondaryContainer,
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Text('Public',
                            style: theme.textTheme.labelSmall?.copyWith(
                                color: theme.colorScheme.onSecondaryContainer)),
                      ),
                  ],
                ),
                const SizedBox(height: 6),
                Row(children: [
                  Icon(Icons.calendar_today,
                      size: 14, color: theme.colorScheme.onSurfaceVariant),
                  const SizedBox(width: 4),
                  Text(DateUtils2.formatDate(event.eventDate),
                      style: theme.textTheme.bodySmall
                          ?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                  const SizedBox(width: 16),
                  Icon(Icons.people_outline,
                      size: 14, color: theme.colorScheme.onSurfaceVariant),
                  const SizedBox(width: 4),
                  Text('${event.memberCount} members',
                      style: theme.textTheme.bodySmall
                          ?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                  const SizedBox(width: 16),
                  Icon(Icons.photo,
                      size: 14, color: theme.colorScheme.onSurfaceVariant),
                  const SizedBox(width: 4),
                  Text('${event.photoCount} photos',
                      style: theme.textTheme.bodySmall
                          ?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                ]),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
