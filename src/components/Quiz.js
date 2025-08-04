import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Quiz.css';

const Quiz = () => {
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuiz();
  }, []);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/quizzes/personalized?count=5');
      setQuiz(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching quiz:', error);
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        setError('Please login again to access the quiz.');
      } else {
        setError('Failed to load quiz. Please try again.');
      }
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId, selectedAnswer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: selectedAnswer
    }));
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Quiz completed
      calculateScore();
      await saveQuizResults(); // Save results to backend
      setQuizCompleted(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const calculateScore = () => {
    let correctAnswers = 0;
    quiz.questions.forEach(question => {
      const userAnswer = answers[question.id];
      if (userAnswer === question.correctAnswer) {
        correctAnswers++;
      }
    });
    setScore(correctAnswers);
  };

  const saveQuizResults = async () => {
    try {
      await axios.post('http://localhost:8080/api/quizzes/submit', {
        answers: answers
      });
      console.log('Quiz results saved successfully');
    } catch (error) {
      console.error('Error saving quiz results:', error);
    }
  };

  const handleRetakeQuiz = () => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setQuizCompleted(false);
    setScore(0);
    fetchQuiz();
  };

  if (loading) {
    return (
      <div className="quiz-container">
        <div className="loading">Loading quiz...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-container">
        <div className="error-message">{error}</div>
        <button onClick={fetchQuiz} className="retry-button">Retry</button>
      </div>
    );
  }

  if (quizCompleted) {
    return (
      <div className="quiz-container">
        <div className="quiz-completed">
          <h2>Quiz Completed!</h2>
          <p>Your score: {score} out of {quiz.questions.length}</p>
          <p>Percentage: {Math.round((score / quiz.questions.length) * 100)}%</p>
          <div className="quiz-actions">
            <button onClick={handleRetakeQuiz} className="retake-button">
              Take Another Quiz
            </button>
            <button onClick={() => navigate('/analysis')} className="analysis-button">
              View Analysis
            </button>
            <button onClick={() => navigate('/dashboard')} className="dashboard-button">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="quiz-container">
        <div className="no-quiz">No quiz questions available.</div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const userAnswer = answers[currentQuestion.id];

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <h2>Personalized Quiz</h2>
        <div className="quiz-progress">
          Question {currentQuestionIndex + 1} of {quiz.questions.length}
        </div>
      </div>

      <div className="question-container">
        <div className="question">
          <h3>{currentQuestion.questionText}</h3>
        </div>

        <div className="options">
          {currentQuestion.options.map((option, index) => (
            <div key={index} className="option">
              <input
                type="radio"
                id={`option-${index}`}
                name={`question-${currentQuestion.id}`}
                value={option}
                checked={userAnswer === option}
                onChange={() => handleAnswerSelect(currentQuestion.id, option)}
              />
              <label htmlFor={`option-${index}`}>{option}</label>
            </div>
          ))}
        </div>

        <div className="question-navigation">
          <button
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
            className="nav-button"
          >
            Previous
          </button>
          
          <button
            onClick={handleNextQuestion}
            disabled={!userAnswer}
            className="nav-button"
          >
            {currentQuestionIndex === quiz.questions.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Quiz; 