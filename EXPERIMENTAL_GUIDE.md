# 🧪 Dr. Gouda portal testing & Setup Experimental Guide

Welcome to the testing guide for your newly designed React Mathematics Portal! Below is a step-by-step walkthrough to test all features locally, configure your live Supabase project, initialize tables, handle schemas, and hook up live Google Sheets integrations.

---

## 💻 Part 1: Local Offline Testing (Zero-Config Mode)

The website is equipped with a **Local Mock Database Fallback**. If the website fails to connect to Supabase, or if keys are not set, it will automatically register/login users using your browser's `localStorage`. This allows you to test everything offline immediately.

### 1. Test Admin Login (Dr. Gouda / Teachers)
1. Go to the login screen: [http://localhost:3001/login](http://localhost:3001/login)
2. Type in these credentials:
   - **Email/Username**: `admin`
   - **Password**: `D@#56&jd123`
3. Click **Sign In**.
4. You will instantly enter the **Admin Control Panel** with access to all student profiles, settings, exam marks manager, announcements, and recorded session publishers.

### 2. Test Double Sign-Up (Student + Parent)
1. Go to the Sign Up screen: [http://localhost:3001/signup](http://localhost:3001/signup)
2. **Step 1 (Student info)**: Fill in student details. Assign a Level (1 or 2) and select a Branch (e.g. Obour). Choose a secure password (e.g. `StrongPass123!`). Click continue.
3. **Step 2 (Parent info)**: Fill in parent details (or skip).
4. **Step 3 (Codes output)**: Copy the auto-generated **Student Code** and **Parent Code**.
5. Check login: log in as the newly created student or parent using the email and password you just entered!

---

## 🗃️ Part 2: Creating and Configuring your Supabase Project

To transition from local mock storage to a secure live backend:

### Step 1: Create a Supabase Project
1. Visit [Supabase.com](https://supabase.com) and create a free account.
2. Click **New Project** and name it (e.g., `Dr Gouda Math Academy`). Select your server region (e.g. Europe/Asia) and choose a strong Database Password.

### Step 2: Initialize Database Tables
1. Go to the **SQL Editor** in the left sidebar of your Supabase dashboard.
2. Click **New Query** and copy-paste the SQL script below. Click **Run**:

```sql
-- 1. Profiles table
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  role text not null check (role in ('student','parent','teacher','developer','assistant')),
  student_code text unique,
  parent_code text unique,
  level integer check (level in (1, 2)),
  branch text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 2. Parent-child links table
create table public.parent_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.profiles(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique(parent_id, student_id)
);

-- 3. Exam marks table
create table public.exam_marks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  exam_name text not null,
  score numeric not null,
  max_score numeric not null default 20,
  branch text not null,
  level integer not null,
  grade text not null,
  created_at timestamptz default now()
);

-- 4. Video sessions table
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  youtube_url text not null,
  level integer not null,
  branch text,
  topic text,
  sort_order integer default 0,
  is_published boolean default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- 5. Assignments table
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  instructions text,
  due_date timestamptz,
  max_points numeric,
  level integer not null,
  branch text,
  attachment_urls text[],
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- 6. Student submissions table
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid references public.assignments(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  file_urls text[],
  status text default 'pending' check (status in ('pending','submitted','graded','missing')),
  grade numeric,
  feedback text,
  annotated_file_url text,
  graded_by uuid references public.profiles(id),
  is_released boolean default false,
  submitted_at timestamptz,
  graded_at timestamptz,
  unique(assignment_id, student_id)
);

-- 7. Exam calendar table
create table public.exam_calendar (
  id uuid primary key default gen_random_uuid(),
  branch text not null,
  level integer not null,
  topics text not null,
  exam_date timestamptz not null,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- 8. Announcements table
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  level integer,
  branch text,
  priority text default 'normal' check (priority in ('low','normal','high','urgent')),
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- Enable RLS for basic security
alter table public.profiles enable row level security;
create policy "Allow public read access to profiles" on public.profiles for select using (true);
create policy "Allow users to update own profile" on public.profiles for update using (auth.uid() = id);
```

### Step 3: Configure File Storage (Submissions PDF)
1. Go to the **Storage** section in your Supabase dashboard (left sidebar).
2. Click **New Bucket**. Name the bucket `submissions`.
3. Set the bucket privacy toggle to **Public** so that students and assistants can easily view uploaded files.
4. Click **Create Bucket**.

### Step 4: Hook Up the Web App
1. Create a file named `.env` in the root of the project folder: `d:\DOCTOR GOUDA full wesbite\.env`.
2. Add your Supabase project API keys (copy them from Supabase settings page under API):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. Restart the Vite local server: the app will automatically connect to your live cloud database instead of mock local storage!

---

## 📈 Part 3: Testing Google Sheets Sync (Optional)

1. Log in as `admin`.
2. Go to the **Settings** panel (gear icon).
3. Toggle **Sync with Google Sheets** ON.
4. Log in as a student belonging to the Obour Branch with code `OB001` or Online Branch with code `STU001`.
5. Open the **My Marks** page. The app will fetch and parse live legacy Google Sheets spreadsheet results on the fly, rendering interactive grade counts and charts!
