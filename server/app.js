import express from 'express';
import cors from 'cors';
import path from 'path';
import employeeRoutes from './routes/employeeRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

// Configure CORS
app.use(cors({
  origin: '*', // Allows access from any client, restrict to frontend client in production
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static route to access profile photos upload folder
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes mount
app.use('/api/employees', employeeRoutes);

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
