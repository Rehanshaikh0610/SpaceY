import mongoose from 'mongoose';

const quizScoreSchema = new mongoose.Schema({
    userEmail: { type: String, required: true },
    nickname: { type: String, required: true },
    module: { type: String, required: true },
    score: { type: Number, required: true },
    xp: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now }
});

// Compound index to ensure one score per user per module
quizScoreSchema.index({ userEmail: 1, module: 1 }, { unique: true });

export default mongoose.model('QuizScore', quizScoreSchema);
