import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import missionRoutes from './routes/missionRoutes.js';
import quizRoutes from './routes/quizRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

if (!process.env.MONGO_URI) {
    console.error('Missing MONGO_URI in environment variables. Please add it to .env');
    process.exit(1);
}

if (!process.env.JWT_SECRET) {
    console.warn('Warning: JWT_SECRET is not set. Tokens will be insecure.');
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Simple request logger to help debug network / proxy issues
app.use((req, res, next) => {
    console.log(`Incoming request: ${req.method} ${req.originalUrl}`);
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/missions', missionRoutes);
app.use('/api/quiz', quizRoutes);

const startServer = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log('MongoDB SpaceY database connected successfully.');

        const PORT = 5000;
        app.listen(PORT, () => {
            console.log(`Backend Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('MongoDB connection failed:', err);
        process.exit(1);
    }
};

mongoose.connection.on('error', (err) => {
    console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.warn('Mongoose disconnected from MongoDB.');
});

startServer();
