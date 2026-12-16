import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from '../backend/routes/auth.js';
import missionRoutes from '../backend/routes/missionRoutes.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/missions', missionRoutes);

// Connect to MongoDB
if (process.env.MONGO_URI) {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => console.log('MongoDB Connected via Serverless'))
        .catch(err => console.error('MongoDB Error:', err));
}

// Export the app for Vercel
export default app;
