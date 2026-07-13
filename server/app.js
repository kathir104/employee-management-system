import express from 'express';
import cors from 'cors';
import path from 'path';
import errorHandler from './middleware/errorHandler.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import deptRoutes from './routes/deptRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import dashRoutes from './routes/dashRoutes.js';

const app = express();

// Configure CORS
app.use(cors({
  origin: '*', // Allows access from any client, restrict to frontend client in production
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve profile uploads statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes mount
app.use('/api/auth', authRoutes);
app.use('/api/departments', deptRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/dashboard', dashRoutes);

// API Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    status: 'OK', 
    timestamp: new Date() 
  });
});

// Fallback route handler for unmatched endpoints
app.use((req, res, next) => {
  res.status(404).json({ 
    success: false, 
    message: 'Endpoint not found on the server' 
  });
});

// Centralized express error handler
app.use(errorHandler);

export default app;
