import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../../../shared/models/media_models.dart';
import '../../../../shared/repositories/member_repository.dart';
import '../../../../shared/repositories/auth_repository.dart';

final membersListProvider =
    FutureProvider.autoDispose.family<List<MemberModel>, String>((ref, eventId) async {
  return ref.watch(memberRepositoryProvider).getMembers(eventId);
});

class MembersScreen extends ConsumerWidget {
  final String eventId;
  const MembersScreen({super.key, required this.eventId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final membersAsync = ref.watch(membersListProvider(eventId));
    final currentUser = ref.watch(currentUserProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Members'),
        actions: [
          IconButton(
            icon: const Icon(Icons.person_add_outlined),
            onPressed: () => _inviteMember(context),
          ),
        ],
      ),
      body: membersAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
        data: (members) {
          if (members.isEmpty) {
            return const Center(child: Text('No members'));
          }
          return ListView.builder(
            itemCount: members.length,
            itemBuilder: (ctx, i) {
              final member = members[i];
              final isOwner = member.role == 'owner';
              final canManage = currentUser?.id != member.userId;
              return ListTile(
                leading: CircleAvatar(
                  backgroundImage: member.avatarUrl != null
                      ? CachedNetworkImageProvider(member.avatarUrl!)
                      : null,
                  child: member.avatarUrl == null
                      ? Text(member.displayName?[0].toUpperCase() ?? '?')
                      : null,
                ),
                title: Text(member.displayName ?? 'Unknown'),
                subtitle: Text(member.email ?? ''),
                trailing: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _RoleChip(role: member.role),
                    if (canManage && !isOwner)
                      PopupMenuButton(
                        itemBuilder: (_) => [
                          const PopupMenuItem(
                              value: 'admin', child: Text('Make Admin')),
                          const PopupMenuItem(
                              value: 'member', child: Text('Make Member')),
                          const PopupMenuItem(
                              value: 'remove',
                              child: Text('Remove',
                                  style: TextStyle(color: Colors.red))),
                        ],
                        onSelected: (action) =>
                            _handleAction(context, member, action, ref),
                      ),
                  ],
                ),
              );
            },
          );
        },
      ),
    );
  }

  void _inviteMember(BuildContext context) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Invite Member'),
        content: const TextField(
          decoration: InputDecoration(
            labelText: 'Email or invite code',
            prefixIcon: Icon(Icons.person_add),
          ),
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          ElevatedButton(
              onPressed: () => Navigator.pop(ctx), child: const Text('Invite')),
        ],
      ),
    );
  }

  void _handleAction(
      BuildContext context, MemberModel member, String action, WidgetRef ref) async {
    final repo = ref.read(memberRepositoryProvider);
    switch (action) {
      case 'admin':
        await repo.updateRole(member.id, 'admin');
        break;
      case 'member':
        await repo.updateRole(member.id, 'member');
        break;
      case 'remove':
        await repo.removeMember(member.id);
        break;
    }
    ref.invalidate(membersListProvider(eventId));
  }
}

class _RoleChip extends StatelessWidget {
  final String role;
  const _RoleChip({required this.role});

  @override
  Widget build(BuildContext context) {
    final color = switch (role) {
      'owner' => Colors.amber,
      'admin' => Colors.teal,
      _ => Colors.grey,
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(
        color: color.withOpacity(0.15),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: color.withOpacity(0.4)),
      ),
      child: Text(role,
          style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w600)),
    );
  }
}
