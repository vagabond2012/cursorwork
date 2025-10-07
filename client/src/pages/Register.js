import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Heart, Music, BookOpen, Utensils, Star } from 'lucide-react';
import { authService } from '../services/auth';
import TagInput from '../components/TagInput';

const Register = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    gender: '',
    age: '',
    location: '',
    hobbies: [],
    passions: [],
    petPeeves: [],
    favoriteMusic: '',
    favoriteMovie: '',
    favoriteBook: '',
    favoriteFood: '',
    personalityTraits: [],
    interests: [],
    bio: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleTagChange = (field, tags) => {
    setFormData({
      ...formData,
      [field]: tags
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const { confirmPassword, ...userData } = formData;
      const response = await authService.register(userData);
      onLogin(response.user);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const personalityOptions = [
    'Adventurous', 'Creative', 'Analytical', 'Empathetic', 'Confident',
    'Humble', 'Optimistic', 'Realistic', 'Spontaneous', 'Organized',
    'Introverted', 'Extroverted', 'Passionate', 'Calm', 'Energetic',
    'Thoughtful', 'Funny', 'Serious', 'Independent', 'Collaborative'
  ];

  const interestOptions = [
    'Travel', 'Cooking', 'Reading', 'Music', 'Movies', 'Sports',
    'Art', 'Photography', 'Gaming', 'Fitness', 'Nature', 'Technology',
    'Fashion', 'Dancing', 'Writing', 'Volunteering', 'Learning',
    'Meditation', 'Yoga', 'Gardening', 'Pets', 'Coffee', 'Wine'
  ];

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full space-y-8"
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="mx-auto h-16 w-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6"
          >
            <Heart className="h-8 w-8 text-white" />
          </motion.div>
          <h2 className="text-4xl font-bold text-white mb-2">Join VibeConnect</h2>
          <p className="text-xl text-white/80">Connect through personality, not pictures</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="error text-center bg-red-50 border border-red-200 rounded-lg p-4">
                {error}
              </div>
            )}

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label className="form-label">
                  <User className="inline h-4 w-4 mr-2" />
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Choose a unique username"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Your age"
                  min="18"
                  max="100"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="City, Country"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Create a password"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Confirm your password"
                  required
                />
              </div>
            </div>

            {/* Personality Section */}
            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Star className="h-5 w-5 mr-2 text-purple-500" />
                Tell us about yourself
              </h3>

              <div className="form-group">
                <label className="form-label">Personality Traits</label>
                <TagInput
                  tags={formData.personalityTraits}
                  onChange={(tags) => handleTagChange('personalityTraits', tags)}
                  placeholder="Add your personality traits"
                  suggestions={personalityOptions}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Hobbies & Interests</label>
                <TagInput
                  tags={formData.hobbies}
                  onChange={(tags) => handleTagChange('hobbies', tags)}
                  placeholder="What do you love doing?"
                  suggestions={interestOptions}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Passions</label>
                <TagInput
                  tags={formData.passions}
                  onChange={(tags) => handleTagChange('passions', tags)}
                  placeholder="What drives you?"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pet Peeves</label>
                <TagInput
                  tags={formData.petPeeves}
                  onChange={(tags) => handleTagChange('petPeeves', tags)}
                  placeholder="What annoys you? (be honest!)"
                />
              </div>
            </div>

            {/* Favorites Section */}
            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <Heart className="h-5 w-5 mr-2 text-pink-500" />
                Your favorites
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="form-group">
                  <label className="form-label flex items-center">
                    <Music className="h-4 w-4 mr-2" />
                    Favorite Music
                  </label>
                  <input
                    type="text"
                    name="favoriteMusic"
                    value={formData.favoriteMusic}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Artist, genre, or song"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label flex items-center">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Favorite Book
                  </label>
                  <input
                    type="text"
                    name="favoriteBook"
                    value={formData.favoriteBook}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Book title or author"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Favorite Movie</label>
                  <input
                    type="text"
                    name="favoriteMovie"
                    value={formData.favoriteMovie}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Movie title or genre"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label flex items-center">
                    <Utensils className="h-4 w-4 mr-2" />
                    Favorite Food
                  </label>
                  <input
                    type="text"
                    name="favoriteFood"
                    value={formData.favoriteFood}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Cuisine or dish"
                  />
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Tell us a bit more about yourself... What makes you unique?"
                rows="4"
              />
            </div>

            <div className="flex items-center justify-between">
              <Link to="/login" className="text-purple-600 hover:text-purple-500 font-medium">
                Already have an account? Sign in
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary px-8 py-3 text-lg"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Register;