import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, MapPin, Calendar, Star, Music, BookOpen, Utensils, Eye } from 'lucide-react';
import { authService } from '../services/auth';

const Community = ({ user }) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const data = await authService.getMatches();
      setMatches(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch matches');
    } finally {
      setLoading(false);
    }
  };

  const handleInterest = async (type) => {
    if (currentIndex >= matches.length) return;

    const currentMatch = matches[currentIndex];
    try {
      const response = await authService.expressInterest(currentMatch._id, type);
      
      if (response.connectionCreated) {
        // Show success message for mutual interest
        alert('It\'s a match! You can now start chatting in the Connections tab.');
      }
      
      // Move to next match
      setCurrentIndex(prev => prev + 1);
    } catch (err) {
      setError(err.message || 'Failed to express interest');
    }
  };

  const currentMatch = matches[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading">
          <div className="spinner"></div>
          <p className="text-white mt-4">Finding your vibe matches...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-lg mb-4">{error}</div>
          <button onClick={fetchMatches} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (currentIndex >= matches.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-3xl font-bold text-white mb-4">That's all for now!</h2>
          <p className="text-white/80 text-lg mb-8">
            You've seen all available matches. Check back later for new people!
          </p>
          <button 
            onClick={() => setCurrentIndex(0)} 
            className="btn btn-primary"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Find Your Vibe</h1>
          <p className="text-white/80 text-lg">
            Discover people who share your interests and personality
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -300 }}
              transition={{ duration: 0.3 }}
              className="card"
            >
              {/* Profile Header */}
              <div className="text-center mb-6">
                <div className="w-24 h-24 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">
                    {currentMatch.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {currentMatch.username}
                </h2>
                <div className="flex items-center justify-center space-x-4 text-gray-600">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {currentMatch.age} years old
                  </div>
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {currentMatch.location}
                  </div>
                </div>
              </div>

              {/* Bio */}
              {currentMatch.bio && (
                <div className="mb-6">
                  <p className="text-gray-700 text-center italic">"{currentMatch.bio}"</p>
                </div>
              )}

              {/* Personality Traits */}
              {currentMatch.personalityTraits && currentMatch.personalityTraits.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                    <Star className="h-5 w-5 mr-2 text-yellow-500" />
                    Personality
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {currentMatch.personalityTraits.map((trait, index) => (
                      <span key={index} className="tag">
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Hobbies & Interests */}
              {currentMatch.hobbies && currentMatch.hobbies.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Hobbies & Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentMatch.hobbies.map((hobby, index) => (
                      <span key={index} className="tag">
                        {hobby}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Passions */}
              {currentMatch.passions && currentMatch.passions.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Passions</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentMatch.passions.map((passion, index) => (
                      <span key={index} className="tag">
                        {passion}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Favorites */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Favorites</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentMatch.favoriteMusic && (
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <Music className="h-5 w-5 text-purple-500 mr-3" />
                      <div>
                        <div className="text-sm text-gray-600">Music</div>
                        <div className="font-medium">{currentMatch.favoriteMusic}</div>
                      </div>
                    </div>
                  )}
                  {currentMatch.favoriteBook && (
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <BookOpen className="h-5 w-5 text-blue-500 mr-3" />
                      <div>
                        <div className="text-sm text-gray-600">Book</div>
                        <div className="font-medium">{currentMatch.favoriteBook}</div>
                      </div>
                    </div>
                  )}
                  {currentMatch.favoriteMovie && (
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <Eye className="h-5 w-5 text-red-500 mr-3" />
                      <div>
                        <div className="text-sm text-gray-600">Movie</div>
                        <div className="font-medium">{currentMatch.favoriteMovie}</div>
                      </div>
                    </div>
                  )}
                  {currentMatch.favoriteFood && (
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <Utensils className="h-5 w-5 text-green-500 mr-3" />
                      <div>
                        <div className="text-sm text-gray-600">Food</div>
                        <div className="font-medium">{currentMatch.favoriteFood}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Pet Peeves */}
              {currentMatch.petPeeves && currentMatch.petPeeves.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Pet Peeves</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentMatch.petPeeves.map((peeve, index) => (
                      <span key={index} className="tag bg-red-50 text-red-600">
                        {peeve}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-center space-x-4 pt-6 border-t">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleInterest('dislike')}
                  className="w-16 h-16 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="h-8 w-8 text-gray-600" />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleInterest('like')}
                  className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 rounded-full flex items-center justify-center transition-all"
                >
                  <Heart className="h-8 w-8 text-white" />
                </motion.button>
              </div>

              {/* Progress */}
              <div className="mt-4 text-center text-sm text-gray-500">
                {currentIndex + 1} of {matches.length}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Community;