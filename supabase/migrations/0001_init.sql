create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  color text not null default 'cool',
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  date date not null,
  completed boolean not null default false,
  unique (habit_id, date)
);

alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

create policy "Users can view their own habits" on public.habits
  for select using (auth.uid() = user_id);

create policy "Users can insert their own habits" on public.habits
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own habits" on public.habits
  for update using (auth.uid() = user_id);

create policy "Users can delete their own habits" on public.habits
  for delete using (auth.uid() = user_id);

create policy "Users can view their own habit logs" on public.habit_logs
  for select using (
    exists (
      select 1 from public.habits h where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

create policy "Users can insert their own habit logs" on public.habit_logs
  for insert with check (
    exists (
      select 1 from public.habits h where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

create policy "Users can update their own habit logs" on public.habit_logs
  for update using (
    exists (
      select 1 from public.habits h where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

create policy "Users can delete their own habit logs" on public.habit_logs
  for delete using (
    exists (
      select 1 from public.habits h where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );
