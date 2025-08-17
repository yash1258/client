import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Modal from 'react-modal';

Modal.setAppElement('#root');

const Test = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timer, setTimer] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const timerId = useRef(null);
  const [timerInput, setTimerInput] = useState('');

  const submitTest = useCallback(async () => {
    try {
      const res = await axios.post(`/api/quizzes/${id}/submit`, { answers }, {
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });
      console.log(res.data);
      navigate(`/test-result/${res.data._id}`);
    } catch (err) {
      console.error(err.response.data);
    }
  }, [id, answers, navigate]);

  useEffect(() => {
    const fetchQuiz = async () => {
      const res = await axios.get(`/api/quizzes/${id}`, {
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });
      setQuiz(res.data);
    };

    fetchQuiz();
  }, [id]);

  useEffect(() => {
    if (timer) {
      setTimeRemaining(timer * 60);
      timerId.current = setInterval(() => {
        setTimeRemaining(prevTime => {
          if (prevTime <= 1) {
            clearInterval(timerId.current);
            submitTest();
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerId.current);
  }, [timer, submitTest]);

  const selectOption = (questionId, optionId) => {
    const newAnswers = [...answers];
    const existingAnswer = newAnswers.find(a => a.questionId === questionId);
    if (existingAnswer) {
      existingAnswer.optionId = optionId;
    } else {
      newAnswers.push({ questionId, optionId });
    }
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };


  if (!quiz) {
    return <div>Loading...</div>;
  }

  if (!timer) {
    return (
      <div className="timer-modal-container">
        <div className="timer-modal">
          <h2>Set Test Duration</h2>
          <p>Enter the time in minutes.</p>
          <input
            type="number"
            value={timerInput}
            onChange={e => setTimerInput(e.target.value)}
            className="form-input"
            placeholder="e.g., 60"
          />
          <button className="btn btn-primary" onClick={() => setTimer(timerInput)}>
            Start Test
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];

  return (
    <div className="test-container">
      <div className="test-card">
        <div className="test-header">
          <h1>{quiz.title}</h1>
          <p>Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
          <div className="timer">
            Time Remaining: {Math.floor(timeRemaining / 60)}:{timeRemaining % 60 < 10 ? `0${timeRemaining % 60}` : timeRemaining % 60}
          </div>
        </div>
        <div className="question-container">
          <h2>{currentQuestion.questionText}</h2>
          <div className="options-container">
            {currentQuestion.options.map(option => (
              <button
                key={option._id}
                className={`option-btn ${answers.find(a => a.questionId === currentQuestion._id && a.optionId === option._id) ? 'selected' : ''}`}
                onClick={() => selectOption(currentQuestion._id, option._id)}
              >
                {option.optionText}
              </button>
            ))}
          </div>
        </div>
        <div className="test-navigation">
          <button className="btn" onClick={prevQuestion} disabled={currentQuestionIndex === 0}>Previous</button>
          {currentQuestionIndex < quiz.questions.length - 1 ? (
            <button className="btn btn-primary" onClick={nextQuestion}>Next</button>
          ) : (
            <button className="btn btn-primary" onClick={submitTest}>Submit</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Test;
