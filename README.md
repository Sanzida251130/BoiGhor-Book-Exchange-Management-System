# 📚 BoiGhor – Book Exchange Management System

BoiGhor is a full-stack MERN web application designed to promote sustainable book sharing by enabling users to exchange books within a trusted community. Instead of allowing books to remain unused, the platform connects readers who can browse, list, and exchange books through an intuitive, responsive, and user-friendly interface.

This project was developed as part of the **Web Technology** course.

---

## 🚀 Project Overview

BoiGhor provides an efficient platform where users can register, browse available books, upload their own books for exchange, send exchange requests, communicate with other users, and manage their personal library. Administrators can oversee platform activities, manage users and listings, and monitor reports through a dedicated dashboard.

---

## 🏗️ System Architecture
          React + Vite
                │
        REST API (Express.js)
                │
          MongoDB Database
                │
        Uploaded Images (Multer)

## ✨ Main Features

### 🏠 Landing Page
- Responsive homepage
- Hero section with video background
- Featured books
- Book categories
- Best seller section
- GSAP animations
- Smooth scrolling using Lenis

### 📚 Browse Books
- View all available books
- Search books
- Filter by:
  - Category
  - Condition
  - Exchange Type
  - Availability
  - Institution
  - Area
- Paginated listings
- Book detail page

### 📖 Book Management
- Add new books
- Upload cover images
- Edit book information
- Update availability status
- Manage personal listings

### 👤 Authentication
- User Registration
- User Login
- JWT Authentication
- Protected Routes
- User Profile

### 🔄 Exchange System
- Send exchange requests
- Optional request message
- Track exchange requests
- Manage exchange workflow

### 💬 Messaging & Notifications
- User conversations
- In-app messaging
- Notifications for exchange requests

### 📊 Admin Dashboard
- Manage users
- Manage books
- View reports
- Platform analytics

### 🎨 User Experience
- Fully responsive design
- Modern UI
- Smooth animations
- Premium cursor effects
- Loading screen
- Mobile-friendly interface

---

# 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- HTML5
- CSS3
- JavaScript (ES6)

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Authentication
- JSON Web Token (JWT)
- bcrypt.js

### Libraries & Development Tools

- GSAP
- Lenis
- ScrollTrigger
- Multer
- dotenv
- CORS
- Git
- GitHub
- Postman

## Legacy Version

The `legacy-static` folder contains the initial HTML, CSS, and JavaScript implementation of the project before it was migrated to the MERN stack. It is kept for reference and comparison purposes.

---

## 📂 Project Structure

```text
BoiGhor-Book-Exchange-Management-System/
│
├── backend/
│   ├── config/                 # Database configuration
│   ├── controllers/            # API controllers
│   ├── middleware/             # Authentication & upload middleware
│   ├── models/                 # MongoDB models
│   ├── routes/                 # Express routes
│   ├── scripts/                # Utility scripts
│   ├── uploads/                # Uploaded book cover images
│   ├── utils/                  # Helper functions
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── postman-book-api.http
│   └── server.js
│
├── legacy-static/              # Legacy HTML/CSS/JS version
│
├── public/
│   └── assets/
│       ├── fonts/
│       ├── icons/
│       ├── images/
│       └── video/
│
├── src/
│   ├── admin/                  # Admin dashboard components
│   ├── assets/                 # Frontend assets
│   ├── components/             # Reusable React components
│   ├── config/                 # Frontend configuration
│   ├── constants/              # Constant values
│   ├── context/                # React Context API
│   ├── data/                   # Static data
│   ├── hooks/                  # Custom React hooks
│   ├── layouts/                # Layout components
│   ├── pages/                  # Application pages
│   ├── services/               # API service functions
│   ├── styles/                 # CSS files
│   ├── utils/                  # Utility functions
│   ├── App.jsx
│   └── main.jsx
│
├── .gitignore
├── env.example
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
```

# ⚙️ Installation

## Clone the Repository

```bash
git clone https://github.com/Sanzida251130/BoiGhor-Book-Exchange-Management-System.git
```

Navigate to the project directory

```bash
cd BoiGhor-Book-Exchange-Management-System

---

## Install Frontend

```bash
npm install
```

Run the frontend

```bash
npm run dev
```

Frontend:

```
http://localhost:5173
```

---

## Install Backend

Open another terminal

```bash
cd backend

npm install

npm run dev
```

Backend:

```
http://localhost:5000
```

---

# ⚙️ Environment Variables

Create a `.env` file inside the `backend` directory by copying the contents of `.env.example`, then update the values according to your local environment.

```
MONGO_URI=mongodb://127.0.0.1:27017/boighor

PORT=5000

CLIENT_ORIGIN=http://localhost:5173

JWT_SECRET=change_this_to_a_long_random_string

JWT_EXPIRES_IN=7d

NODE_ENV=development
```

---

# 🎯 Learning Outcomes

Through this project, we gained practical experience in:

- Building responsive user interfaces with React
- Developing RESTful APIs using Express.js
- Designing and integrating MongoDB databases
- Implementing JWT-based authentication and authorization
- Performing CRUD operations
- Managing file uploads with Multer
- Connecting frontend and backend applications
- Using Git and GitHub for version control
- Creating a complete MERN stack web application

---

## Future Enhancements

- Email verification
- Password reset
- Real-time chat using Socket.io
- Book recommendation system
- Advanced search with AI
- Mobile application
- Cloud image storage (Cloudinary)
- Deployment on Render/Vercel

# 👥 Contributors


| Sumaya Sanzida | 
| Towhidur Rahman Faham |

---

# 📄 License

This project was developed for educational purposes as part of the **Web Technology** course.
