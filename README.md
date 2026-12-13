
# TaskFlow – Task Management Application

TaskFlow is a full-stack task management web application designed to help users organize, track, and manage their daily tasks efficiently.

## Features

- User registration and login
- JWT-based authentication and authorization
- Create, read, update, and delete tasks
- Task status management:
  - To Do
  - In Progress
  - Completed
- Task priority management:
  - Low
  - Medium
  - High
- Dashboard with task statistics and analytics
- Dedicated Completed Tasks page
- Profile name update
- Password change
- Dark and Light theme
- Account deletion
- Responsive user interface
- Session restoration after page refresh

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

### Tools
- Visual Studio Code
- Postman
- Git
- GitHub

## Project Structure

    TaskManagement/
    ├── frontend/
    │   ├── public/
    │   ├── src/
    │   └── package.json
    │
    ├── backend/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   ├── server.js
    │   └── package.json
    │
    ├── .gitignore
    └── README.md

## Installation and Setup

### 1. Clone the repository

    git clone https://github.com/Padmapriya-Srinivasaarangan/Task-Management

### 2. Backend Setup

    cd backend
    npm install

Create a `.env` file inside the backend folder:

    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_secure_secret

Start the backend:

    npm start

### 3. Frontend Setup

Open another terminal:

    cd frontend
    npm install
    npm run dev

## API Features

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get user profile |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/change-password | Change password |
| DELETE | /api/auth/delete-account | Delete account |
| GET | /api/tasks | Get all tasks |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |

## Deployment

- Backend: Render
- Database: MongoDB Atlas
- Frontend: Netlify

Live application: Coming soon.

## Author

Developed as part of a Full Stack Development Internship project.

## License

This project is developed for educational and internship purposes.
