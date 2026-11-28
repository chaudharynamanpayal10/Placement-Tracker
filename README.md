# Placement Tracker – Smart College Placement Management System

A full-stack MERN application designed to simplify and manage the college placement process by providing separate access for students, placement officers (TPO), and administrators.

## 🌐 Live Deployment

| Component | URL |
|---|---|
| **Live Frontend** | https://placement-tracker-frontend-be9c.onrender.com/ |
| **Backend Server** | https://placement-tracker-backend-thl7.onrender.com |
| **Student Profile** | https://placement-tracker-frontend-be9c.onrender.com/student/profile |
| **Backend Health Check** | https://placement-tracker-backend-thl7.onrender.com/api/health |
| **GitHub Repository** | https://github.com/chaudharynamanpayal10/Placement-Tracker |

## 📌 Project Overview

Placement Tracker is a web-based placement management system developed to make the campus recruitment process more organized and accessible.

The application provides role-based access to different users and helps manage student information, placement activities, and recruitment-related operations through a centralized platform.

## 🚀 Technology Stack

**Frontend**
- React.js
- Vite
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- REST APIs

**Database**
- MongoDB Atlas
- Mongoose

**Authentication & Security**
- JSON Web Token (JWT)
- bcryptjs password hashing
- Role-based access control
- Protected API routes

**Deployment**
- Render (Frontend and Backend)
- MongoDB Atlas (Database)
- GitHub (Version Control)

## 👥 User Roles and Login Credentials

The application supports three user roles:

### 1. Super Admin

**Login Details**

- Email: `admin@placementtracker.demo`
- Password: Admin123@

**Responsibilities**
- Access the administrator dashboard.
- Manage system-level operations.
- Oversee placement management activities.

### 2. Placement Officer (TPO)

**Login Details**

- Email: `tpo@placement.demo`
- Password: Officer123@

**Responsibilities**
- Manage placement-related activities.
- Coordinate recruitment operations.
- Monitor student placement information.

### 3. Student

**Login Details**

- Email: `student@placementtracker.demo`
- Password: `Student@1234`

**Responsibilities**
- Register and log in to the platform.
- Access the student dashboard.
- View and manage their placement profile.
- Access placement-related information.

**Note:** The above accounts should be verified on the deployed application before submission. Use dedicated demo accounts and do not publish personal or production-critical passwords in a public repository. If credentials are required by your evaluator, share them through the institution's approved private submission channel.

## ✨ Key Features

- Role-based authentication for Super Admin, TPO, and Students.
- Secure login and password hashing.
- Protected routes and API endpoints.
- Student registration and profile management.
- Centralized placement management.
- Separate access according to user roles.
- MongoDB Atlas database integration.
- Cloud deployment using Render.

## 🏗️ Project Structure

```text
Placement-Tracker/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## ⚙️ Local Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/chaudharynamanpayal10/Placement-Tracker.git
```

```bash
cd Placement-Tracker
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Run the backend using the development or start script defined in `backend/package.json`.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend using the Vite development script:

```bash
npm run dev
```

The frontend will generally be available at:

```text
http://localhost:5173
```

## ☁️ Deployment Configuration

The application is deployed using the following services:

**Frontend – Render**
- Service type: Static Site
- Root directory: `frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment variable:

```env
VITE_API_URL=https://placement-tracker-backend-thl7.onrender.com/api
```

**Backend – Render**
- Service type: Web Service
- Root directory: `backend`
- Configure the required environment variables in the Render dashboard.

**Database – MongoDB Atlas**
- Cloud-hosted MongoDB database.
- Connection configured through `MONGODB_URI`.

## 🔐 Security Notes

- Passwords are stored using bcrypt hashing.
- JWT is used for authentication.
- Protected routes restrict unauthorized access.
- Environment variables are used for sensitive configuration.
- Never commit `.env` files, database credentials, or JWT secrets to GitHub.

## 👨‍💻 Project Team

**Developed by:**
- Naman Payal
- Nikunj Sharma

**Institution:** ABES Engineering College, Ghaziabad

## 📄 Project Links

- GitHub: https://github.com/chaudharynamanpayal10/Placement-Tracker
- Live Application: https://placement-tracker-frontend-be9c.onrender.com/

---

**Placement Tracker – Smart College Placement Management System**

*Making campus placement management simpler, smarter, and more organized.*