# EduGate — Server

Node.js/Express backend API for the EduGate smart attendance management system.

## Tech Stack

- **Node.js** + **Express.js** — Server framework
- **MongoDB** + **Mongoose** — Database
- **JWT** — Authentication
- **bcryptjs** — Password hashing
- **dotenv** — Environment config

## Project Structure

```
server/
├── server.js              # Entry point
├── vercel.json            # Vercel deployment config
├── .env.example           # Environment variable template
├── db/
│   └── connection.js      # MongoDB connection
└── src/
    ├── routes/            # Express route handlers
    │   ├── auth.routes.js
    │   ├── account.routes.js
    │   ├── professor.routes.js
    │   ├── course.routes.js
    │   ├── student.routes.js
    │   ├── group.routes.js
    │   └── attendance.routes.js
    ├── models/            # Mongoose models
    ├── controllers/       # Route logic
    └── middleware/        # Auth middleware
```

## Local Development

```bash
cd server
npm install
cp .env.example .env      # fill in your values
npm run dev
```

Server runs at [http://localhost:5000](http://localhost:5000).

## Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | MongoDB connection string (Atlas recommended) |
| `JWT_SECRET` | Long random secret for signing tokens |
| `JWT_EXPIRE` | Token expiry e.g. `24h` |
| `CLIENT_URL` | Frontend URL for CORS (e.g. `https://your-app.vercel.app`) |

## API Endpoints

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/verify` | Verify token |

### Accounts
| Method | Path | Description |
|---|---|---|
| GET | `/api/accounts/admin-prof` | All admin/prof accounts |
| POST | `/api/accounts/admin-prof` | Create account |
| DELETE | `/api/accounts/admin-prof/:id` | Delete account |
| GET | `/api/accounts/students` | All student accounts |
| POST | `/api/accounts/students` | Create student account |
| DELETE | `/api/accounts/students/:id` | Delete student account |

### Professors
| Method | Path | Description |
|---|---|---|
| GET | `/api/professors` | All professors |
| PUT | `/api/professors/:id/status` | Toggle active status |
| POST | `/api/professors/:id/courses` | Assign course |
| DELETE | `/api/professors/:id/courses/:code` | Remove course |

### Courses
| Method | Path | Description |
|---|---|---|
| GET | `/api/courses` | All courses |
| POST | `/api/courses` | Create course |
| DELETE | `/api/courses/:code` | Delete course |

### Students
| Method | Path | Description |
|---|---|---|
| GET | `/api/students` | All students |
| POST | `/api/students/:id/courses` | Enroll in course |
| DELETE | `/api/students/:id/courses/:code` | Remove from course |

### Attendance
| Method | Path | Description |
|---|---|---|
| PUT | `/api/attendance/:studentId/:courseIndex/:weekIndex` | Toggle week attendance |

### Groups
| Method | Path | Description |
|---|---|---|
| GET | `/api/groups` | All groups |
| DELETE | `/api/groups/:id` | Delete group |

### Health
| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server health check |

## Deploy to Vercel

### Prerequisites

- MongoDB Atlas cluster (free tier works)
- Vercel account

### Steps

#### 1. Deploy the server first

```bash
npm i -g vercel
cd server
vercel
```

Or via Vercel Dashboard:
1. New Project → select repo → set **Root Directory** to `server`
2. Add environment variables (from `.env.example`)
3. Deploy

Note your server URL: `https://your-server.vercel.app`

#### 2. Deploy the client

See `client/README.md`. Set `REACT_APP_API_URL` to your server URL.

#### 3. Update CORS

In Vercel server project settings, set:
```
CLIENT_URL=https://your-client.vercel.app
```

Then redeploy the server.

## Authentication

All protected routes require:
```
Authorization: Bearer <jwt_token>
```

## Roles

| Role | Access |
|---|---|
| Admin | Full access |
| Doctor | Professor features, attendance |
| Student | Own data only |
