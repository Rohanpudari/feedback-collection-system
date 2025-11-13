# Quick Setup Guide

## Prerequisites
- Node.js (v16+) installed
- MongoDB running locally or MongoDB Atlas account

## Step-by-Step Setup

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
# Copy the example and fill in your values
cp .env.example .env

# Edit .env file with your configuration:
# - MONGODB_URI: Your MongoDB connection string
# - JWT_SECRET: A random secret (e.g., use: openssl rand -base64 32)
# - ENCRYPTION_KEY: A 32-character string for encryption
```

**Generate secure keys:**
```bash
# Generate JWT_SECRET (on Linux/Mac)
openssl rand -base64 32

# Generate ENCRYPTION_KEY (32 characters)
# You can use any 32-character string, or generate one:
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

### 2. Initialize Database

```bash
# Run initialization script to create admin user and default form
npm run init
```

This will create:
- Default admin user: `admin@example.com` / `admin123`
- Default form version with sample questions

**⚠️ Important:** Change the admin password after first login!

### 3. Start Backend Server

```bash
# Development mode (auto-reload)
npm run dev

# Or production mode
npm start
```

Backend will run on `http://localhost:5000`

### 4. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Create .env file (optional)
# VITE_API_URL=http://localhost:5000/api
```

### 5. Start Frontend Server

```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## First Login

1. Open `http://localhost:3000` in your browser
2. Login with:
   - Email: `admin@example.com`
   - Password: `admin123`
3. **Change the password immediately!**
4. Navigate to "Form Versions" to customize the feedback form
5. Start collecting feedback!

## Creating Additional Admin Users

To create more admin users, you can:

1. Sign up normally through the frontend
2. Update the user role in MongoDB:
```javascript
// In MongoDB shell or MongoDB Compass
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` (local) or check Atlas connection string
- Verify connection string format: `mongodb://localhost:27017/feedback-system`

### Port Already in Use
- Backend: Change `PORT` in `.env` file
- Frontend: Change port in `vite.config.js`

### CORS Errors
- Ensure backend is running before starting frontend
- Check that `VITE_API_URL` matches your backend URL

## Production Deployment

See the main README.md for deployment instructions to Render (backend) and GitHub Pages (frontend).

