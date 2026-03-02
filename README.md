# 🩸 E-Donnation : Système Intelligent de Gestion de Dons de Sang

## 📝 Présentation du Projet
E-Donnation est une plateforme **Full-Stack (MERN)** conçue pour moderniser et sécuriser la gestion des centres de transfusion sanguine. 
Ce projet répond à deux problématiques majeures : **la sécurité des données médicales** (conformité Loi 09-08) et **l'optimisation des stocks** via une aide à la décision.

## ✨ Fonctionnalités Clés (Architecture Technique)

### 1. 🤖 Intelligence Artificielle & Système Expert (Smart Check)
- **Problème :** 30% des donneurs sont refusés sur place (poids, tatouages, maladie), faisant perdre du temps au personnel.
- **Solution :** Implémentation d'un algorithme prédictif en amont qui qualifie le donneur avant même l'accès au formulaire.

### 2. 🔐 Sécurité & Traçabilité (QR Code Crypté)
- **Technologie :** Génération dynamique de QR Codes contenant un `Token ID` crypté.
- **Conformité :** Aucune donnée nominative (Nom, CIN) n'est exposée sur le ticket, respectant strictement la confidentialité médicale.

### 3. 📊 Supervision Temps Réel (Data Visualization)
- **Dashboard Agence :** Utilisation de `Recharts` pour visualiser les stocks critiques en direct.
- **Live Feed :** Système de logs d'activité ("Fil d'actualité") pour suivre les entrées/sorties en temps réel.

### 4. 🛠️ Gestion Complète (CRUD Avancé)
- Prise de RDV, Validation (Check-in), Suppression et Filtrage intelligent (Barre de recherche dynamique).
- Export des données administratives au format **CSV/Excel**.

## 💻 Stack Technique
- **Frontend :** React.js (Vite), Bootstrap 5, Recharts.
- **Backend :** Node.js, Express.js (Architecture REST API).
- **Base de Données :** MongoDB (NoSQL) pour la flexibilité des schémas médicaux.
- **Outils :** Axios, QRCode.js, Git.

## 🚀 Installation Locale
1. Cloner le repo : `git clone https://github.com/ibrahim796/E-Donnation-Smart-System.git`
2. Backend : `cd backend && npm install && node server.js`
3. Frontend : `cd frontend && npm install && npm run dev`
