import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/ems';
    console.log(`Attempting to connect to MongoDB...`);
    const conn = await mongoose.connect(connStr);
    console.log(`===============================================`);
    console.log(` MongoDB Connected Successfully!`);
    console.log(` Host: ${conn.connection.host}`);
    console.log(` Database: ${conn.connection.name}`);
    console.log(`===============================================`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error(`Please make sure your MongoDB instance is running, or specify a valid MONGODB_URI in your server/.env file.`);
    process.exit(1);
  }
};

export default connectDB;
