# EduGate — Client

> Smart QR-based attendance management system for universities.  
> Live: **https://edugate-attendance.vercel.app**

---

## Tech Stack

| Library | Purpose |
|---|---|
| React 18 | UI framework |
| Tailwind CSS | Utility-first styling |
| React Router v6 | Client-side routing |
| Axios | HTTP requests |
| SweetAlert2 | Alerts, toasts & modals |
| React Slick | Course carousels |
| QRCode.react | QR code generation |
| Joi | Form validation |

---

## Features

### Admin
- Create and manage professor & student accounts
- Assign courses + groups to professors
- Enroll students into courses with drag-scroll course pills
- View full user profiles with course & attendance details
- Assign students to courses directly from professor profile
- View attendance per course inline from profile page
- Activate / deactivate professor accounts
- Manage all subjects in the system
- Sort & search across all tables (by name or date)

### Professor
- Sidebar layout with collapsible navigation
- Dashboard with stats cards and course preview
- Add / remove courses from personal profile
- Generate QR codes for attendance sessions
- Set location & time window per QR session
- View per-course attendance with 14-week grid
- Toggle individual week attendance per student
- Sort attendance by name or score
- Search students in attendance page

### Auth
- JWT-based login with role detection
- Protected routes — Admin cannot access professor pages and vice versa
- Auto-redirect to correct dashboard on login
- Light/dark theme toggle (admin pages)

---

## Project Structure

```
src/
├── Components/
│   ├── admin/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminHeader.jsx
│   │   ├── AdminProfessorsAccount.jsx
│   │   ├── AdminProfessorStatus.jsx
│   │   ├── AdminStudentAccount.jsx
│   │   ├── AdminStudentCourse.jsx
│   │   ├── AdminStudentList.jsx
│   │   ├── CourseManager.jsx
│   │   ├── GroupsModal.jsx
│   │   ├── ProfessorCourseModal.jsx
│   │   ├── ProfessorCourses.jsx
│   │   ├── StudentCourseModal.jsx
│   │   ├── UserAccountModal.jsx
│   │   └── UserProfilePage.jsx
│   ├── professor/
│   │   ├── ProfessorLayout.jsx
│   │   ├── ProfessorDashboard.jsx
│   │   ├── ProfessorSubjectsPage.jsx
│   │   ├── ProfessorGeneratePage.jsx
│   │   ├── ProfessorAttendancePage.jsx
│   │   ├── StudentAttendance.jsx
│   │   └── ProfessorCourses.jsx
│   ├── auth/
│   │   ├── Login.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── LogoutButton.jsx
│   ├── Navbar.jsx
│   └── NotFoundPage.jsx
├── context/
│   └── ThemeContext.jsx       # Light/dark mode
├── hooks/
│   ├── useAuth.js
│   └── useLocalStorage.js
├── services/
│   ├── api.js                 # All API calls
│   └── authService.js
└── images/
```

---

## Local Development

```bash
cd client
npm install
npm start
```

App runs at [http://localhost:3000](http://localhost:3000).  
Backend must be running at `http://localhost:5000/api`.

---

## Environment Variables

Create a `.env` file in the `client/` folder:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

For production, set this in Vercel dashboard:

```env
REACT_APP_API_URL=https://edugate-attendance-node.vercel.app/api
```

---

## Build

```bash
npm run build
```

Uses `CI=false` to treat ESLint warnings as non-fatal.

---

## Deploy to Vercel

### Via Dashboard

1. Push repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Select repo → set **Root Directory** to `client`
4. Add environment variable:
   - `REACT_APP_API_URL` = `https://your-server.vercel.app/api`
5. Deploy

### Via CLI

```bash
npm i -g vercel
cd client
vercel --prod
```

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@edugate.com | admin123 |
| Professor | prof1@gmail.com | prof1@gmail.com |

---

## Routes

| Path | Role | Description |
|---|---|---|
| `/login` | Public | Login page |
| `/admin` | Admin | Dashboard |
| `/admin/profAccount` | Admin | Professor accounts |
| `/admin/profStatus` | Admin | Professor status toggle |
| `/admin/stdAccount` | Admin | Student accounts |
| `/admin/stdCourse` | Admin | Student course enrollment |
| `/admin/stdList` | Admin | Student list |
| `/admin/profile/:userId` | Admin | User profile page |
| `/prof` | Professor | Dashboard |
| `/prof/subjects` | Professor | Manage courses |
| `/prof/generate` | Professor | Generate QR code |
| `/prof/attendance` | Professor | Attendance overview |
| `/prof/Attendance/:coursename/:group` | Professor | Per-course attendance |
