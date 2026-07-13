import app from './src/app.js';
import dotenv from 'dotenv';
import db from './src/config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(` Employee Management Backend Server Started `);
  console.log(` Port: ${PORT}`);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(` Local URL: http://localhost:${PORT}`);
  console.log(`===============================================`);
});

// Handle graceful shutdown
const gracefulShutdown = () => {
  console.log('Shutting down server gracefully...');
  server.close(() => {
    console.log('HTTP server closed.');
    db.close((err) => {
      if (err) {
        console.error('Error closing SQLite database connection:', err.message);
      } else {
        console.log('SQLite database connection closed.');
      }
      process.exit(0);
    });
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
