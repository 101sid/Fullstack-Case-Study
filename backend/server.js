const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const LabSession = require('./models/LabSession');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/virtualLabDB')
  .then(() => console.log("Connected to MongoDB!"))
  .catch(err => console.error("Could not connect to MongoDB...", err));

// Auto-insert sample data for the Virtual Lab domain
const seedData = async () => {
    const count = await LabSession.countDocuments();
    if (count === 0) {
        await LabSession.create([
            { sessionId: "VS-101", studentId: "25MCS0010", studentName: "Siddhant Sahu", experimentSlot: "Monday 10:00 AM", labModule: "Physics Lab 1", status: "scheduled" },
            { sessionId: "VS-102", studentId: "25MCS0010", studentName: "Siddhant Sahu", experimentSlot: "Tuesday 2:00 PM", labModule: "Chemistry Lab 2", status: "completed" }
        ]);
        console.log("Sample records added to database!");
    }
};
seedData();

// --- API: Create a New Record ---
app.post('/api/create', async (req, res) => {
    try {
        const { sessionId, studentId, studentName, experimentSlot, labModule, status } = req.body;

        if (!sessionId || !studentId || !studentName || !experimentSlot || !labModule) {
            throw new Error("All fields are required to create a new session.");
        }

        const existingSession = await LabSession.findOne({ sessionId });
        if (existingSession) throw new Error("A session with this ID already exists.");

        const newSession = new LabSession({
            sessionId, studentId, studentName, experimentSlot, labModule, status: status || 'scheduled'
        });

        await newSession.save();
        res.json({ success: true, message: "New session created successfully!" });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// --- API: Validate and Search Record ---
app.post('/api/search', async (req, res) => {
    try {
        const { sessionId, studentId } = req.body;
        if (!sessionId || !studentId) throw new Error("Both Session ID and Student ID are required.");

        const record = await LabSession.findOne({ sessionId, studentId });
        if (!record) return res.status(404).json({ success: false, message: "Record not found in the database." });

        res.json({ success: true, record });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// --- API: Update Selected Fields ---
app.put('/api/update', async (req, res) => {
    try {
        const { sessionId, studentId, experimentSlot, labModule } = req.body;
        const record = await LabSession.findOne({ sessionId, studentId });

        if (!record) return res.status(404).json({ success: false, message: "Record not found." });
        
        // Business Rule for Virtual Lab Domain
        if (record.status !== 'scheduled') {
            throw new Error("Update rejected: Session status is not 'scheduled'.");
        }

        record.experimentSlot = experimentSlot || record.experimentSlot;
        record.labModule = labModule || record.labModule;
        await record.save();

        res.json({ success: true, message: "Record updated successfully!", record });
    } catch (error) {
        res.status(403).json({ success: false, message: error.message });
    }
});

app.listen(5000, () => console.log('Backend server running on port 5000'));