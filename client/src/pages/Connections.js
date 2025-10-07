import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Phone, Check, X, Send, User } from 'lucide-react';
import { authService } from '../services/auth';

const Connections = ({ user }) => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [newQuestion, setNewQuestion] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    try {
      const data = await authService.getConnections();
      setConnections(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch connections');
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!newQuestion.trim() || !selectedConnection) return;

    try {
      await authService.askQuestion(selectedConnection._id, newQuestion);
      setNewQuestion('');
      fetchConnections();
    } catch (err) {
      setError(err.message || 'Failed to ask question');
    }
  };

  const handleAnswerQuestion = async (questionId, answer) => {
    if (!answer.trim() || !selectedConnection) return;

    try {
      await authService.answerQuestion(selectedConnection._id, questionId, answer);
      fetchConnections();
    } catch (err) {
      setError(err.message || 'Failed to answer question');
    }
  };

  const handleAcceptConnection = async () => {
    if (!phoneNumber.trim() || !selectedConnection) return;

    try {
      await authService.acceptConnection(selectedConnection._id, phoneNumber);
      fetchConnections();
      setPhoneNumber('');
    } catch (err) {
      setError(err.message || 'Failed to accept connection');
    }
  };

  const getOtherUser = (connection) => {
    return connection.user1._id === user.id ? connection.user2 : connection.user1;
  };

  const getConnectionStatus = (connection) => {
    if (connection.status === 'accepted') return 'accepted';
    if (connection.questions.length >= 3) return 'ready';
    return 'pending';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading">
          <div className="spinner"></div>
          <p className="text-white mt-4">Loading connections...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Your Connections</h1>
          <p className="text-white/80 text-lg">
            Manage your matches and get to know each other better
          </p>
        </div>

        {error && (
          <div className="max-w-2xl mx-auto mb-6">
            <div className="error text-center bg-red-50 border border-red-200 rounded-lg p-4">
              {error}
            </div>
          </div>
        )}

        {connections.length === 0 ? (
          <div className="text-center">
            <div className="text-6xl mb-6">💔</div>
            <h2 className="text-2xl font-bold text-white mb-4">No connections yet</h2>
            <p className="text-white/80 text-lg mb-8">
              Start swiping in the Community tab to find your matches!
            </p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {connections.map((connection) => {
                const otherUser = getOtherUser(connection);
                const status = getConnectionStatus(connection);
                
                return (
                  <motion.div
                    key={connection._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card cursor-pointer hover:shadow-xl transition-all duration-300"
                    onClick={() => setSelectedConnection(connection)}
                  >
                    <div className="text-center mb-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mx-auto mb-3 flex items-center justify-center">
                        <span className="text-xl font-bold text-white">
                          {otherUser.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {otherUser.username}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {otherUser.age} • {otherUser.location}
                      </p>
                    </div>

                    <div className="flex items-center justify-center space-x-2 mb-4">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        status === 'accepted' 
                          ? 'bg-green-100 text-green-800'
                          : status === 'ready'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {status === 'accepted' ? 'Connected' : 
                         status === 'ready' ? 'Ready to Connect' : 
                         'Getting to Know Each Other'}
                      </div>
                    </div>

                    {connection.questions.length > 0 && (
                      <div className="text-sm text-gray-600 text-center">
                        {connection.questions.length}/3 questions asked
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Connection Detail Modal */}
        {selectedConnection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedConnection(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {getOtherUser(selectedConnection).username}
                </h2>
                <button
                  onClick={() => setSelectedConnection(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Questions and Answers */}
              <div className="space-y-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Conversation</h3>
                {selectedConnection.questions.length === 0 ? (
                  <p className="text-gray-500 italic">No questions asked yet</p>
                ) : (
                  selectedConnection.questions.map((qa, index) => (
                    <div key={index} className="border-l-4 border-purple-200 pl-4">
                      <div className="text-sm text-gray-600 mb-1">
                        Question {index + 1}:
                      </div>
                      <div className="font-medium text-gray-800 mb-2">
                        {qa.question}
                      </div>
                      {qa.answer ? (
                        <div className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                          {qa.answer}
                        </div>
                      ) : (
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            placeholder="Your answer..."
                            className="form-input flex-1"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleAnswerQuestion(qa._id, e.target.value);
                              }
                            }}
                          />
                          <button
                            onClick={() => {
                              const input = document.querySelector(`input[placeholder="Your answer..."]`);
                              if (input?.value) {
                                handleAnswerQuestion(qa._id, input.value);
                                input.value = '';
                              }
                            }}
                            className="btn btn-primary px-4"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Ask New Question */}
              {selectedConnection.questions.length < 3 && selectedConnection.status !== 'accepted' && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    Ask a Question ({selectedConnection.questions.length}/3)
                  </h3>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      placeholder="What would you like to know?"
                      className="form-input flex-1"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAskQuestion();
                        }
                      }}
                    />
                    <button
                      onClick={handleAskQuestion}
                      disabled={!newQuestion.trim()}
                      className="btn btn-primary px-4"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Accept Connection */}
              {getConnectionStatus(selectedConnection) === 'ready' && selectedConnection.status !== 'accepted' && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    Ready to Connect?
                  </h3>
                  <p className="text-gray-600 mb-4">
                    You've both asked enough questions. Exchange phone numbers to start chatting!
                  </p>
                  <div className="flex space-x-2">
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Your phone number"
                      className="form-input flex-1"
                    />
                    <button
                      onClick={handleAcceptConnection}
                      disabled={!phoneNumber.trim()}
                      className="btn btn-primary px-6"
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Connect
                    </button>
                  </div>
                </div>
              )}

              {/* Already Connected */}
              {selectedConnection.status === 'accepted' && (
                <div className="border-t pt-6 text-center">
                  <div className="text-green-600 text-lg font-semibold mb-2">
                    <Check className="h-6 w-6 inline mr-2" />
                    Connected!
                  </div>
                  <p className="text-gray-600">
                    You can now exchange phone numbers and start chatting outside the app.
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Connections;