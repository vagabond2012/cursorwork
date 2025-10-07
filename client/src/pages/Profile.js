import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Save, Edit3, Star, Heart, Music, BookOpen, Utensils } from 'lucide-react';
import { authService } from '../services/auth';
import TagInput from '../components/TagInput';

const Profile = ({ user, onUpdate }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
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

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await authService.getProfile();
      setProfile(data);
      setFormData({
        hobbies: data.hobbies || [],
        passions: data.passions || [],
        petPeeves: data.petPeeves || [],
        favoriteMusic: data.favoriteMusic || '',
        favoriteMovie: data.favoriteMovie || '',
        favoriteBook: data.favoriteBook || '',
        favoriteFood: data.favoriteFood || '',
        personalityTraits: data.personalityTraits || [],
        interests: data.interests || [],
        bio: data.bio || ''
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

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

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      // Here you would typically call an update profile API
      // For now, we'll just simulate success
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess('Profile updated successfully!');
      setEditing(false);
      
      // Update the profile state
      const updatedProfile = { ...profile, ...formData };
      setProfile(updatedProfile);
      
      // Update the user in the parent component
      onUpdate({ ...user, ...formData });
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading">
          <div className="spinner"></div>
          <p className="text-white mt-4">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-lg mb-4">Failed to load profile</div>
          <button onClick={fetchProfile} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Your Profile</h1>
            <p className="text-white/80 text-lg">
              {editing ? 'Edit your information' : 'View and manage your profile'}
            </p>
          </div>

          {error && (
            <div className="error text-center bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              {error}
            </div>
          )}

          {success && (
            <div className="success text-center bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              {success}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            {/* Basic Info */}
            <div className="text-center mb-8">
              <div className="w-24 h-24 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">
                  {profile.username.charAt(0).toUpperCase()}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                {profile.username}
              </h2>
              <div className="flex items-center justify-center space-x-4 text-gray-600">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1" />
                  {profile.gender === 'M' ? 'Male' : 'Female'}
                </div>
                <div className="flex items-center">
                  <span>{profile.age} years old</span>
                </div>
                <div className="flex items-center">
                  <span>{profile.location}</span>
                </div>
              </div>
            </div>

            {/* Edit Button */}
            <div className="text-right mb-6">
              <button
                onClick={() => setEditing(!editing)}
                className="btn btn-outline flex items-center"
              >
                <Edit3 className="h-4 w-4 mr-2" />
                {editing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {/* Bio */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Bio</h3>
              {editing ? (
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="form-textarea"
                  placeholder="Tell us about yourself..."
                  rows="4"
                />
              ) : (
                <p className="text-gray-700 italic">
                  {profile.bio || 'No bio added yet'}
                </p>
              )}
            </div>

            {/* Personality Traits */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                <Star className="h-5 w-5 mr-2 text-yellow-500" />
                Personality Traits
              </h3>
              {editing ? (
                <TagInput
                  tags={formData.personalityTraits}
                  onChange={(tags) => handleTagChange('personalityTraits', tags)}
                  placeholder="Add your personality traits"
                  suggestions={personalityOptions}
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profile.personalityTraits && profile.personalityTraits.length > 0 ? (
                    profile.personalityTraits.map((trait, index) => (
                      <span key={index} className="tag">
                        {trait}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 italic">No traits added yet</span>
                  )}
                </div>
              )}
            </div>

            {/* Hobbies & Interests */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Hobbies & Interests</h3>
              {editing ? (
                <TagInput
                  tags={formData.hobbies}
                  onChange={(tags) => handleTagChange('hobbies', tags)}
                  placeholder="What do you love doing?"
                  suggestions={interestOptions}
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profile.hobbies && profile.hobbies.length > 0 ? (
                    profile.hobbies.map((hobby, index) => (
                      <span key={index} className="tag">
                        {hobby}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 italic">No hobbies added yet</span>
                  )}
                </div>
              )}
            </div>

            {/* Passions */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Passions</h3>
              {editing ? (
                <TagInput
                  tags={formData.passions}
                  onChange={(tags) => handleTagChange('passions', tags)}
                  placeholder="What drives you?"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profile.passions && profile.passions.length > 0 ? (
                    profile.passions.map((passion, index) => (
                      <span key={index} className="tag">
                        {passion}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 italic">No passions added yet</span>
                  )}
                </div>
              )}
            </div>

            {/* Pet Peeves */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Pet Peeves</h3>
              {editing ? (
                <TagInput
                  tags={formData.petPeeves}
                  onChange={(tags) => handleTagChange('petPeeves', tags)}
                  placeholder="What annoys you? (be honest!)"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profile.petPeeves && profile.petPeeves.length > 0 ? (
                    profile.petPeeves.map((peeve, index) => (
                      <span key={index} className="tag bg-red-50 text-red-600">
                        {peeve}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 italic">No pet peeves added yet</span>
                  )}
                </div>
              )}
            </div>

            {/* Favorites */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                <Heart className="h-5 w-5 mr-2 text-pink-500" />
                Favorites
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label flex items-center">
                    <Music className="h-4 w-4 mr-2" />
                    Favorite Music
                  </label>
                  {editing ? (
                    <input
                      type="text"
                      name="favoriteMusic"
                      value={formData.favoriteMusic}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Artist, genre, or song"
                    />
                  ) : (
                    <p className="text-gray-700 p-3 bg-gray-50 rounded-lg">
                      {profile.favoriteMusic || 'Not specified'}
                    </p>
                  )}
                </div>

                <div>
                  <label className="form-label flex items-center">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Favorite Book
                  </label>
                  {editing ? (
                    <input
                      type="text"
                      name="favoriteBook"
                      value={formData.favoriteBook}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Book title or author"
                    />
                  ) : (
                    <p className="text-gray-700 p-3 bg-gray-50 rounded-lg">
                      {profile.favoriteBook || 'Not specified'}
                    </p>
                  )}
                </div>

                <div>
                  <label className="form-label">Favorite Movie</label>
                  {editing ? (
                    <input
                      type="text"
                      name="favoriteMovie"
                      value={formData.favoriteMovie}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Movie title or genre"
                    />
                  ) : (
                    <p className="text-gray-700 p-3 bg-gray-50 rounded-lg">
                      {profile.favoriteMovie || 'Not specified'}
                    </p>
                  )}
                </div>

                <div>
                  <label className="form-label flex items-center">
                    <Utensils className="h-4 w-4 mr-2" />
                    Favorite Food
                  </label>
                  {editing ? (
                    <input
                      type="text"
                      name="favoriteFood"
                      value={formData.favoriteFood}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Cuisine or dish"
                    />
                  ) : (
                    <p className="text-gray-700 p-3 bg-gray-50 rounded-lg">
                      {profile.favoriteFood || 'Not specified'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Save Button */}
            {editing && (
              <div className="text-center pt-6 border-t">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn btn-primary px-8 py-3 text-lg flex items-center mx-auto"
                >
                  <Save className="h-5 w-5 mr-2" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;