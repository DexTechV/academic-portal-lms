# 🎓 Dr. Gouda Mathematics Portal

A modern, responsive, premium web portal built with **React 18**, **Vite**, and **Supabase**. This portal replaces the legacy monolithic system with a secure multi-role dashboard including student progress charts, YouTube recorded session playback, Google Classroom-style assignment submission, parent monitoring dashboards with Arabic translation toggles, and administrative management screens.

---

## 🚀 Features

- **Double Sign-Up Flow**: Unique dual registration where students enter their details, followed by optional parent accounts to link credentials on registration.
- **Student Dashboard (6 Panels)**:
  - **Recorded Sessions**: High-fidelity YouTube video player organized by topics.
  - **Exam Marks**: Detailed reports with progress line charts and grade distributions.
  - **Assignments**: Homework submissions upload (PDFs/Images) with interactive annotated evaluations.
  - **Exam Calendar**: Real-time count-down timer to upcoming branch tests.
  - **Announcements**: Broadcaster alerts filtered by Level and Branch.
  - **Notifications**: In-app bell with live unread indicators.
- **Parent Portal (Bilingual)**: View-only dashboard featuring child's reports, submissions, and broadcasts with an on-the-fly Arabic translation toggle.
- **Admin Control Panel**:
  - Student Profile Cards (analytics, submissions, marks history).
  - Bulk upload exam scores via Excel (`.xlsx` / `.csv`) sheets with automated grading.
  - Content Manager (Announcements, Sessions, Testimonials, Assignments).
  - Testimonial curator offering automated showcase selection for top A* students.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 18 + Vite
- **Backend/Database**: Supabase (PostgreSQL + Auth + Storage)
- **Data Visualizations**: Chart.js & React-Chartjs-2
- **Spreadsheet Processing**: XLSX (SheetJS)
- **Document Exporting**: jsPDF
- **Styling**: Premium Glassmorphic Vanilla CSS (Deep Purple-Blue Palette)

---

## 🗄️ Database Schema & API Documentation

This portal leverages Supabase Row Level Security (RLS) policies to protect data access based on user role.

### Profiles Table (`profiles`)
Stores user details for all roles.
```sql
create table profiles (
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
```

### Parent Links Table (`parent_links`)
Allows parents to link to one or more children.
```sql
create table parent_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references profiles(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique(parent_id, student_id)
);
```

### Exam Marks Table (`exam_marks`)
Tracks student test results.
```sql
create table exam_marks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  exam_name text not null,
  score numeric not null,
  max_score numeric not null default 20,
  branch text not null,
  level integer not null,
  grade text not null,
  created_at timestamptz default now()
);
```

---

## 🌍 Deployment & Hosting Guide

Follow these steps to host the platform on **Vercel** (Highly recommended, free tier is optimal):

### Option A: Vercel (Recommended)
1. Commit and push the project to a new repository on GitHub.
2. Visit [Vercel.com](https://vercel.com) and sign in using your GitHub account.
3. Click **Add New** > **Project** and import your repository.
4. Expand the **Environment Variables** panel and add your Supabase credentials:
   - `VITE_SUPABASE_URL` = `https://your-project.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `your-anon-key`
5. Click **Deploy**. Vercel will build and host your website with automatic HTTPS SSL instantly!

---

## 💎 Buying the Cheapest Domain Name

1. Go to **Porkbun.com**, **Cloudflare Registrar**, or **Namecheap.com**. (Porkbun often has the lowest renewal rates without hidden fees).
2. Search for your preferred domain name (e.g. `drgouda-math.com`).
3. Purchase the domain (usually $8 - $12 per year). Turn on **Whois Privacy** (free on Porkbun/Namecheap) to avoid spam.
4. **Linking with Vercel**:
   - Go to your Vercel Project Dashboard > **Settings** > **Domains**.
   - Type in your purchased domain name and click **Add**.
   - Copy the provided DNS records (usually an `A Record` pointing to Vercel's IP address or a `CNAME` for the `www` subdomain).
   - Log into your domain registrar, navigate to **DNS Management**, and add those records.
   - Wait 5-10 minutes for propagation.

---

## 📈 Google SEO (Search Engine Optimization) Checklist

To get Dr. Gouda's website to the top of Google search results:

1. **Meta Tags Configuration**: Open `index.html` and add search-optimized meta tags:
   ```html
   <title>Dr. Gouda Mathematics Portal - IGCSE Math Classes</title>
   <meta name="description" content="Join Dr. Gouda's Mathematics Academy. Professional IGCSE math lessons, live exam marks tracking, homework review, and bilingual portals for students and parents.">
   <meta name="keywords" content="Dr Gouda Math, Dr Gouda Mathematics, IGCSE Math Egypt, Math Level 1, Math Level 2, IGCSE Tutor Egypt">
   ```
2. **Google Search Console**:
   - Verify ownership of your domain in [Google Search Console](https://search.google.com/search-console).
   - Generate a sitemap (Vercel has automatic sitemap plugins for Vite).
   - Submit your `sitemap.xml` URL inside Google Search Console to tell Google to index the pages immediately.
3. **Structured Schema Data**: Add schema script inside your HTML head to enable rich Google snippets:
   ```html
   <script type="application/ld+json">
   {
     "@context": "https://schema.org",
     "@type": "EducationalOrganization",
     "name": "Dr. Gouda Mathematics Academy",
     "description": "Leading IGCSE Math instruction and evaluation portal.",
     "url": "https://yourdomain.com",
     "logo": "https://yourdomain.com/logo.png"
   }
   </script>
   ```
4. **Fast Load Times**: The site uses lightweight, minified assets through Vite and clean vanilla CSS transitions. Fast performance directly improves your mobile page rank.

---

## ⚙️ Development Installation

```bash
# Clone the repository
git clone https://github.com/your-username/dr-gouda-portal.git

# Install dependencies
npm install

# Run the development server
npm run dev

# Build for production
npm run build
```
