# 🚀 EduGate Quick Start Guide

Get your EduGate system up and running in 5 minutes!

## Prerequisites

- Node.js (v14+)
- MongoDB (local or Atlas)
- npm

## Step 1: Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

## Step 2: Configure Environment

### Server Configuration

Create `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/edugate
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=24h
CLIENT_URL=http://localhost:3000
```

### Client Configuration

Create `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Step 3: Start MongoDB

**Local MongoDB:**
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

**Or use MongoDB Atlas** (cloud):
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get connection string
- Update `MONGODB_URI` in `server/.env`

## Step 4: Seed Database

```bash
cd server
npm run seed
```

This creates sample data including admin, professor, and student accounts.

## Step 5: Start the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

## Step 6: Login

Open http://localhost:3000/login

### Test Accounts

**Admin:**
- Email: `john.smith@edugate.admin`
- Password: `Admin123!`

**Professor:**
- Email: `sarah.johnson@edugate.edu`
- Password: `Professor123!`

**Student:**
- Email: `johndoe@example.com`
- Password: `securepassword123`

## 🎉 You're Ready!

The system is now running with:
- ✅ Backend API on http://localhost:5000
- ✅ Frontend on http://localhost:3000
- ✅ MongoDB database with sample data
- ✅ JWT authentication
- ✅ Role-based access control

## What's Next?

1. **Explore the Admin Dashboard** - Manage users, courses, and professors
2. **Try Professor Features** - View courses, track attendance
3. **Check Student Portal** - View enrolled courses and attendance
4. **Read Full Documentation** - See `CLIENT_BACKEND_INTEGRATION.md`

## Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
mongo --version

# Start MongoDB service
# Windows: net start MongoDB
# macOS/Linux: sudo systemctl start mongod
```

### Port Already in Use
```bash
# Change PORT in server/.env to 5001 or another available port
```

### CORS Errors
- Verify `CLIENT_URL` in `server/.env` matches your client URL
- Restart the server after changing `.env`

### Login Not Working
- Check server logs for errors
- Verify database was seeded: `npm run seed`
- Check browser console for errors

## Project Structure

```
edugate/
├── client/                 # React frontend
│   ├── src/
│   │   ├── Components/    # React components
│   │   ├── services/      # API services
│   │   │   ├── api.js     # API client
│   │   │   └── authService.js
│   │   └── App.js
│   └── .env               # Client config
│
├── server/                # Node.js backend
│   ├── db/
│   │   ├── models/       # Mongoose models
│   │   └── connection.js
│   ├── src/
│   │   ├── controllers/  # Route handlers
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth middleware
│   │   └── utils/        # Utilities & seed
│   ├── server.js         # Entry point
│   └── .env              # Server config
│
└── Documentation files
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/verify` - Verify token
- `POST /api/auth/change-password` - Change password

### Accounts
- `GET /api/accounts/admin-prof` - Get admin/prof accounts
- `GET /api/accounts/students` - Get student accounts
- `POST /api/accounts/admin-prof` - Create account
- `PUT /api/accounts/admin-prof/:id` - Update account
- `DELETE /api/accounts/admin-prof/:id` - Delete account

### Professors
- `GET /api/professors` - Get all professors
- `POST /api/professors/:id/courses` - Assign course
- `PUT /api/professors/:id/status` - Update status

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course
- `PUT /api/courses/:code` - Update course
- `DELETE /api/courses/:code` - Delete course

### Students
- `GET /api/students` - Get all students
- `POST /api/students/:id/courses` - Enroll in course
- `GET /api/students/:id/courses` - Get student courses

### Attendance
- `PUT /api/attendance/:studentId/:courseIndex/:weekIndex` - Mark attendance
- `GET /api/attendance/stats/:studentId/:courseIndex` - Get stats
- `POST /api/attendance/bulk` - Bulk update

### Groups
- `GET /api/groups` - Get all groups
- `POST /api/groups` - Create group

## Need Help?

- 📖 Full API docs: `server/README.md`
- 🔧 Setup guide: `server/SETUP.md`
- 🔗 Integration guide: `CLIENT_BACKEND_INTEGRATION.md`
- 💻 Check server logs for errors
- 🌐 Check browser console for client errors

## Development Tips

1. **Use Postman or Thunder Client** to test API endpoints
2. **Check MongoDB Compass** to view database contents
3. **Enable React DevTools** for component debugging
4. **Monitor server logs** for backend issues
5. **Use browser Network tab** to debug API calls

Happy coding! 🎓
