# 🎓 EduGate - Education Management System

A complete full-stack education management system with attendance tracking, course management, and role-based access control.

## 🌟 Features

- **Authentication & Authorization** - JWT-based auth with role-based access (Admin, Professor, Student)
- **User Management** - Manage admin, professor, and student accounts
- **Course Management** - Create and manage courses and subjects
- **Professor Management** - Assign courses, manage status
- **Student Enrollment** - Enroll students in courses
- **Attendance Tracking** - 14-week attendance system with statistics
- **Group Management** - Organize students into groups
- **QR Code Support** - Ready for QR-based attendance (future enhancement)

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
│              (Port 3000 - localhost)                     │
│  - Components (Admin, Professor, Student dashboards)    │
│  - API Service Layer (Axios)                            │
│  - Authentication Service                                │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ REST API (JWT Token)
                     │
┌────────────────────▼────────────────────────────────────┐
│              Express.js Backend API                      │
│              (Port 5000 - localhost)                     │
│  - Authentication (JWT)                                  │
│  - Role-based Authorization                              │
│  - RESTful Endpoints (37 routes)                        │
│  - Mongoose ODM                                          │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Mongoose
                     │
┌────────────────────▼────────────────────────────────────┐
│                  MongoDB Database                        │
│              (Port 27017 - localhost)                    │
│  - 6 Collections (Users, Courses, Attendance, etc.)     │
│  - Indexed for Performance                               │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js v14+
- MongoDB (local or Atlas)
- npm

### Installation

1. **Clone and Install**
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

2. **Configure Environment**

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/edugate
JWT_SECRET=your_super_secret_key_change_in_production
JWT_EXPIRE=24h
CLIENT_URL=http://localhost:3000
```

Create `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

3. **Start MongoDB**
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

4. **Seed Database**
```bash
cd server
npm run seed
```

5. **Run Application**

Terminal 1 (Backend):
```bash
cd server
npm run dev
```

Terminal 2 (Frontend):
```bash
cd client
npm start
```

6. **Login**

Open http://localhost:3000/login

**Admin:** `john.smith@edugate.admin` / `Admin123!`  
**Professor:** `sarah.johnson@edugate.edu` / `Professor123!`  
**Student:** `johndoe@example.com` / `securepassword123`

## 📁 Project Structure

```
edugate/
├── client/                          # React Frontend
│   ├── src/
│   │   ├── Components/             # React Components
│   │   │   ├── AdminHomePage/
│   │   │   ├── ProfessorHomePage/
│   │   │   ├── Login/
│   │   │   └── ...
│   │   ├── services/               # API Services
│   │   │   ├── api.js             # API Client
│   │   │   └── authService.js     # Auth Service
│   │   ├── hooks/                  # Custom Hooks
│   │   └── App.js
│   ├── public/
│   ├── package.json
│   └── .env
│
├── server/                          # Node.js Backend
│   ├── db/
│   │   ├── models/                 # Mongoose Models
│   │   │   ├── AdminProfAccount.model.js
│   │   │   ├── StudentAccount.model.js
│   │   │   ├── Professor.model.js
│   │   │   ├── Student.model.js
│   │   │   ├── Course.model.js
│   │   │   └── Group.model.js
│   │   └── connection.js           # MongoDB Connection
│   ├── src/
│   │   ├── controllers/            # Route Controllers
│   │   │   ├── auth.controller.js
│   │   │   ├── account.controller.js
│   │   │   ├── professor.controller.js
│   │   │   ├── course.controller.js
│   │   │   ├── student.controller.js
│   │   │   ├── attendance.controller.js
│   │   │   └── group.controller.js
│   │   ├── routes/                 # API Routes
│   │   │   ├── auth.routes.js
│   │   │   ├── account.routes.js
│   │   │   ├── professor.routes.js
│   │   │   ├── course.routes.js
│   │   │   ├── student.routes.js
│   │   │   ├── attendance.routes.js
│   │   │   └── group.routes.js
│   │   ├── middleware/             # Middleware
│   │   │   └── auth.middleware.js
│   │   └── utils/                  # Utilities
│   │       ├── seed.js
│   │       └── seedData.js
│   ├── server.js                   # Entry Point
│   ├── package.json
│   ├── .env
│   ├── README.md                   # API Documentation
│   └── SETUP.md                    # Setup Guide
│
└── Documentation/
    ├── README.md                    # This file
    ├── QUICK_START.md              # Quick start guide
    ├── PROJECT_SUMMARY.md          # Project overview
    ├── CLIENT_BACKEND_INTEGRATION.md  # Integration guide
    └── MIGRATION_CHECKLIST.md      # Migration checklist
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify JWT token
- `POST /api/auth/change-password` - Change password

### Accounts
- `GET /api/accounts/admin-prof` - Get all admin/professor accounts
- `POST /api/accounts/admin-prof` - Create account
- `PUT /api/accounts/admin-prof/:id` - Update account
- `DELETE /api/accounts/admin-prof/:id` - Delete account
- `GET /api/accounts/students` - Get all student accounts
- `POST /api/accounts/students` - Create student account

### Professors
- `GET /api/professors` - Get all professors
- `GET /api/professors/active` - Get active professors
- `PUT /api/professors/:id/status` - Update professor status
- `POST /api/professors/:id/courses` - Assign course to professor
- `DELETE /api/professors/:id/courses/:code` - Remove course

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:code` - Get course by code
- `POST /api/courses` - Create course
- `PUT /api/courses/:code` - Update course
- `DELETE /api/courses/:code` - Delete course

### Students
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student by ID
- `GET /api/students/:id/courses` - Get student's courses
- `POST /api/students/:id/courses` - Enroll student in course
- `DELETE /api/students/:id/courses/:code` - Remove course

### Attendance
- `PUT /api/attendance/:studentId/:courseIndex/:weekIndex` - Mark attendance
- `GET /api/attendance/stats/:studentId/:courseIndex` - Get attendance statistics
- `POST /api/attendance/bulk` - Bulk update attendance

### Groups
- `GET /api/groups` - Get all groups
- `POST /api/groups` - Create group
- `PUT /api/groups/:id` - Update group
- `DELETE /api/groups/:id` - Delete group

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **cors** - CORS middleware

### Frontend
- **React** - UI library
- **React Router** - Routing
- **Axios** - HTTP client
- **SCSS** - Styling
- **React Hooks** - State management

## 🔐 Security Features

- **Password Hashing** - bcrypt with 10 rounds
- **JWT Tokens** - Signed tokens with 24h expiration
- **Role-Based Access** - Admin, Doctor, Student roles
- **Protected Routes** - Authentication required
- **CORS Protection** - Configured allowed origins
- **Input Validation** - Server-side validation
- **SQL Injection Prevention** - Mongoose parameterized queries

## 📊 Database Models

### AdminProfAccount
```javascript
{
  name: String,
  username: String (unique),
  email: String (unique),
  phoneNumber: String,
  password: String (hashed),
  role: "Admin" | "Doctor"
}
```

### Student
```javascript
{
  studentname: String,
  accountId: ObjectId,
  courses: [{
    coursename: String,
    code: String,
    group: String
  }],
  studentAttend: [[Boolean]]  // 2D array: courses × 14 weeks
}
```

### Professor
```javascript
{
  name: String,
  accountId: ObjectId,
  isActive: Boolean,
  courses: [{
    coursename: String,
    code: String,
    group: String
  }]
}
```

## 📚 Documentation

- **[QUICK_START.md](QUICK_START.md)** - Get started in 5 minutes
- **[server/README.md](server/README.md)** - Complete API documentation
- **[server/SETUP.md](server/SETUP.md)** - Detailed setup instructions
- **[CLIENT_BACKEND_INTEGRATION.md](CLIENT_BACKEND_INTEGRATION.md)** - Integration guide
- **[MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)** - Component migration checklist
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Project overview

## 🧪 Testing

### Manual Testing
1. Use Postman/Thunder Client for API testing
2. Test all CRUD operations
3. Verify authentication flow
4. Check role-based access

### Test Accounts
See `QUICK_START.md` for complete list of test credentials

## 🚢 Deployment

### Backend (Node.js)
- Deploy to Heroku, Railway, or DigitalOcean
- Use MongoDB Atlas for database
- Set environment variables
- Enable HTTPS

### Frontend (React)
- Deploy to Vercel, Netlify, or similar
- Update `REACT_APP_API_URL` to production API
- Build: `npm run build`

### Environment Variables
- Use production-specific `.env` files
- Set strong `JWT_SECRET`
- Configure CORS for production domain

## 🔧 Development

### Running Tests
```bash
# Backend tests (when implemented)
cd server
npm test

# Frontend tests
cd client
npm test
```

### Code Style
- ESLint for JavaScript
- Prettier for formatting
- Follow Airbnb style guide

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- React documentation
- Express.js documentation
- MongoDB documentation
- JWT.io

## 📞 Support

For issues and questions:
- Check documentation files
- Review server logs
- Check browser console
- Open an issue on GitHub

## 🗺️ Roadmap

- [ ] Email notifications
- [ ] Real-time updates (WebSockets)
- [ ] QR code attendance scanning
- [ ] Analytics dashboard
- [ ] Export reports (PDF, Excel)
- [ ] Mobile app (React Native)
- [ ] File uploads (assignments, materials)
- [ ] Calendar integration
- [ ] Automated testing
- [ ] Performance monitoring

## 📈 Project Status

✅ **Complete** - Backend API fully implemented  
✅ **Complete** - Database models and seeding  
✅ **Complete** - Authentication system  
✅ **Complete** - API service layer  
🔄 **In Progress** - Client component migration  
⏳ **Planned** - Advanced features

---

Made with ❤️ for education
