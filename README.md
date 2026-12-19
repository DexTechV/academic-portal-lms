# Academic Portal & LMS

A full-stack, multi-role education management platform built with **React 18**, **Vite**, and **Supabase**. Engineered to handle student analytics, recorded session playback, assignment workflows, bilingual Arabic/English parent monitoring, and automated spreadsheet/PDF reporting.

## Architecture & Key Capabilities

- **Dual-Account Registration Flow**: Linked onboarding pairing student accounts with optional parent monitoring accounts.
- **Student Workspace**:
  - Recorded lesson playback organized by curriculum unit
  - Performance reports with time-series progress charts and grade distributions (`Chart.js`)
  - File-based homework submissions (PDF / image) with annotated review feedback
  - Live exam countdown calendar, filtered announcements, and unread notification tracking
- **Bilingual Parent Portal (AR / EN)**: Read-only dashboard with live Arabic translation toggling for monitoring student progress and submissions.
- **Admin Control Panel**:
  - Bulk exam score ingestion from Excel (`.xlsx` / `.csv`) via SheetJS with automated grading
  - Student profile analytics cards with full submission and mark history
  - Content and announcement publishing tools

## Tech Stack

- **Frontend**: React 18, Vite, React Router
- **Backend & Auth**: Supabase (PostgreSQL, Row Level Security, Storage)
- **Visualization**: Chart.js, `react-chartjs-2`
- **Documents & Data**: SheetJS (`xlsx`), `jsPDF`, `pdfjs-dist`

## Local Setup

```bash
git clone https://github.com/DexTechV/academic-portal-lms.git
cd academic-portal-lms
npm install
```

Create a `.env` file based on `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Run locally:

```bash
npm run dev
npm run build
```

---

Built and maintained by [DexTechV](https://github.com/DexTechV).
