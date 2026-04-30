# EduGate — Client

React frontend for the EduGate smart attendance management system.

## Tech Stack

- **React 18** — UI framework
- **Tailwind CSS** — Styling with light/dark mode
- **React Router v6** — Client-side routing
- **Axios** — HTTP requests
- **SweetAlert2** — Alerts & modals
- **React Slick** — Carousels
- **QRCode.react** — QR code generation
- **Joi** — Form validation

## Project Structure

```
src/
├── Components/
│   ├── admin/          # All admin pages & components
│   │   ├── AdminDashboard/
│   │   ├── AdminHeader/
│   │   ├── AdminProfessorsAccount/
│   │   ├── AdminProfessorStatus/
│   │   ├── AdminStudentAccount/
│   │   ├── AdminStudentCourse/
│   │   ├── AdminStudentList/
│   │   ├── CourseManager/
│   │   ├── GroupsModal/
│   │   ├── ProfessorCourseModal/
│   │   ├── ProfessorCourses/
│   │   ├── StudentCourseModal/
│   │   └── UserAccountModal/
│   ├── professor/      # All professor pages & components
│   │   ├── ProfessorHomePage/
│   │   ├── ProfessorsubjectAttendance/
│   │   ├── ProfessorGenerateQrCode/
│   │   └── ProfessorGenerateForm/
│   ├── Login/
│   ├── Navbar/
│   ├── NotFound/
│   ├── ProtectedRoute/
│   ├── StudentAttendance/
│   ├── GetLocationAndTime/
│   └── DataManager/
├── context/
│   └── ThemeContext.jsx   # Light/dark mode toggle
├── hooks/
├── services/
│   ├── api.js             # All API calls
│   └── authService.js
└── images/
```

## Local Development

```bash
cd client
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

The app expects the backend running at `http://localhost:5000/api`.  
Set `REACT_APP_API_URL` in `.env` to change this.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:5000/api` |

## Build for Production

```bash
npm run build
```

Warnings are treated as non-fatal (`CI=false`) so the build always succeeds.

## Deploy to Vercel

### Option A — Vercel CLI

```bash
npm i -g vercel
cd client
vercel
```

### Option B — Vercel Dashboard

1. Push your repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Select the repo, set **Root Directory** to `client`
4. Add environment variable:
   - `REACT_APP_API_URL` = `https://your-server.vercel.app/api`
5. Deploy

### After deploying the server

Update `REACT_APP_API_URL` in Vercel project settings to point to your live server URL, then redeploy.

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@edugate.com | admin123 |
| Professor | sarah.johnson@edugate.edu | Professor123! |
