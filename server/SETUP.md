# EduGate Backend Setup Guide

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation Steps

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the server directory:

```env
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/edugate

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=24h

# CORS
CLIENT_URL=http://localhost:3000
```

**Important**: Change `JWT_SECRET` to a strong random string in production!

### 3. Start MongoDB

If using local MongoDB:

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

Or use MongoDB Atlas (cloud):
- Create a free cluster at https://www.mongodb.com/cloud/atlas
- Get your connection string
- Update `MONGODB_URI` in `.env`

### 4. Seed the Database

Populate the database with initial data:

```bash
npm run seed
```

This will create:
- 2 Admin accounts
- 2 Professor accounts (with professor profiles)
- 3 Student accounts (with student profiles)
- 8 Courses
- 4 Groups
- Sample attendance data

### 5. Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will run on `http://localhost:5000`

## Default Login Credentials

### Admin Accounts
1. **Admin John Smith**
   - Email: `john.smith@edugate.admin`
   - Password: `Admin123!`

2. **Admin Lisa Wilson**
   - Email: `lisa.wilson@edugate.admin`
   - Password: `Admin456!`

### Professor Accounts
1. **Dr. Sarah Johnson**
   - Email: `sarah.johnson@edugate.edu`
   - Password: `Professor123!`

2. **Prof. Michael Chen**
   - Email: `michael.chen@edugate.edu`
   - Password: `Professor456!`

### Student Accounts
1. **John Adam Doe**
   - Email: `johndoe@example.com`
   - Password: `securepassword123`

2. **Jane Elizabeth Smith**
   - Email: `janesmith@example.com`
   - Password: `strongpassword456`

3. **Michael David Johnson**
   - Email: `mjohnson@example.com`
   - Password: `michael@password`

## Testing the API

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Login Test
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"emailOrUsername":"john.smith@edugate.admin","password":"Admin123!"}'
```

### Get All Courses (requires authentication)
```bash
curl http://localhost:5000/api/courses \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Verify network connectivity (for cloud MongoDB)

### Port Already in Use
- Change `PORT` in `.env` to a different port
- Or kill the process using port 5000:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # macOS/Linux
  lsof -ti:5000 | xargs kill -9
  ```

### JWT Token Errors
- Ensure `JWT_SECRET` is set in `.env`
- Check token format in Authorization header: `Bearer <token>`

### Seed Script Fails
- Ensure MongoDB is running and accessible
- Check database permissions
- Try clearing the database manually:
  ```bash
  mongo edugate --eval "db.dropDatabase()"
  ```

## Next Steps

1. **Update Client Configuration**
   - Set `REACT_APP_API_URL=http://localhost:5000/api` in `client/.env`

2. **Test Integration**
   - Start both server and client
   - Try logging in from the client application

3. **Production Deployment**
   - Use environment-specific `.env` files
   - Enable HTTPS
   - Set strong `JWT_SECRET`
   - Configure proper CORS settings
   - Use MongoDB Atlas or managed database
   - Set up monitoring and logging

## API Documentation

Full API documentation is available in `README.md`

## Support

For issues or questions, check:
- Server logs in the console
- MongoDB logs
- Network tab in browser DevTools (for client-side issues)
