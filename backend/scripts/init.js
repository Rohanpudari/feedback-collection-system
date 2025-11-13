const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const FormVersion = require('../models/FormVersion');

dotenv.config();

const initDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/feedback-system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Create default admin user if it doesn't exist
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: adminPassword,
        role: 'admin'
      });
      console.log('✅ Default admin user created:', adminEmail);
      console.log('   Password:', adminPassword);
      console.log('   ⚠️  Please change the password after first login!');
    } else {
      console.log('ℹ️  Admin user already exists:', adminEmail);
    }

    // Create default form version if none exists
    const existingForm = await FormVersion.findOne({ isActive: true });
    if (!existingForm) {
      const defaultForm = await FormVersion.create({
        version: 1,
        questions: [
          {
            id: 'q1',
            type: 'text',
            label: 'What is your name?',
            required: true,
            placeholder: 'Enter your name'
          },
          {
            id: 'q2',
            type: 'textarea',
            label: 'Please provide your feedback',
            required: true,
            placeholder: 'Share your thoughts...'
          },
          {
            id: 'q3',
            type: 'select',
            label: 'How would you rate your experience?',
            required: false,
            options: ['Excellent', 'Good', 'Average', 'Poor']
          }
        ],
        isActive: true,
        createdBy: admin._id
      });
      console.log('✅ Default form version created (Version 1)');
    } else {
      console.log('ℹ️  Active form version already exists');
    }

    console.log('\n✅ Database initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
};

initDatabase();

