import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Analysis.css';

const Analysis = () => {
  const [analysis, setAnalysis] = useState([]);
  const [weakTopics, setWeakTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      
      // Fetch general analysis
      const analysisResponse = await axios.get('http://localhost:8080/api/quizzes/analysis');
      setAnalysis(analysisResponse.data);
      
      // Fetch weak topics
      const weakTopicsResponse = await axios.get('http://localhost:8080/api/quizzes/weak-topics');
      setWeakTopics(weakTopicsResponse.data);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analysis:', error);
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        setError('Please login again to access the analysis.');
      } else {
        setError('Failed to load analysis. Please try again.');
      }
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="analysis-container">
        <div className="loading">Loading analysis...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analysis-container">
        <div className="error-message">{error}</div>
        <button onClick={fetchAnalysis} className="retry-button">Retry</button>
      </div>
    );
  }

  return (
    <div className="analysis-container">
      <div className="analysis-header">
        <h1>Your Performance Analysis</h1>
        <p>Review your quiz performance and identify areas for improvement</p>
      </div>

      <div className="analysis-content">
        <div className="analysis-section">
          <h2>Topic Performance</h2>
          {analysis.length > 0 ? (
            <div className="topic-scores">
              {analysis.map((topic, index) => (
                <div key={index} className="topic-score-card">
                  <h3>{topic.topicName}</h3>
                  <div className="score-details">
                    <div className="score-item">
                      <span className="label">Average Score:</span>
                      <span className="value">{topic.averageScore}%</span>
                    </div>
                    <div className="score-item">
                      <span className="label">Questions Attempted:</span>
                      <span className="value">{topic.questionsAttempted}</span>
                    </div>
                    <div className="score-item">
                      <span className="label">Correct Answers:</span>
                      <span className="value">{topic.correctAnswers}</span>
                    </div>
                  </div>
                  <div className="score-bar">
                    <div 
                      className="score-fill" 
                      style={{ width: `${topic.averageScore}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No analysis data available yet. Take some quizzes to see your performance!</p>
          )}
        </div>

        <div className="analysis-section">
          <h2>Areas for Improvement</h2>
          {weakTopics.length > 0 ? (
            <div className="weak-topics">
              {weakTopics.map((topic, index) => (
                <div key={index} className="weak-topic-card">
                  <h3>{topic.topicName}</h3>
                  <p>Score: {topic.averageScore}%</p>
                  <p className="recommendation">
                    Focus on this topic to improve your overall performance.
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p>Great job! No weak topics identified.</p>
          )}
        </div>

        <div className="analysis-actions">
          <button onClick={fetchAnalysis} className="refresh-button">
            Refresh Analysis
          </button>
        </div>
      </div>
    </div>
  );
};
export default Analysis; 