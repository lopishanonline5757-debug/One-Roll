import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_constants.dart';
import '../../providers/create_event_controller.dart';

class CreateEventScreen extends ConsumerStatefulWidget {
  const CreateEventScreen({super.key});
  @override
  ConsumerState<CreateEventScreen> createState() => _CreateEventScreenState();
}

class _CreateEventScreenState extends ConsumerState<CreateEventScreen> {
  final _nameCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  DateTime _eventDate = DateTime.now().add(const Duration(days: 7));
  DateTime? _revealAt;
  bool _isPublic = false;
  String _plan = 'free';
  final _formKey = GlobalKey<FormState>();

  @override
  void dispose() {
    _nameCtrl.dispose();
    _descCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final state = ref.watch(createEventControllerProvider);

    ref.listen<CreateEventState>(createEventControllerProvider, (_, next) {
      if (next.createdEvent != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Event "${next.createdEvent!.name}" created!')),
        );
        context.go(AppConstants.homeRoute);
      }
      if (next.error != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(next.error!), backgroundColor: theme.colorScheme.error),
        );
      }
    });

    return Scaffold(
      appBar: AppBar(title: const Text('Create Event')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 600),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                TextFormField(
                  controller: _nameCtrl,
                  decoration: const InputDecoration(
                    labelText: 'Event Name',
                    hintText: 'e.g., Wedding Reception',
                  ),
                  validator: (v) =>
                      v == null || v.isEmpty ? 'Enter event name' : null,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _descCtrl,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Description (optional)',
                    alignLabelWithHint: true,
                  ),
                ),
                const SizedBox(height: 16),
                // Event Date
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.calendar_today),
                  title: const Text('Event Date'),
                  subtitle: Text(
                      '${_eventDate.day}/${_eventDate.month}/${_eventDate.year}'),
                  trailing: const Icon(Icons.edit),
                  onTap: () async {
                    final date = await showDatePicker(
                      context: context,
                      initialDate: _eventDate,
                      firstDate: DateTime.now(),
                      lastDate: DateTime(2030),
                    );
                    if (date != null) setState(() => _eventDate = date);
                  },
                ),
                // Reveal At
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.visibility),
                  title: const Text('Reveal Time (optional)'),
                  subtitle: Text(_revealAt != null
                      ? '${_revealAt!.day}/${_revealAt!.month}/${_revealAt!.year} ${_revealAt!.hour}:${_revealAt!.minute}'
                      : 'Photos hidden until reveal'),
                  trailing: _revealAt != null
                      ? IconButton(
                          icon: const Icon(Icons.clear),
                          onPressed: () => setState(() => _revealAt = null))
                      : const Icon(Icons.edit),
                  onTap: _revealAt != null
                      ? null
                      : () async {
                          final date = await showDatePicker(
                            context: context,
                            initialDate: _eventDate,
                            firstDate: _eventDate,
                            lastDate: DateTime(2030),
                          );
                          if (date != null) {
                            final time = await showTimePicker(
                              context: context,
                              initialTime: TimeOfDay.now(),
                            );
                            if (time != null) {
                              setState(() => _revealAt = DateTime(
                                    date.year,
                                    date.month,
                                    date.day,
                                    time.hour,
                                    time.minute,
                                  ));
                            }
                          }
                        },
                ),
                const Divider(),
                // Public toggle
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Public Event'),
                  subtitle: const Text('Anyone can find and join'),
                  value: _isPublic,
                  onChanged: (v) => setState(() => _isPublic = v),
                ),
                const Divider(),
                // Plan selection
                Text('Plan', style: theme.textTheme.titleMedium),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  children: ['free', 'standard', 'premium', 'unlimited']
                      .map((p) => ChoiceChip(
                            label: Text(p[0].toUpperCase() + p.substring(1)),
                            selected: _plan == p,
                            onSelected: (_) => setState(() => _plan = p),
                          ))
                      .toList(),
                ),
                const SizedBox(height: 32),
                ElevatedButton(
                  onPressed: state.isLoading
                      ? null
                      : () {
                          if (_formKey.currentState!.validate()) {
                            ref
                                .read(createEventControllerProvider.notifier)
                                .createEvent(
                                  name: _nameCtrl.text.trim(),
                                  description: _descCtrl.text.trim().isEmpty
                                      ? null
                                      : _descCtrl.text.trim(),
                                  eventDate: _eventDate,
                                  revealAt: _revealAt,
                                  isPublic: _isPublic,
                                  plan: _plan,
                                );
                          }
                        },
                  child: state.isLoading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2))
                      : const Text('Create Event'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
