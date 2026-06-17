-- Grant all necessary permissions to the authenticated role on all tables

grant select, insert, update, delete on public.sessions to authenticated;
grant select, insert, update, delete on public.exercises_log to authenticated;
grant select, insert, update, delete on public.sets_log to authenticated;
grant select, insert, update, delete on public.cardio_log to authenticated;
grant select, insert, update, delete on public.session_media to authenticated;
grant select, insert, update, delete on public.personal_records to authenticated;
grant select, insert, update, delete on public.body_stats to authenticated;
grant select, insert, update, delete on public.learning_items to authenticated;
grant select, insert, update, delete on public.learning_media to authenticated;
grant select, insert, update, delete on public.collections to authenticated;
grant select, insert, update, delete on public.collection_items to authenticated;
grant select, insert, update, delete on public.programs to authenticated;
grant select, insert, update, delete on public.program_splits to authenticated;
grant select, insert, update, delete on public.templates to authenticated;
grant select, insert, update, delete on public.template_exercises to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select on public.exercises to authenticated;
grant insert, update on public.exercises to authenticated;

-- Also grant to anon for read-only on exercises (seeded data)
grant select on public.exercises to anon;
