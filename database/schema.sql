-- Future Supabase schema placeholder for V6 backend sprint
create table if not exists departments (id uuid primary key, name text, default_owner text);
create table if not exists people (id uuid primary key, name text, role text, department text);
create table if not exists projects (id uuid primary key, name text, department text, owner text);
create table if not exists tasks (id uuid primary key, title text, description text, owner text, department text, priority text, status text, created_at timestamptz default now());
create table if not exists inbox_items (id uuid primary key, text text, source text, suggestion text, created_at timestamptz default now());
create table if not exists meetings (id uuid primary key, title text, transcript text, mom text, actions jsonb, created_at timestamptz default now());
