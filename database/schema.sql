create extension if not exists "pgcrypto";

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  role text default 'team_member',
  created_at timestamptz default now()
);

create table if not exists departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  parent_department_id uuid references departments(id),
  default_owner_id uuid,
  description text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists people (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_title text,
  department_id uuid references departments(id),
  email text,
  phone text,
  default_task_type text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- default_owner_id can be linked to people.id from the app layer.

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  department_id uuid references departments(id),
  default_owner_id uuid references people(id),
  status text default 'active',
  notes text,
  created_at timestamptz default now()
);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  raw_text text not null,
  source_type text,
  ai_summary text,
  ai_classification text,
  suggested_output jsonb,
  status text default 'new',
  created_by uuid references app_users(id),
  created_at timestamptz default now()
);

create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  title text,
  meeting_date timestamptz,
  participants jsonb default '[]'::jsonb,
  department_id uuid references departments(id),
  project_id uuid references projects(id),
  source_link text,
  source_type text,
  transcript_text text,
  mom_summary text,
  decisions jsonb default '[]'::jsonb,
  risks jsonb default '[]'::jsonb,
  open_points jsonb default '[]'::jsonb,
  action_items jsonb default '[]'::jsonb,
  created_by uuid references app_users(id),
  created_at timestamptz default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  original_note_id uuid references notes(id),
  owner_id uuid references people(id),
  department_id uuid references departments(id),
  project_id uuid references projects(id),
  priority text default 'medium',
  status text default 'open',
  due_date timestamptz,
  reminder_time timestamptz,
  source_type text,
  source_id uuid,
  follow_up_required boolean default false,
  recurring boolean default false,
  tara_module text,
  created_by uuid references app_users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  completed_at timestamptz
);

create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  task_id uuid references tasks(id),
  meeting_id uuid references meetings(id),
  reminder_time timestamptz not null,
  repeat_type text default 'none',
  status text default 'active',
  notify_to uuid references app_users(id),
  escalation_required boolean default false,
  created_at timestamptz default now()
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id),
  comment_text text not null,
  created_by uuid references app_users(id),
  created_at timestamptz default now()
);

create table if not exists assignment_rules (
  id uuid primary key default gen_random_uuid(),
  keyword text not null,
  department_id uuid references departments(id),
  owner_id uuid references people(id),
  project_id uuid references projects(id),
  priority text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists reminder_rules (
  id uuid primary key default gen_random_uuid(),
  rule_name text not null,
  task_type text,
  priority text,
  reminder_offset text,
  repeat_until_complete boolean default false,
  is_active boolean default true,
  created_at timestamptz default now()
);
