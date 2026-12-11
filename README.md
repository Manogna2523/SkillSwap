
# SkillSwap – Peer-to-Peer Skill Exchange Platform

SkillSwap is a MERN Stack web application that allows users to exchange skills and learn from each other.

## Features

- User Registration and Login
- User Profile Management
- Profile Picture Upload
- Add Skills to Teach and Learn
- Find Learning Partners
- Search and Sort Partners
- Send, Accept and Reject Learning Requests
- Real-Time Chat using Socket.IO
- Notifications
- Feedback and Ratings
- Study Materials Sharing
- Secure File Upload and Download

## Tech Stack

**Frontend**
- React.js
- CSS
- Axios
- React Router DOM

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Socket.IO
- Multer

## Project Structure

```text
SkillSwap/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── App.css
│
└── README.md
```

## Installation

1. Clone the repository.

```bash
git clone https://github.com/Manogna2523/SkillSwap
```

2. Install backend dependencies.

```bash
cd backend
npm install
```

3. Configure the backend `.env` file.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

4. Start the backend.

```bash
npm run dev
```

5. Open another terminal and install frontend dependencies.

```bash
cd frontend
npm install
npm run dev
```

## Project Goal

To create a collaborative platform where people can teach their existing skills and learn new skills from other users.

## Author

SkillSwap Project
