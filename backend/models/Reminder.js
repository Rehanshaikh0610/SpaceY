import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
    userEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    nickname: {
        type: String,
        required: true
    },
    eventName: {
        type: String,
        required: true
    },
    eventDate: {
        type: String,
        required: true
    },
    reminderType: {
        type: String,
        enum: ['event', 'daily'],
        default: 'event'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('Reminder', reminderSchema);
