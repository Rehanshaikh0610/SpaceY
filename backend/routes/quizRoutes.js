import express from 'express';
import QuizScore from '../models/QuizScore.js';

const router = express.Router();

// 1. Save or Update Quiz Score
router.post('/score', async (req, res) => {
    const { userEmail, nickname, module, score, xp } = req.body;

    try {
        // Upsert: Find by user and module, update if exists, otherwise create
        const updatedScore = await QuizScore.findOneAndUpdate(
            { userEmail, module },
            { 
                nickname, 
                score, 
                xp, 
                timestamp: Date.now() 
            },
            { 
                upsert: true, 
                new: true,
                // Only update if the new score is higher or equal (optional logic)
                setDefaultsOnInsert: true 
            }
        );

        res.status(200).json({ message: 'Cosmic achievement recorded.', data: updatedScore });
    } catch (error) {
        console.error('Quiz Score Error:', error);
        res.status(500).json({ message: 'Failed to sync achievement with Orbital Station.' });
    }
});

// 2. Get Global Leaderboard (Top 10 by Total XP)
router.get('/leaderboard', async (req, res) => {
    try {
        const leaderboard = await QuizScore.aggregate([
            {
                $group: {
                    _id: "$userEmail",
                    nickname: { $first: "$nickname" },
                    totalXP: { $sum: "$xp" },
                    modulesCompleted: { $count: {} }
                }
            },
            { $sort: { totalXP: -1 } },
            { $limit: 10 }
        ]);

        res.status(200).json(leaderboard);
    } catch (error) {
        console.error('Leaderboard Error:', error);
        res.status(500).json({ message: 'Error fetching global rankings.' });
    }
});

export default router;
