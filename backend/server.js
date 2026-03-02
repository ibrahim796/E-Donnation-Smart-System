// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const QRCode = require('qrcode'); // La librairie magique pour le QR Code
const Appointment = require('./models/Appointment');

const app = express();
app.use(cors());
app.use(express.json());

// Connexion à MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/edonnation')
    .then(() => console.log("✅ Connecté à MongoDB (E-Donnation)"))
    .catch(err => console.error("Erreur DB:", err));

// 1. Route : Le donneur prend un rendez-vous
app.post('/api/appointments', async (req, res) => {
    try {
        const { donorName, bloodType, appointmentDate } = req.body;

        // Création temporaire pour générer un ID unique
        let newAppt = new Appointment({ donorName, bloodType, appointmentDate });

        // SÉCURITÉ (Loi 09-08) : Le QR Code ne contient QUE l'ID sécurisé, pas le nom !
        const qrContent = `https://mon-agence.com/verify/${newAppt._id}`;
        
        // Génération de l'image QR Code (format Base64)
        const qrImage = await QRCode.toDataURL(qrContent);
        
        // On ajoute le QR Code à la base de données
        newAppt.qrCodeData = qrImage;
        await newAppt.save();

        res.status(201).json({ message: "Rendez-vous confirmé", appointment: newAppt });
    } catch (error) {
        res.status(500).json({ error: "Erreur lors de la réservation" });
    }
});

// 2. Route : L'Agence récupère tous les rendez-vous
app.get('/api/appointments', async (req, res) => {
    const appointments = await Appointment.find().sort({ appointmentDate: 1 });
    res.json(appointments);
});
// 3. Route : Mettre à jour le statut d'un RDV (Quand le donneur arrive)
app.put('/api/appointments/:id', async (req, res) => {
    try {
        const { status } = req.body;
        // Trouve le RDV par son ID et met à jour son statut
        const updatedAppt = await Appointment.findByIdAndUpdate(
            req.params.id, 
            { status: status }, 
            { new: true }
        );
        res.json(updatedAppt);
    } catch (error) {
        res.status(500).json({ error: "Erreur lors de la mise à jour" });
    }
});

// 4. Route : Supprimer un RDV (Annulation ou erreur)
app.delete('/api/appointments/:id', async (req, res) => {
    try {
        await Appointment.findByIdAndDelete(req.params.id);
        res.json({ message: "Rendez-vous supprimé avec succès" });
    } catch (error) {
        res.status(500).json({ error: "Erreur lors de la suppression" });
    }
});
const PORT = 5000;

app.listen(PORT, () => console.log(`🚀 Serveur E-Donnation sur le port ${PORT}`));