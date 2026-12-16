import mongoose from 'mongoose';

const missionSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    date: { type: String, required: true },
    subtitle: { type: String, required: true },
    status: { type: String, required: true, enum: ['upcoming', 'current', 'ongoing', 'completed'] },
    image: { type: String, default: '/src/img/mars-landing.jpg' },
    description: { type: String, required: true },
    stats: { type: Map, of: String },
    crew: [{
        name: String,
        role: String,
        initials: String
    }],
    userEmail: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Mission', missionSchema);
