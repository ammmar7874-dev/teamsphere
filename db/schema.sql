-- TeamSphere production schema (PostgreSQL, free tier on Neon or Supabase)
-- Multi-tenancy: every tenant-owned row carries organization_id, and every
-- query in production must be scoped by it. Run: psql "$DATABASE_URL" -f db/schema.sql

create extension if not exists pgcrypto;
create extension if not exists citext;

create table if not exists organizations (
  id          text primary key,
  name        text not null,
  industry    text not null,
  city        text not null,
  plan        text not null default 'Starter',
  founded     int  not null,
  created_at  timestamptz not null default now()
);

create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  email         citext unique not null,
  password_hash text not null,
  display_name  text not null,
  created_at    timestamptz not null default now()
);

create table if not exists memberships (
  organization_id text not null references organizations(id) on delete cascade,
  user_id         uuid not null references users(id) on delete cascade,
  role            text not null check (role in ('Owner','Admin','HR Manager','Team Lead','Employee')),
  primary key (organization_id, user_id)
);

create table if not exists employees (
  id            text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name          text not null,
  title         text not null,
  department    text not null,
  email         text not null,
  location      text not null,
  role          text not null check (role in ('Owner','Admin','HR Manager','Team Lead','Employee')),
  status        text not null default 'Active' check (status in ('Active','On leave','Probation')),
  joined_on     date not null,
  manager_name  text not null default '—',
  attendance_pct numeric(5,2) not null default 100,
  leave_balance int not null default 20,
  created_at    timestamptz not null default now(),
  unique (organization_id, email)
);
create index if not exists employees_org_idx on employees (organization_id);
create index if not exists employees_org_dept_idx on employees (organization_id, department);

create table if not exists leave_requests (
  id              text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  employee_id     text not null references employees(id) on delete cascade,
  type            text not null check (type in ('Annual','Sick','Casual','Unpaid')),
  from_date       date not null,
  to_date         date not null,
  days            int not null check (days > 0),
  reason          text not null,
  status          text not null default 'Pending' check (status in ('Pending','Approved','Rejected')),
  requested_on    date not null default current_date,
  decided_by      uuid references users(id),
  check (to_date >= from_date)
);
create index if not exists leave_org_status_idx on leave_requests (organization_id, status);

create table if not exists role_permissions (
  organization_id text not null references organizations(id) on delete cascade,
  role            text not null check (role in ('Owner','Admin','HR Manager','Team Lead','Employee')),
  permission      text not null,
  allowed         boolean not null default false,
  primary key (organization_id, role, permission)
);
