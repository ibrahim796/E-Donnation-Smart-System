// backend/models/Appointment.js
const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    donorName: { type: String, required: true },
    bloodType: { type: String, required: true }, // A+, O-, etc.
    appointmentDate: { type: Date, required: true },
    qrCodeData: { type: String }, // L'image du QR Code en format texte (Base64)
    status: { type: String, default: 'EN ATTENTE' } // EN ATTENTE, TERMINÉ, ABSENT
});

module.exports = mongoose.model('Appointment', appointmentSchema);