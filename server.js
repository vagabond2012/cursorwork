const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/anonymous-matchmaking', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  gender: { type: String, required: true, enum: ['M', 'F'] },
  age: { type: Number, required: true },
  location: { type: String, required: true },
  hobbies: [String],
  passions: [String],
  petPeeves: [String],
  favoriteMusic: String,
  favoriteMovie: String,
  favoriteBook: String,
  favoriteFood: String,
  personalityTraits: [String],
  interests: [String],
  bio: String,
  phoneNumber: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Interest Schema
const interestSchema = new mongoose.Schema({
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['like', 'dislike'], required: true },
  createdAt: { type: Date, default: Date.now }
});

const Interest = mongoose.model('Interest', interestSchema);

// Connection Schema
const connectionSchema = new mongoose.Schema({
  user1: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user2: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
  questions: [{
    question: String,
    answer: String,
    askedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

const Connection = mongoose.model('Connection', connectionSchema);

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Routes

// Register
app.post('/api/register', [
  body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('gender').isIn(['M', 'F']).withMessage('Gender must be M or F'),
  body('age').isInt({ min: 18, max: 100 }).withMessage('Age must be between 18 and 100'),
  body('location').notEmpty().withMessage('Location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password, gender, age, location, hobbies, passions, petPeeves, 
            favoriteMusic, favoriteMovie, favoriteBook, favoriteFood, personalityTraits, 
            interests, bio } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      username,
      password: hashedPassword,
      gender,
      age,
      location,
      hobbies: hobbies || [],
      passions: passions || [],
      petPeeves: petPeeves || [],
      favoriteMusic,
      favoriteMovie,
      favoriteBook,
      favoriteFood,
      personalityTraits: personalityTraits || [],
      interests: interests || [],
      bio
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        gender: user.gender,
        age: user.age,
        location: user.location
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        gender: user.gender,
        age: user.age,
        location: user.location
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user profile
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get potential matches (opposite gender)
app.get('/api/matches', authenticateToken, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.userId);
    const oppositeGender = currentUser.gender === 'M' ? 'F' : 'M';
    
    const matches = await User.find({ 
      gender: oppositeGender, 
      isActive: true,
      _id: { $ne: currentUser._id }
    }).select('-password -phoneNumber');

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Express interest
app.post('/api/interest', authenticateToken, async (req, res) => {
  try {
    const { toUserId, type } = req.body;
    
    // Check if interest already exists
    const existingInterest = await Interest.findOne({
      fromUser: req.user.userId,
      toUser: toUserId
    });

    if (existingInterest) {
      existingInterest.type = type;
      await existingInterest.save();
    } else {
      const interest = new Interest({
        fromUser: req.user.userId,
        toUser: toUserId,
        type
      });
      await interest.save();
    }

    // Check for mutual interest
    if (type === 'like') {
      const mutualInterest = await Interest.findOne({
        fromUser: toUserId,
        toUser: req.user.userId,
        type: 'like'
      });

      if (mutualInterest) {
        // Create connection
        const connection = new Connection({
          user1: req.user.userId,
          user2: toUserId
        });
        await connection.save();
        
        res.json({ message: 'Interest recorded', connectionCreated: true });
        return;
      }
    }

    res.json({ message: 'Interest recorded', connectionCreated: false });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get connections
app.get('/api/connections', authenticateToken, async (req, res) => {
  try {
    const connections = await Connection.find({
      $or: [{ user1: req.user.userId }, { user2: req.user.userId }]
    }).populate('user1 user2', 'username gender age location bio');

    res.json(connections);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Ask follow-up question
app.post('/api/connections/:connectionId/questions', authenticateToken, async (req, res) => {
  try {
    const { question } = req.body;
    const connection = await Connection.findById(req.params.connectionId);
    
    if (!connection) {
      return res.status(404).json({ message: 'Connection not found' });
    }

    if (connection.questions.length >= 3) {
      return res.status(400).json({ message: 'Maximum 3 questions allowed' });
    }

    connection.questions.push({
      question,
      askedBy: req.user.userId
    });

    await connection.save();
    res.json({ message: 'Question added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Answer question
app.post('/api/connections/:connectionId/questions/:questionId/answer', authenticateToken, async (req, res) => {
  try {
    const { answer } = req.body;
    const connection = await Connection.findById(req.params.connectionId);
    
    if (!connection) {
      return res.status(404).json({ message: 'Connection not found' });
    }

    const question = connection.questions.id(req.params.questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    question.answer = answer;
    await connection.save();
    res.json({ message: 'Answer recorded successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Accept connection and exchange phone numbers
app.post('/api/connections/:connectionId/accept', authenticateToken, async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    const connection = await Connection.findById(req.params.connectionId);
    
    if (!connection) {
      return res.status(404).json({ message: 'Connection not found' });
    }

    connection.status = 'accepted';
    await connection.save();

    // Update user's phone number
    await User.findByIdAndUpdate(req.user.userId, { phoneNumber });

    res.json({ message: 'Connection accepted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Socket.io for real-time updates
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (userId) => {
    socket.join(userId);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});