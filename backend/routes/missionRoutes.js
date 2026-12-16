import express from 'express';
import Mission from '../models/Mission.js';
import Reminder from '../models/Reminder.js';

const router = express.Router();

// 1. Get all custom missions
router.get('/', async (req, res) => {
    try {
        const missions = await Mission.find().sort({ date: -1 });
        res.status(200).json(missions);
    } catch (error) {
        console.error('Fetch Missions Error:', error);
        res.status(500).json({ message: 'Error fetching custom missions' });
    }
});

// 2. Save a new custom mission
router.post('/add', async (req, res) => {
    const { id, name, date, subtitle, status, image, description, stats, crew, userEmail } = req.body;

    try {
        const newMission = new Mission({
            id, name, date, subtitle, status, image, description, stats, crew, userEmail
        });
        await newMission.save();
        res.status(201).json({ message: 'Mission log successfully encrypted and stored in DB.', mission: newMission });
    } catch (error) {
        console.error('Add Mission Error:', error);
        res.status(500).json({ message: 'Failed to record mission to central database.' });
    }
});

// 3. Get User Statistics for Progress Tracking
router.get('/stats/:email', async (req, res) => {
    const { email } = req.params;
    try {
        const missionCount = await Mission.countDocuments({ userEmail: email });
        const reminderCount = await Reminder.countDocuments({ userEmail: email });
        
        // Dynamic Rank Calculation
        let rank = "SPACE CADET";
        let level = 1;
        const totalActivity = missionCount + reminderCount;

        if (totalActivity >= 30) { rank = "STATION DIRECTOR"; level = 5; }
        else if (totalActivity >= 20) { rank = "COMMANDER"; level = 4; }
        else if (totalActivity >= 10) { rank = "SENIOR PILOT"; level = 3; }
        else if (totalActivity >= 5) { rank = "COSMONAUT"; level = 2; }

        res.status(200).json({
            missions: missionCount,
            reminders: reminderCount,
            rank,
            level,
            totalActivity
        });
    } catch (error) {
        console.error('Stats Error:', error);
        res.status(500).json({ message: 'Error calculating orbital progress' });
    }
});

export default router;
