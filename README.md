# VibeConnect - Anonymous Matchmaking Platform

A modern, personality-based matchmaking platform that connects people through interests and compatibility rather than photos. Built with React, Node.js, Express, and MongoDB.

## Features

- **Anonymous Profiles**: No photos or videos, just personality and interests
- **Personality Matching**: Connect based on hobbies, passions, and traits
- **Gender-Based Matching**: Match with opposite gender users
- **Follow-up Questions**: Ask 2-3 questions before connecting
- **Phone Number Exchange**: Share contact info only after mutual connection
- **Modern UI**: Clean, chill design with smooth animations
- **Real-time Updates**: Socket.io integration for live notifications

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Socket.io for real-time features
- bcryptjs for password hashing

### Frontend
- React 18
- React Router
- Framer Motion for animations
- Axios for API calls
- Lucide React for icons

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd anonymous-matchmaking-app
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Set up environment variables**
   - Copy `.env` and update the values
   - Copy `client/.env` and update the API URL if needed

5. **Start MongoDB**
   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017/anonymous-matchmaking`

6. **Start the application**
   ```bash
   # Start backend server
   npm start

   # In a new terminal, start frontend
   cd client
   npm start
   ```

## Usage

1. **Register**: Create an account with personality data
2. **Browse Community**: View potential matches based on interests
3. **Express Interest**: Like or dislike profiles
4. **Ask Questions**: When mutual interest is found, ask follow-up questions
5. **Connect**: Exchange phone numbers after getting to know each other

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

### Matching
- `GET /api/matches` - Get potential matches
- `POST /api/interest` - Express interest (like/dislike)

### Connections
- `GET /api/connections` - Get user connections
- `POST /api/connections/:id/questions` - Ask follow-up question
- `POST /api/connections/:id/questions/:qid/answer` - Answer question
- `POST /api/connections/:id/accept` - Accept connection and exchange phone

## Project Structure

```
├── server.js              # Main server file
├── package.json           # Backend dependencies
├── .env                   # Environment variables
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   └── styles/        # CSS styles
│   ├── package.json       # Frontend dependencies
│   └── .env              # Frontend environment
└── README.md             # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Security Notes

- Change JWT_SECRET in production
- Use HTTPS in production
- Implement rate limiting
- Add input validation and sanitization
- Use environment variables for sensitive data