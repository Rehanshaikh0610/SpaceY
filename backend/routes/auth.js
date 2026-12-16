import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import PDFDocument from 'pdfkit';
import axios from 'axios';
import User from '../models/User.js';
import OTP from '../models/OTP.js';
import Reminder from '../models/Reminder.js';
import dotenv from 'dotenv';

dotenv.config();
const router = express.Router();

const getTransporter = () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error("Missing Email Credentials in Environment Variables");
    }
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// 1. Send OTP for Registration
router.post('/send-otp', async (req, res) => {
    const { email } = req.body;
    
    if (!email || !email.includes('@')) {
        return res.status(400).json({ message: 'A valid email address is required to transmit OTP.' });
    }

    try {
        const emailLower = email.toLowerCase();
        const existingUser = await User.findOne({ email: emailLower });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const otpCode = generateOTP();

        // Delete any existing OTP for this email
        await OTP.deleteMany({ email: emailLower });

        // Save new OTP
        const newOTP = new OTP({ email: emailLower, code: otpCode });
        await newOTP.save();

        // Send Email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'SpaceY - Email Verification',
            html: `
                <div style="font-family: Arial, sans-serif; background-color: #0b132b; color: #ffffff; padding: 30px; border-radius: 10px;">
                    <h2 style="color: #00d2ff;">Welcome to SpaceY</h2>
                    <p>Your verification code is:</p>
                    <h1 style="color: #00ff9d; letter-spacing: 5px;">${otpCode}</h1>
                    <p>Enter this code to complete your registration. This code will expire in 10 minutes.</p>
                </div>
            `
        };

        const transporter = getTransporter();
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'OTP sent to email successfully' });
    } catch (error) {
        console.error('Send OTP Error:', error.message);
        res.status(500).json({ message: 'Error sending OTP: ' + error.message });
    }
});

// 2. Verify OTP and Register User
router.post('/register', async (req, res) => {
    const { fullName, nickname, email, password, dob, otp } = req.body;

    if (!fullName || !nickname || !email || !password || !dob || !otp) {
        return res.status(400).json({ message: 'Incomplete telemetry data. All fields are required for registration.' });
    }

    const emailLower = email.toLowerCase();
    const trimmedOTP = otp.toString().trim();

    try {
        const otpRecord = await OTP.findOne({ email: emailLower });
        
        if (!otpRecord || otpRecord.code !== trimmedOTP) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            fullName,
            nickname,
            email: emailLower,
            password: hashedPassword,
            dob,
            isVerified: true
        });

        await newUser.save();
        await OTP.deleteMany({ email: emailLower }); // clear the OTP

        const token = jwt.sign({ id: newUser._id, nickname: newUser.nickname }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({ 
            message: 'User registered successfully', 
            token, 
            nickname: newUser.nickname 
        });
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
});


// 3. User Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required for orbital authentication.' });
    }

    try {
        const emailLower = email.toLowerCase();
        const user = await User.findOne({ email: emailLower });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id, nickname: user.nickname }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(200).json({ 
            message: 'Logged in successfully', 
            token, 
            nickname: user.nickname 
        });

    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// 4. Set Event Reminder & Send PDF Email
router.post('/remind', async (req, res) => {
    const { email, nickname, eventName, eventDate, eventDescription, eventImage, reminderType } = req.body;

    if (!email || !eventName || !eventDate) {
        return res.status(400).json({ message: 'Missing mission parameters (Email, Name, or Date).' });
    }

    const emailLower = email.toLowerCase();

    try {
        // 1. Generate PDF in memory
        const doc = new PDFDocument({ margin: 50 });
        let buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        
        const pdfBufferPromise = new Promise((resolve) => {
            doc.on('end', () => {
                resolve(Buffer.concat(buffers));
            });
        });

        // Background / Header
        doc.rect(0, 0, 612, 120).fill('#050a18'); 
        doc.fontSize(30).fillColor('#00d2ff').text('MISSION CERTIFICATE', 50, 45, { align: 'center', characterSpacing: 2 });
        doc.moveDown(4);

        // Mission Image
        if (eventImage && eventImage.startsWith('http')) {
            try {
                const response = await axios.get(eventImage, { responseType: 'arraybuffer' });
                const imageBuffer = Buffer.from(response.data);
                doc.image(imageBuffer, 150, 130, { width: 300, align: 'center' });
                doc.moveDown(18);
            } catch (imgError) {
                console.error("PDF Image Fetch Failed:", imgError);
                doc.moveDown(5);
            }
        } else {
            doc.moveDown(5);
        }

        // Mission Content
        doc.fontSize(22).fillColor('#00d2ff').text(eventName.toUpperCase(), { align: 'center' });
        doc.fontSize(10).fillColor('#888').text(`ORBITAL DATE: ${eventDate}`, { align: 'center' });
        doc.moveDown(2);

        doc.fontSize(14).fillColor('#ffffff').text(`Greetings, Explorer ${nickname}!`, { align: 'center' });
        doc.moveDown();

        doc.fontSize(10).fillColor('#00d2ff').text('MISSION BRIEFING:', { underline: true });
        doc.fontSize(11).fillColor('#ffffff').text(eventDescription || 'No additional mission parameters provided.', { align: 'justify', lineGap: 3 });
        
        doc.moveDown(3);
        doc.rect(50, doc.y, 500, 1).fill('#00d2ff'); 
        doc.moveDown();
        
        doc.fontSize(8).fillColor('#444').text(`Satellite ID: ${email}`, { align: 'center' });
        doc.text(`Generated by SpaceY Orbital Link - Timestamp: ${new Date().toLocaleString()}`, { align: 'center' });
        
        doc.end();

        const pdfBuffer = await pdfBufferPromise;

        // 2. Save to Database
        const newReminder = new Reminder({
            userEmail: emailLower,
            nickname,
            eventName,
            eventDate,
            reminderType: reminderType || 'event'
        });
        await newReminder.save();

        // 3. Send Email with Attachment
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: emailLower,
            subject: `SpaceY Reminder: ${eventName}`,
            html: `
                <div style="font-family: Arial, sans-serif; background-color: #050a18; color: #ffffff; padding: 40px; border-radius: 15px; border: 1px solid #00d2ff;">
                    <h1 style="color: #00d2ff;">Mission Briefing Received</h1>
                    <p>Hello <b>${nickname}</b>,</p>
                    <p>You have successfully set a reminder for the event: <b>${eventName}</b> scheduled on <b>${eventDate}</b>.</p>
                    <p>Attached to this transmission is your official Mission Certificate PDF.</p>
                    <br/>
                    <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 20px; font-size: 12px; color: #666;">
                        This is an automated transmission from the SpaceY Orbital View system.
                    </div>
                </div>
            `,
            attachments: [
                {
                    filename: `SpaceY_Mission_${eventName.replace(/\s+/g, '_')}.pdf`,
                    content: pdfBuffer
                }
            ]
        };

        const transporter = getTransporter();
        await transporter.sendMail(mailOptions);
        
        // 4. Return user's reminder count for the "emails remaining" feature
        const count = await Reminder.countDocuments({ userEmail: emailLower });
        const limit = 20; // Example daily limit or session limit
        
        res.status(200).json({ 
            message: 'Reminder set and email sent successfully',
            remindersSent: count,
            remindersLeft: Math.max(0, limit - count)
        });

    } catch (error) {
        console.error('Reminder Error:', error.message);
        res.status(500).json({ 
            message: 'Orbital Transmission Failed', 
            diagnostic: error.message,
            tip: error.message.includes('EMAIL_PASS') ? 'Check your Gmail App Password' : 'Check backend logs'
        });
    }
});

// 5. Get User Reminders
router.post('/reminders-list', async (req, res) => {
    const { email } = req.body;
    try {
        const emailLower = email.toLowerCase();
        const reminders = await Reminder.find({ userEmail: emailLower }).sort({ createdAt: -1 });
        res.status(200).json({ reminders });
    } catch (error) {
        console.error('Fetch Reminders Error:', error);
        res.status(500).json({ message: 'Error fetching reminders list' });
    }
});

// 7. Hourly Status Update Email
router.post('/status-update', async (req, res) => {
    const { email, nickname } = req.body;
    try {
        const emailLower = email.toLowerCase();
        const reminders = await Reminder.find({ userEmail: emailLower }).sort({ eventDate: 1 });
        if (reminders.length === 0) {
            return res.status(200).json({ message: 'No active missions for status update.' });
        }

        const nextMission = reminders[0];
        
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: emailLower,
            subject: `SpaceY Status Report: ${nextMission.eventName}`,
            html: `
                <div style="font-family: 'Courier New', monospace; background-color: #050a18; color: #ffffff; padding: 30px; border: 1px dashed #00d2ff; border-radius: 10px;">
                    <h2 style="color: #00ff9d; text-align: center;">ORBITAL STATUS REPORT</h2>
                    <hr style="border-color: #00d2ff;"/>
                    <p><b>IDENTITY:</b> ${nickname}</p>
                    <p><b>TARGET:</b> ${nextMission.eventName}</p>
                    <p><b>SCHEDULED DATE:</b> ${nextMission.eventDate}</p>
                    <br/>
                    <div style="background: rgba(0,210,255,0.1); padding: 15px; text-align: center; border-radius: 5px;">
                        <span style="font-size: 10px; color: #888;">MISSION LOG MESSAGE</span><br/>
                        <span style="color: #00d2ff; font-weight: bold;">Telemetry sync successful. Mission remains on schedule.</span>
                    </div>
                    <br/>
                    <p style="font-size: 10px; text-align: center; color: #444;">Generated by SpaceY Auto-Briefing System - 1hr Interval</p>
                </div>
            `
        };

        const transporter = getTransporter();
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Hourly status report transmitted.' });
    } catch (error) {
        console.error('Status Update Error:', error);
        res.status(500).json({ message: 'Status report failed to transmit.' });
    }
});

// 6. Delete a specific reminder
router.delete('/delete-reminder/:id', async (req, res) => {
    try {
        await Reminder.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Mission reminder purged from telemetry logs.' });
    } catch (error) {
        console.error('Delete Reminder Error:', error);
        res.status(500).json({ message: 'Failed to purge reminder.' });
    }
});

export default router;
