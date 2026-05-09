# EduGate — Server

> REST API for the EduGate smart attendance management system.  
> Live: **https://edugate-attendance-node.vercel.app**

---

## Tech Stack

| Library | Purpose |
|---|---|
| Node.js + Express | Server framework |
| MongoDB + Mongoose | Database |
| JWT | Authentication |
| bcryptjs | Password hashing |
| dotenv | Environment config |
| cors | Cross-origin requests |

---

## Project Structure

```
server/
├── api/
│   └── index.js              # Vercel serverless entry point
├── server.js                 # Local dev entry point
├── loadEnv.js                # Loads .env before imports
├── vercel.json               # Vercel deployment config
├── db/
│   ├── connection.js         # MongoDB connection (cached for serverless)
│   └── models/
│       ├── AdminProfAccount.model.js
│       ├── StudentAccount.model.js
│       ├── Professor.model.js
│       ├── Student.model.js
│       ├── Course.model.js
│       └── Group.model.js
└── src/
    ├── routes/
    │   ├── auth.routes.js
    │   ├── account.routes.js
    │   ├── professor.routes.js
    │   ├── course.routes.js
    │   ├── student.routes.js
    │   ├── group.routes.js
    │   └── attendance.routes.js
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── account.controller.js
    │   ├── professor.controller.js
    │   ├── course.controller.js
    │   ├── student.controller.js
    │   ├── group.controller.js
    │   └── attendance.controller.js
    └── middleware/
        └── auth.middleware.js
```

---

## Local Development

```bash
cd server
npm install
cp .env.example .env    # fill in your values
npm run dev
```

Server runs at [http://localhost:5000](http://localhost:5000).

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret for signing tokens | `your_secret_key` |
| `JWT_EXPIRE` | Token expiry | `24h` |
| `CLIENT_URL` | Frontend URL for CORS | `https://edugate-attendance.vercel.app` |

---

## API Reference

### Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | ❌ | Login with email/username + password |
| GET | `/api/auth/verify` | ✅ | Verify JWT token |
| POST | `/api/auth/change-password` | ✅ | Change password |

### Accounts

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/api/accounts/admin-prof` | Admin | Get all admin/professor accounts |
| POST | `/api/accounts/admin-prof` | Admin | Create admin/professor account |
| DELETE | `/api/accounts/admin-prof/:id` | Admin | Delete account |
| GET | `/api/accounts/students` | Admin | Get all student accounts |
| POST | `/api/accounts/students` | Admin | Create student account |
| DELETE | `/api/accounts/students/:id` | Admin | Delete student account |

### Professors

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/api/professors` | Auth | Get all professors |
| GET | `/api/professors/active` | Auth | Get active professors |
| GET | `/api/professors/inactive` | Auth | Get inactive professors |
| GET | `/api/professors/account/:accountId` | Auth | Get professor by account ID |
| GET | `/api/professors/:id` | Auth | Get professor by ID |
| PUT | `/api/professors/:id/status` | Admin | Toggle active/inactive |
| POST | `/api/professors/:id/courses` | Admin/Doctor | Assign course |
| DELETE | `/api/professors/:id/courses/:code` | Admin/Doctor | Remove course |

### Courses

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/api/courses` | Auth | Get all courses |
| GET | `/api/courses/:code` | Auth | Get course by code |
| POST | `/api/courses` | Admin | Create course |
| PUT | `/api/courses/:code` | Admin | Update course |
| DELETE | `/api/courses/:code` | Admin | Delete course |

### Students

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/api/students` | Auth | Get all students |
| POST | `/api/students` | Admin/Doctor | Create student profile |
| GET | `/api/students/account/:accountId` | Auth | Get student by account ID |
| GET | `/api/students/course/:code` | Auth | Get students by course |
| GET | `/api/students/course/:code/group/:group` | Auth | Get students by course + group |
| GET | `/api/students/:id` | Auth | Get student by ID |
| GET | `/api/students/:id/courses` | Auth | Get student courses |
| POST | `/api/students/:id/courses` | Admin/Doctor | Enroll in course |
| DELETE | `/api/students/:id/courses/:code` | Admin/Doctor | Remove from course |

### Attendance

| Method | Path | Role | Description |
|---|---|---|---|
| PUT | `/api/attendance/:studentId/:courseIndex/:weekIndex` | Auth | Toggle week attendance |
| GET | `/api/attendance/stats/:studentId/:courseIndex` | Auth | Get attendance stats |
| POST | `/api/attendance/bulk` | Auth | Bulk update attendance |

### Groups

| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/api/groups` | Auth | Get all groups |
| GET | `/api/groups/course/:code` | Auth | Get groups by course |
| POST | `/api/groups` | Admin | Create group |
| PUT | `/api/groups/:id` | Admin | Update group |
| DELETE | `/api/groups/:id` | Admin | Delete group |

### Health

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server + DB health check |

---

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

---

## Roles

| Role | Value | Access |
|---|---|---|
| Admin | `Admin` | Full system access |
| Professor | `Doctor` | Own courses, attendance management |
| Student | `Student` | Own data only |

---

## Deploy to Vercel

### 1. Set up MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a database user
3. Whitelist `0.0.0.0/0` in Network Access
4. Copy the connection string

### 2. Deploy server

```bash
npm i -g vercel
cd server
vercel --prod
```

Or via Vercel Dashboard:
1. New Project → select repo → set **Root Directory** to `server`
2. Add environment variables in Vercel dashboard
3. Deploy

### 3. Set environment variables in Vercel

Go to your server project → **Settings → Environment Variables**:

```
MONGODB_URI     = mongodb+srv://...
JWT_SECRET      = your_long_random_secret
JWT_EXPIRE      = 24h
NODE_ENV        = production
CLIENT_URL      = https://edugate-attendance.vercel.app
```

### 4. Deploy client

See `client/README.md`. Set `REACT_APP_API_URL` to your server URL.

---

## CORS

Allowed origins:
- `http://localhost:3000`
- `http://localhost:3001`
- `https://edugate-attendance.vercel.app`
- Any `*.vercel.app` subdomain
- Value of `CLIENT_URL` env variable
