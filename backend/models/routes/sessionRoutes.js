const express = require('express');
const router = express.Router();
const Session = require('../models/Session');

// TASK: Search and Validate (Two unique identifiers) [cite: 5, 55]
router.post('/search', async (req, res) => {
    try {
        const { sessionId, studentId } = req.body;
        const record = await Session.findOne({ sessionId, studentId });

        if (!record) {
            return res.status(404).json({ message: "Record not found" }); // Redirect to failure [cite: 10]
        }
        res.json(record);
    } catch (err) {
        res.status(500).json({ message: "Server-side exception handling triggered" }); // [cite: 9]
    }
});

// TASK: Add New Session (Registration) [cite: 3]
router.post('/add', async (req, res) => {
    try {
        const { sessionId, studentId, studentName, experimentSlot, labModule } = req.body;
        
        const newSession = new Session({
            sessionId, studentId, studentName, experimentSlot, labModule,
            status: 'scheduled' // Default business status [cite: 56]
        });

        await newSession.save();
        res.status(201).json({ message: "Session created successfully!" });
    } catch (err) {
        res.status(400).json({ message: "Creation failed: ID likely exists." });
    }
});

// TASK: Controlled Update (Business Rules) [cite: 7, 56]
router.put('/update', async (req, res) => {
    try {
        const { sessionId, studentId, experimentSlot, labModule } = req.body;
        const record = await Session.findOne({ sessionId, studentId });

        // Rule: Only modify when session status is 'scheduled' [cite: 56]
        if (record.status !== 'scheduled') {
            return res.status(403).json({ message: "Update rejected: Status not 'scheduled'" }); // [cite: 8]
        }

        record.experimentSlot = experimentSlot;
        record.labModule = labModule;
        await record.save();

        res.json({ message: "Update Successful" }); // Show success page [cite: 10]
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;