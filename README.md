# EduGate — Smart Attendance Management System

> A full-stack university attendance system powered by QR codes, real-time analytics, and role-based access control.

---

## 🎥 Demo  

[![Live Demo](https://img.shields.io/badge/View%20Live-Vercel-blue?style=for-the-badge&logo=vercel)](https://edugate-attendance.vercel.app)



---

## What is EduGate?

EduGate is a complete attendance management platform for universities. Professors generate QR codes with embedded location and time data. Students scan them to mark attendance. Admins manage everything — accounts, courses, groups, and enrollment — from a central dashboard.

---

## System Roles

| Role | Login | Access |
|---|---|---|
| **Admin** | admin@edugate.com / admin123 | Full system management |
| **Professor** | prof1@gmail.com / prof1@gmail.com | Own courses + attendance |
| **Student** | *(assigned by admin)* | Scan QR to attend |

---

## Full Feature List

### Authentication & Security
- JWT-based login with 24h token expiry
- Role detection on login — auto-redirects to correct dashboard
- Protected routes — Admin cannot access professor pages and vice versa
- Token stored in localStorage, auto-cleared on expiry (401 redirect to login)
- Password hashing with bcryptjs

---

### Admin — Account Management

**Professor & Admin Accounts** (`/admin/profAccount`)
- View all faculty and admin accounts in a sortable table
- Sort by name (A→Z / Z→A) or creation date (newest/oldest)
- Search by name, email, or role
- Click professor name to open their full profile
- Delete accounts with confirmation modal
- Role badges: amber = Admin, blue = Professor

**Student Accounts** (`/admin/stdAccount`)
- View all student accounts
- Sort by name or date
- Search by name, email, or username
- Click student name or eye icon to open profile
- Delete with confirmation modal

**Student List** (`/admin/stdList`)
- View all student profiles (linked to accounts)
- Add new student — creates account + profile in one form
- Sort by name or date, search by name or email
- View profile or delete per student
- Shows student ID, email, phone

---

### Admin — Course Management

**Professor Status** (`/admin/profStatus`)
- View all professors with active/inactive toggle switch
- Sort by name or date, search by name or email
- Activate or deactivate professors (controls system access)
- Active/inactive counts shown in header

**Professor Courses** (Admin Dashboard panel)
- View all active professors and their assigned courses
- Course pills are drag-scrollable (no scrollbar, grab to scroll)
- Sort professors by name or date
- Search professors by name
- Assign course to professor — select course + group from modal
- Remove course from professor
- Refresh button to reload data

**Student Courses** (`/admin/stdCourse`)
- View all students and their enrolled courses
- Course pills are drag-scrollable
- Sort by name or date, search by name or email
- Assign course to student — select from available courses + group
- Remove course from student

---

### Admin — User Profile Page (`/admin/profile/:userId`)

A dedicated profile page for any user (professor or student):

**For Professors:**
- Hero header with gradient, avatar initial, role badge, active/inactive status badge, course count
- Activate / Deactivate button directly on profile
- Account info panel: name, username, email, phone, role
- Assigned courses panel — each course shows:
  - Course name, code, group
  - Number of enrolled students
  - Grid of enrolled students with avatars
  - "Assign Students" button per course
  - "View Attendance" button per course
- **Assign Students inline** — modal with search, shows only unassigned students, per-student loading state, auto-removes assigned students from list
- **Assign Courses inline** — when no courses assigned, button opens modal to pick course + group
- **Attendance panel inline** — click course name or chart icon to open full 14-week attendance grid without leaving the page, toggle attendance cells directly

**For Students:**
- Same hero header with student role badge
- Account info panel
- Enrolled courses panel — cards showing course name, code, group

**For Admins:**
- Admin info panel with crown icon

---

### Professor — Dashboard (`/prof`)

- Sidebar layout with collapse button
- Navigation: Dashboard, My Subjects, Generate QR, Attendance
- Welcome banner with cover image background
- Stats cards: total courses, total students, active sessions
- Quick links to key actions
- Course preview carousel (3 cards per row, drag-scroll)

---

### Professor — My Subjects (`/prof/subjects`)

- Two-column layout: add course (left) + current courses list (right)
- Add course form: select from all available courses + pick group
- Current courses list with remove button per course
- Real-time update after add/remove

---

### Professor — Generate QR Code (`/prof/generate`)

- Shows all assigned courses as cards
- Click a course card to open the Generate Form modal
- **Generate Form modal:**
  - Shows course name and group
  - Week selector (Week 1–14 dropdown)
  - Location & time automatically embedded in QR data
  - Generates QR code encoded as Base64 string
- **Active session display:**
  - Large QR code displayed on screen
  - Course name, group, "Session Active" badge
  - End Session button to stop the session
- QR data format: `coursename - code - group - groupId - weekNum - longitude - latitude - time`

---

### Professor — Attendance (`/prof/attendance`)

- Overview of all courses with attendance summary
- Click a course to go to the detailed attendance page

---

### Professor — Student Attendance (`/prof/Attendance/:coursename/:group`)

- Page header with course name, group badge, student count
- Overall attendance percentage with color coding:
  - Green ≥ 75%, Amber ≥ 50%, Red < 50%
- Summary stats strip: total students, total present, overall %
- **Table toolbar:**
  - Search students by name (real-time, with clear button)
  - Shows "X of Y students" when filtering
  - Sort by Name (A→Z / Z→A)
  - Sort by Score (lowest/highest attendance)
- **14-week attendance grid:**
  - Sticky student name column
  - Green circle = present, gray = absent
  - Click any cell to toggle attendance
  - Toast notification on toggle: "Ahmed marked Present — Week 3" (1.8s, top-right, non-blocking)
  - Score badge per student (e.g. "9 / 14") with color coding

---

### UI & Design

- **Light theme** — `#eef2f7` page background, `#ffffff` cards, `#dde3ed` borders
- **Dark mode** — CSS variable system with `t-*` utility classes, toggle in admin header
- **Admin pages** — support light/dark theme toggle
- **Professor pages** — fixed light theme (independent of toggle)
- **Animations** — slide-up, float, pulse, spin
- **Responsive** — works on desktop and tablet
- **Font** — Sora (Google Fonts) on login page
- **Icons** — Font Awesome 6 Free (solid + brands only)
- **Alerts** — SweetAlert2 for modals, toasts for quick feedback

---

### Login Page

- Dark navy two-panel layout
- Left: form with email/password, show/hide password toggle, demo account quick-fill
- Right: floating image, feature badges (QR Attendance, Live Analytics, Secure Access, Multi-Role)
- Collapsible "How to Use EduGate System" guide with role-by-role breakdown
- Joi validation before submit

---

## Tech Stack

### Frontend
| | |
|---|---|
| React 18 | UI framework |
| Tailwind CSS | Utility-first styling |
| React Router v6 | Client-side routing with nested routes |
| Axios | HTTP client with interceptors |
| SweetAlert2 | Modals, toasts, confirmations |
| React Slick | Course carousels |
| QRCode.react | QR code generation |
| Joi | Form validation |

### Backend
| | |
|---|---|
| Node.js + Express | REST API |
| MongoDB + Mongoose | Database |
| JWT | Authentication |
| bcryptjs | Password hashing |
| cors | Cross-origin requests |

---

## Project Structure

```
EduGate/
├── client/                        # React frontend
│   ├── public/
│   ├── src/
│   │   ├── Components/
│   │   │   ├── admin/             # All admin pages
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── AdminHeader.jsx
│   │   │   │   ├── AdminProfessorsAccount.jsx
│   │   │   │   ├── AdminProfessorStatus.jsx
│   │   │   │   ├── AdminStudentAccount.jsx
│   │   │   │   ├── AdminStudentCourse.jsx
│   │   │   │   ├── AdminStudentList.jsx
│   │   │   │   ├── CourseManager.jsx
│   │   │   │   ├── GroupsModal.jsx
│   │   │   │   ├── ProfessorCourseModal.jsx
│   │   │   │   ├── ProfessorCourses.jsx
│   │   │   │   ├── StudentCourseModal.jsx
│   │   │   │   ├── UserAccountModal.jsx
│   │   │   │   └── UserProfilePage.jsx
│   │   │   ├── professor/         # All professor pages
│   │   │   │   ├── ProfessorLayout.jsx
│   │   │   │   ├── ProfessorDashboard.jsx
│   │   │   │   ├── ProfessorSubjectsPage.jsx
│   │   │   │   ├── ProfessorGeneratePage.jsx
│   │   │   │   ├── ProfessorGenerateForm.jsx
│   │   │   │   ├── ProfessorGenerateQrCode.jsx
│   │   │   │   ├── ProfessorAttendancePage.jsx
│   │   │   │   ├── ProfessorCourses.jsx
│   │   │   │   ├── StudentAttendance.jsx
│   │   │   │   └── GetLocationAndTime.jsx
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   └── LogoutButton.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── context/
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useLocalStorage.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── authService.js
│   │   └── images/
│   ├── vercel.json
│   └── package.json
│
└── server/                        # Express backend
    ├── api/
    │   └── index.js               # Vercel serverless entry
    ├── server.js                  # Local dev entry
    ├── loadEnv.js
    ├── vercel.json
    ├── db/
    │   ├── connection.js
    │   └── models/
    │       ├── AdminProfAccount.model.js
    │       ├── StudentAccount.model.js
    │       ├── Professor.model.js
    │       ├── Student.model.js
    │       ├── Course.model.js
    │       └── Group.model.js
    └── src/
        ├── routes/
        ├── controllers/
        └── middleware/
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repo

```bash
git clone https://github.com/your-username/edugate.git
cd edugate
```

### 2. Start the server

```bash
cd server
npm install
```

Create `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://your-connection-string
JWT_SECRET=your_secret_key
JWT_EXPIRE=24h
CLIENT_URL=http://localhost:3000
```

```bash
npm run dev
```

### 3. Start the client

```bash
cd client
npm install
npm start
```

Open http://localhost:3000

---

## Deploy to Vercel

### Server

1. Go to [vercel.com](https://vercel.com) → New Project → select repo → Root Directory: `server`
2. Add environment variables in Vercel dashboard:
   ```
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=your_secret
   JWT_EXPIRE=24h
   NODE_ENV=production
   CLIENT_URL=https://your-client.vercel.app
   ```
3. Deploy

### Client

1. New Project → same repo → Root Directory: `client`
2. Add environment variable:
   ```
   REACT_APP_API_URL=https://your-server.vercel.app/api
   ```
3. Deploy

---

## API Overview

| Group | Base Path |
|---|---|
| Auth | `/api/auth` |
| Accounts | `/api/accounts` |
| Professors | `/api/professors` |
| Courses | `/api/courses` |
| Students | `/api/students` |
| Attendance | `/api/attendance` |
| Groups | `/api/groups` |
| Health | `/api/health` |

See `server/README.md` for full endpoint reference.

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@edugate.com | admin123 |
| Professor | prof1@gmail.com | prof1@gmail.com |
