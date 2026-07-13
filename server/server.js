import app from './app.js';
import connectDB from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Initialize Database connection
await connectDB();

const server = app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(` Employee Management MERN Backend Started `);
  console.log(` Port: ${PORT}`);
  console.log(` Local Server: http://localhost:${PORT}`);
  console.log(`===============================================`);
});

// Graceful termination hooks
const handleExit = () => {
  console.log('Received shutdown signal, terminating server gracefully...');
  server.close(() => {
    console.log('Express HTTP server shutdown completed.');
    process.exit(0);
  });
};

process.on('SIGINT', handleExit);
process.on('SIGTERM', handleExit);
