const mongoose = require('mongoose');

const labSessionSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true },
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    experimentSlot: { type: String, required: true },
    labModule: { type: String, required: true },
    status: { type: String, required: true, enum: ['scheduled', 'completed', 'cancelled'] }
});

module.exports = mongoose.model('LabSession', labSessionSchema);