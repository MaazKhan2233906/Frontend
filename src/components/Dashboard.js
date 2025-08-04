import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [profileStats, setProfileStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfileStats();
  }, []);

  const fetchProfileStats = async () => {
    try {
      setLoading(true);
      const [analysisResponse, weakTopicsResponse] = await Promise.all([
        axios.get('http://localhost:8080/api/quizzes/analysis'),
        axios.get('http://localhost:8080/api/quizzes/weak-topics')
      ]);
      
      const analysis = analysisResponse.data;
      const weakTopics = weakTopicsResponse.data;
      
      // Calculate overall statistics
      const totalQuestions = analysis.reduce((sum, topic) => sum + topic.questionsAttempted, 0);
      const totalCorrect = analysis.reduce((sum, topic) => sum + topic.correctAnswers, 0);
      const overallScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
      const topicsAttempted = analysis.length;
      const weakTopicsCount = weakTopics.length;
      
      setProfileStats({
        totalQuestions,
        totalCorrect,
        overallScore,
        topicsAttempted,
        weakTopicsCount,
        analysis,
        weakTopics
      });
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile stats:', error);
      setError('Failed to load profile statistics');
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome to Your Quiz Dashboard</h1>
        <p>Hello, {user?.firstName} {user?.lastName}!</p>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-cards">
          <div className="dashboard-card">
            <h3>Take a Quiz</h3>
            <p>Start a personalized quiz based on your learning progress</p>
            <Link to="/quiz" className="card-button">
              Start Quiz
            </Link>
          </div>
          
          <div className="dashboard-card">
            <h3>View Analysis</h3>
            <p>Check your performance and identify weak topics</p>
            <Link to="/analysis" className="card-button">
              View Analysis
            </Link>
          </div>
          
          <div className="dashboard-card profile-card">
            <h3>Your Profile</h3>
            <div className="profile-info">
              <div className="user-details">
                <div className="user-avatar">
                  <span>{user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}</span>
                </div>
                <div className="user-text">
                  <h4>{user?.firstName} {user?.lastName}</h4>
                  <p className="user-email">{user?.email}</p>
                  <p className="user-role">{user?.role}</p>
                </div>
              </div>
              
              {loading ? (
                <div className="loading-stats">Loading statistics...</div>
              ) : error ? (
                <div className="error-stats">{error}</div>
              ) : profileStats ? (
                <div className="profile-stats">
                  <div className="stat-row">
                    <div className="stat-item">
                      <span className="stat-number">{profileStats.overallScore}%</span>
                      <span className="stat-label">Overall Score</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number">{profileStats.totalQuestions}</span>
                      <span className="stat-label">Questions Attempted</span>
                    </div>
                  </div>
                  <div className="stat-row">
                    <div className="stat-item">
                      <span className="stat-number">{profileStats.topicsAttempted}</span>
                      <span className="stat-label">Topics Covered</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number">{profileStats.weakTopicsCount}</span>
                      <span className="stat-label">Weak Topics</span>
                    </div>
                  </div>
                  
                  {profileStats.weakTopics.length > 0 && (
                    <div className="weak-topics-preview">
                      <h5>Areas to Focus On:</h5>
                      <div className="weak-topics-list">
                        {profileStats.weakTopics.slice(0, 2).map((topic, index) => (
                          <span key={index} className="weak-topic-tag">
                            {topic.topicName} ({topic.averageScore}%)
                          </span>
                        ))}
                        {profileStats.weakTopics.length > 2 && (
                          <span className="more-topics">+{profileStats.weakTopics.length - 2} more</span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="profile-actions">
                    <Link to="/analysis" className="profile-action-btn">
                      View Full Analysis
                    </Link>
                    <button onClick={fetchProfileStats} className="profile-action-btn refresh-btn">
                      Refresh Stats
                    </button>
                  </div>
                </div>
              ) : (
                <div className="no-stats">
                  <p>No quiz data yet. Take your first quiz to see your statistics!</p>
                  <Link to="/quiz" className="start-first-quiz-btn">
                    Start Your First Quiz
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 