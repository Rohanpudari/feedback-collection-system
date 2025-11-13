# Quick Fix: JWT_SECRET Error

## Problem
You're getting the error: **"etOrPrivateKey must have a value"** when trying to create a user.

## Solution
This error means the `JWT_SECRET` environment variable is not set. Follow these steps:

### Step 1: Create .env file
Create a file named `.env` in the `backend` directory.

### Step 2: Add Required Variables
Copy and paste this into your `.env` file (replace with the generated values below):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/feedback-system
JWT_SECRET=Ks7vDteQL912O7MQi8iGTw+UIUMFx0iEsBBnlqVBsrs=
JWT_EXPIRE=7d
ENCRYPTION_KEY=your-32-character-encryption-key-here
NODE_ENV=development
```

### Step 3: Generate Your Own Keys (Recommended)

**Generate JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Generate ENCRYPTION_KEY (32 characters):**
```bash
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

### Step 4: Restart Your Server
After creating the `.env` file, restart your backend server:
```bash
npm run dev
```

## What Changed
I've updated the code to:
1. ✅ Check for JWT_SECRET on server startup
2. ✅ Show a clear error message if it's missing
3. ✅ Provide better error handling

The server will now exit with a helpful error message if JWT_SECRET is not set, preventing this issue in the future.

## Example .env File
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/feedback-system
JWT_SECRET=your-generated-secret-key-here
JWT_EXPIRE=7d
ENCRYPTION_KEY=your-generated-32-char-hex-key-here
NODE_ENV=development
```

**⚠️ Important:** Never commit your `.env` file to git! It's already in `.gitignore`.

