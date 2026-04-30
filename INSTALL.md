# 📦 EduGate Installation Guide

Complete step-by-step installation instructions for the EduGate system.

## System Requirements

### Minimum Requirements
- **OS**: Windows 10/11, macOS 10.14+, or Linux (Ubuntu 18.04+)
- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 2GB free space
- **Node.js**: v14.0.0 or higher
- **MongoDB**: v4.4 or higher
- **npm**: v6.0.0 or higher

### Software Prerequisites
- Node.js and npm
- MongoDB (local installation or Atlas account)
- Git (optional, for cloning)
- Code editor (VS Code recommended)

## Installation Steps

### Step 1: Install Node.js

#### Windows
1. Download from https://nodejs.org/
2. Run the installer
3. Verify installation:
```bash
node --version
npm --version
```

#### macOS
```bash
# Using Homebrew
brew install node

# Verify
node --version
npm --version
```

#### Linux (Ubuntu/Debian)
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

### Step 2: Install MongoDB

#### Windows
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" installation
4. Install as a Windows Service
5. Verify installation:
```bash
mongo --version
```

#### macOS
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify
mongo --version
```

#### Linux (Ubuntu/Debian)
```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify
mongo --version
```

#### Alternative: MongoDB Atlas (Cloud)
1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Create a database user
4. Whitelist your IP address
5. Get connection string
6. Use connection string in `.env` file

### Step 3: Clone/Download Project

#### Using Git
```bash
git clone <repository-url>
cd edugate
```

#### Or Download ZIP
1. Download project ZIP file
2. Extract to desired location
3. Open terminal in project directory

### Step 4: Install Dependencies

#### Backend Dependencies
```bash
cd server
npm install
```

This installs:
- express (^4.18.2)
- mongoose (^8.0.0)
- cors (^2.8.5)
- dotenv (^16.3.1)
- bcryptjs (^2.4.3)
- jsonwebtoken (^9.0.2)
- express-validator (^7.0.1)
- nodemon (^3.0.1) - dev dependency

#### Frontend Dependencies
```bash
cd ../client
npm install
```

This installs:
- react (^18.2.0)
- react-dom (^18.2.0)
- react-router-dom (^6.22.3)
- axios (^1.6.8)
- sass (^1.72.0)
- And other dependencies from package.json

### Step 5: Configure Environment Variables

#### Backend Configuration

Create `server/.env`:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/edugate

# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/edugate?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_use_long_random_string
JWT_EXPIRE=24h

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

**Important Security Notes:**
- Change `JWT_SECRET` to a strong random string (at least 32 characters)
- Never commit `.env` file to version control
- Use different secrets for development and production

#### Frontend Configuration

Create `client/.env`:
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 6: Initialize Database

#### Start MongoDB Service

**Windows:**
```bash
net start MongoDB
```

**macOS:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

#### Verify MongoDB is Running

```bash
# Connect to MongoDB shell
mongo

# Or using mongosh (newer versions)
mongosh

# You should see MongoDB shell prompt
# Type 'exit' to quit
```

#### Seed the Database

```bash
cd server
npm run seed
```

Expected output:
```
🌱 Starting database seeding...
✅ Admin/Professor accounts created
✅ Professors created
✅ Courses created
✅ Groups created
✅ Student accounts created
✅ Students created
🎉 Database seeding completed successfully!

📊 Seeding Statistics:
   Admin/Prof Accounts: 4
   Professors: 2
   Courses: 8
   Groups: 4
   Student Accounts: 3
   Students: 3
```

### Step 7: Start the Application

#### Terminal 1: Start Backend Server

```bash
cd server
npm run dev
```

Expected output:
```
🚀 Server running on http://localhost:5000
✅ MongoDB Connected: localhost
```

#### Terminal 2: Start Frontend Application

```bash
cd client
npm start
```

Expected output:
```
Compiled successfully!

You can now view the_session_1 in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.1.x:3000
```

### Step 8: Verify Installation

1. **Backend Health Check**
   - Open browser: http://localhost:5000/api/health
   - Should see: `{"status":"OK","message":"EduGate API is running"}`

2. **Frontend Access**
   - Open browser: http://localhost:3000
   - Should redirect to login page

3. **Test Login**
   - Email: `john.smith@edugate.admin`
   - Password: `Admin123!`
   - Should successfully login and redirect to admin dashboard

## Troubleshooting

### MongoDB Connection Issues

**Error: "MongoServerError: connect ECONNREFUSED"**

Solution:
```bash
# Check if MongoDB is running
# Windows
sc query MongoDB

# macOS
brew services list | grep mongodb

# Linux
sudo systemctl status mongod

# Start MongoDB if not running
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

**Error: "Authentication failed"**

Solution:
- Check MongoDB connection string in `.env`
- Verify username and password
- Ensure IP is whitelisted (for Atlas)

### Port Already in Use

**Error: "Port 5000 is already in use"**

Solution:
```bash
# Find process using port 5000
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9

# Or change PORT in server/.env to 5001
```

**Error: "Port 3000 is already in use"**

Solution:
- Kill process using port 3000
- Or run on different port: `PORT=3001 npm start`

### npm Install Errors

**Error: "EACCES: permission denied"**

Solution:
```bash
# Don't use sudo with npm
# Fix npm permissions
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
export PATH=~/.npm-global/bin:$PATH
```

**Error: "Cannot find module"**

Solution:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Database Seeding Issues

**Error: "Seed script fails"**

Solution:
```bash
# Clear database manually
mongo edugate --eval "db.dropDatabase()"

# Or using mongosh
mongosh edugate --eval "db.dropDatabase()"

# Run seed again
npm run seed
```

### CORS Errors

**Error: "CORS policy: No 'Access-Control-Allow-Origin' header"**

Solution:
- Verify `CLIENT_URL` in `server/.env` matches frontend URL
- Restart backend server after changing `.env`
- Clear browser cache

### JWT Token Errors

**Error: "JsonWebTokenError: invalid signature"**

Solution:
- Ensure `JWT_SECRET` is set in `server/.env`
- Clear localStorage in browser
- Login again

## Post-Installation

### 1. Test All Features

- [ ] Login with admin account
- [ ] Login with professor account
- [ ] Login with student account
- [ ] Create new user accounts
- [ ] Create new courses
- [ ] Assign courses to professors
- [ ] Enroll students in courses
- [ ] Mark attendance
- [ ] View attendance statistics

### 2. Configure for Development

#### Install Development Tools

**VS Code Extensions:**
- ESLint
- Prettier
- MongoDB for VS Code
- Thunder Client (API testing)
- GitLens

**Browser Extensions:**
- React Developer Tools
- Redux DevTools (if using Redux)

#### Set Up Git Hooks (Optional)

```bash
npm install --save-dev husky lint-staged
npx husky install
```

### 3. Database Management

#### MongoDB Compass (GUI)

1. Download from https://www.mongodb.com/try/download/compass
2. Connect to `mongodb://localhost:27017`
3. Browse `edugate` database
4. View collections and documents

#### Backup Database

```bash
# Backup
mongodump --db edugate --out ./backup

# Restore
mongorestore --db edugate ./backup/edugate
```

## Next Steps

1. **Read Documentation**
   - [QUICK_START.md](QUICK_START.md) - Quick reference
   - [CLIENT_BACKEND_INTEGRATION.md](CLIENT_BACKEND_INTEGRATION.md) - Integration guide
   - [server/README.md](server/README.md) - API documentation

2. **Start Development**
   - Update components to use API
   - Follow [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)
   - Test each component after migration

3. **Customize**
   - Add your branding
   - Customize UI/UX
   - Add additional features

## Production Deployment

See separate deployment guide for:
- Heroku deployment
- Vercel deployment
- DigitalOcean deployment
- AWS deployment

## Support

If you encounter issues:
1. Check this troubleshooting section
2. Review server logs
3. Check browser console
4. Search error messages online
5. Open an issue on GitHub

## Uninstallation

To completely remove the application:

```bash
# Stop services
# Windows: net stop MongoDB
# macOS: brew services stop mongodb-community
# Linux: sudo systemctl stop mongod

# Remove project files
rm -rf edugate

# Remove database (optional)
mongo edugate --eval "db.dropDatabase()"

# Uninstall MongoDB (optional)
# Follow OS-specific uninstall instructions
```

---

Installation complete! 🎉 You're ready to start developing with EduGate.
