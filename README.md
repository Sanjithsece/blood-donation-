# 🩸 BloodLink

### Real-Time Blood Donation & Emergency Response Platform

BloodLink is a smart blood donation platform that connects hospitals with nearby eligible blood donors using real-time geo-location matching and emergency alert broadcasting.

---

## 🎯 Problem Statement

Finding compatible blood donors during emergencies is often difficult and time-consuming. Hospitals rely on manual outreach, causing delays that can impact patient care.

BloodLink provides a centralized platform that instantly identifies and notifies nearby compatible donors, reducing response time and improving access to life-saving blood donations.

---

## 🚀 Features

* 🩸 Blood Donor Registration
* 🏥 Hospital Registration & Management
* 📍 Geo-Spatial Donor Matching
* 🔔 Emergency Alert Broadcasting
* 🔐 JWT Authentication
* 📊 Request Tracking Dashboard
* 📱 Responsive Web Interface
* ⚡ Real-Time Donor Discovery

---

## 🏗️ Tech Stack

### Frontend

* React.js
* Vite
* Axios
* React Router

### Backend

* Node.js
* Express.js
* JWT Authentication

### Database

* MongoDB
* Geo-Spatial (2dsphere) Indexing

---

## 📂 Project Structure

```text
bloodlink/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── controllers/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Backend URL:

```text
http://localhost:5000
```

---

## 🔄 Workflow

```text
Hospital Creates Blood Request
            │
            ▼
Find Nearby Compatible Donors
            │
            ▼
Send Emergency Alerts
            │
            ▼
Donor Accepts Request
            │
            ▼
Hospital Confirms Donation
```

---

## 🌟 Future Enhancements

* Mobile Application
* Push Notifications
* AI-Based Donor Recommendation
* Multi-Language Support
* Blood Bank Integration
* Reward & Recognition System

---

## 👨‍💻 Author

**Sanjith S**

BE Computer and Communication Engineering
Sri Eshwar College of Engineering

GitHub: https://github.com/Sanjithsece

---

## ❤️ Mission

BloodLink aims to make blood donation faster, smarter, and more accessible by connecting donors and hospitals through technology, helping save lives during critical emergencies.
