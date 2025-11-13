# Feedback Collection System

A comprehensive web-based feedback management system that allows users to submit feedback through customizable forms and provides administrators with analytics, notifications, and export options.

## Features

### User Features
- ✅ Simple, user-friendly feedback submission form
- ✅ Secure user authentication (Login/Signup)
- ✅ Real-time form validation and submission
- ✅ Notification/confirmation message after submission
- ✅ View personal feedback history

### Admin Features
- ✅ Admin dashboard with feedback analytics
- ✅ Feedback list with filtering (by date, user, rating, status, etc.)
- ✅ Download/export feedback data (CSV or PDF)
- ✅ Ability to edit or delete inappropriate feedback
- ✅ Version control for forms (admin can update form questions)
- ✅ Visual analytics (charts showing feedback trends)
- ✅ Feedback history tracking

### System Features
- ✅ Secure authentication using JWT
- ✅ Data encryption for stored feedback
- ✅ Automated on-screen notifications for new feedback
- ✅ Responsive design (mobile + desktop)
- ✅ Integration-ready backend APIs

## Tech Stack

- **Frontend:** React 18, Vite, Chart.js, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT + bcrypt
- **Visualization:** Chart.js
- **Styling:** CSS3 with CSS Variables

## Project Structure

```
feedback-collection-system/
├── backend/
│   ├── models/          # MongoDB models (User, Feedback, FormVersion)
│   ├── routes/          # API routes (auth, feedback, admin, forms)
│   ├── middleware/      # Authentication middleware
│   ├── server.js        # Express server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context (Auth)
│   │   └── App.jsx      # Main app component
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/feedback-system
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
ENCRYPTION_KEY=your-32-character-encryption-key-here
NODE_ENV=development
```

**Important:** Replace the placeholder values with your own:
- `JWT_SECRET`: A random secret string for JWT token signing
- `ENCRYPTION_KEY`: A 32-character string for data encryption
- `MONGODB_URI`: Your MongoDB connection string

4. Start the backend server:
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional):
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### Initial Setup

1. **Create an Admin User:**
   - Sign up through the frontend (first user will be a regular user)
   - To make a user admin, you need to manually update the database:
   ```javascript
   // In MongoDB shell or MongoDB Compass
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { role: "admin" } }
   )
   ```

2. **Create Initial Form Version:**
   - Login as admin
   - Navigate to "Form Versions" in the admin panel
   - Click "Create New Version"
   - Add questions and save

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Feedback
- `POST /api/feedback` - Submit feedback (protected)
- `GET /api/feedback` - Get user's feedback (protected)
- `GET /api/feedback/:id` - Get single feedback (protected)

### Forms
- `GET /api/forms/active` - Get active form version (public)
- `GET /api/forms` - Get all form versions (admin)
- `POST /api/forms` - Create new form version (admin)
- `PUT /api/forms/:id` - Update form version (admin)
- `DELETE /api/forms/:id` - Delete form version (admin)

### Admin
- `GET /api/admin/analytics` - Get analytics data (admin)
- `GET /api/admin/feedback` - Get all feedback with filters (admin)
- `PUT /api/admin/feedback/:id` - Update feedback (admin)
- `DELETE /api/admin/feedback/:id` - Delete feedback (admin)
- `GET /api/admin/export/csv` - Export feedback as CSV (admin)
- `GET /api/admin/export/pdf` - Export feedback as PDF (admin)
- `GET /api/admin/users` - Get all users (admin)

## Deployment

### Backend Deployment (Render)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set build command: `cd backend && npm install`
4. Set start command: `cd backend && npm start`
5. Add environment variables in Render dashboard
6. Deploy!

### Frontend Deployment (GitHub Pages)

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Configure `vite.config.js` for GitHub Pages:
```javascript
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
})
```

3. Deploy the `dist` folder to GitHub Pages

### Environment Variables for Production

Make sure to set all environment variables in your hosting platform:
- Backend: All variables from `.env`
- Frontend: `VITE_API_URL` pointing to your deployed backend URL

## Security Features

- **JWT Authentication:** Secure token-based authentication
- **Password Hashing:** bcrypt with salt rounds
- **Data Encryption:** AES-256 encryption for sensitive feedback data
- **Protected Routes:** Middleware to protect admin routes
- **Input Validation:** Server-side validation for all inputs

## Usage Guide

### For Users
1. Sign up or login to your account
2. Navigate to "Submit Feedback"
3. Fill out the form and submit
4. View your feedback history in the Dashboard

### For Administrators
1. Login with admin account
2. Access Admin Dashboard for analytics
3. Manage feedback in "Manage Feedback" section
4. Create/update form versions in "Form Versions"
5. Export feedback data as CSV or PDF

## Development

### Running in Development Mode

1. Start MongoDB locally or use MongoDB Atlas
2. Start backend: `cd backend && npm run dev`
3. Start frontend: `cd frontend && npm run dev`

### Building for Production

**Backend:**
```bash
cd backend
npm install --production
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
# Output will be in frontend/dist/
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally, or
- Check your MongoDB Atlas connection string
- Verify network access in MongoDB Atlas if using cloud

### CORS Issues
- Ensure backend CORS is configured correctly
- Check that frontend API URL matches backend URL

### Authentication Issues
- Clear browser localStorage
- Check JWT_SECRET is set correctly
- Verify token expiration settings

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open an issue on the GitHub repository.

