require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const connectDB = require('../config/db');

const seedAdmin = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('Please set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
    process.exit(1);
  }

  try {
    const existing = await Admin.findOne({ email });
    if (existing) {
      console.log(`Admin already exists: ${email}`);
    } else {
      await Admin.create({ name: 'VJ Visuals Admin', email, password });
      console.log(`Admin created successfully: ${email}`);
    }
  } catch (error) {
    console.error(`Seed error: ${error.message}`);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedAdmin();