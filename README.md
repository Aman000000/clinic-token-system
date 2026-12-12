# 🏥 Clinic Token Management System

A full-stack MERN application designed to simplify patient registration, automatic token generation, and clinic queue management.

## 📌 Project Overview

Traditional clinics often manage patient queues manually, which can lead to confusion and inefficient patient management.

This application provides a digital solution for managing patient tokens and displaying the patient queue.

## ✨ Features

- Patient registration
- Automatic token number generation
- Patient queue management
- Admin and receptionist login
- Role-based authentication
- Separate patient token display screen
- MongoDB database integration
- REST API integration

## 🛠️ Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- MongoDB Atlas
- Mongoose

### Development Tools
- VS Code
- Git
- GitHub

## 🏗️ System Architecture

React Frontend
       ↓
REST API
       ↓
Node.js + Express.js
       ↓
MongoDB Atlas

## 📁 Project Structure

clinic-token-system/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md

## 🚀 Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Aman000000/clinic-token-system.git
cd clinic-token-system
```

### 2. Backend setup

```bash
cd backend
npm install
```

Configure the required environment variables in a `.env` file, including the MongoDB connection string, authentication secrets, and server configuration.

```bash
node server.js
```

### 3. Frontend setup

Open another terminal from the project root.

```bash
cd frontend
npm install
npm run dev
```

## 🔐 Security

- Environment variables for sensitive configuration
- Role-based access control
- Authentication middleware
- Sensitive environment files excluded using .gitignore

## 📸 Project Screenshots

Coming soon.

## 🌐 Live Demo

- [ClinicCare Staff Dashboard](https://clinic-token-system-nine.vercel.app)
- [Public Token Display](https://clinic-token-system-nine.vercel.app/display)
- [Backend Server](https://clinic-token-system-byd3.onrender.com)

## 🚀 Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- Version Control: GitHub

## 🔒 Demo Notice

This application is intended for demonstration and testing.
Please use dummy patient data only.

## 🔮 Future Enhancements

- Online appointment booking
- Printable patient token slips
- Patient notifications
- Advanced reporting dashboard
- Multi-clinic support

## 👨‍💻 Developer

**Mohd Aman**

- Java Developer
- MERN Stack Developer
- Computer Science Student

GitHub: https://github.com/Aman000000

---

⭐ If you find this project useful, consider giving it a star.