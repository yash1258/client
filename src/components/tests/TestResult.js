import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const TestResult = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchResult = async () => {
      const res = await axios.get(`/api/quizzes/results/${id}`, {
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });
      setResult(res.data);
    };

    fetchResult();
  }, [id]);

  if (!result) {
    return <div>Loading...</div>;
  }

  return (
    <div className="test-result-container">
      <div className="test-result-header">
        <h1>Test Result</h1>
        <p>You scored {result.score} out of {result.quiz.questions.length}</p>
      </div>
      <div className="answers-container">
        {result.quiz.questions.map((question, index) => (
          <div key={question._id} className="answer-card">
            <h3>{index + 1}. {question.questionText}</h3>
            <div className="options">
              {question.options.map(option => (
                <p
                  key={option._id}
                  className={`option ${
                    result.answers.find(a => a.question === question._id).selectedOption === option._id
                      ? result.answers.find(a => a.question === question._id).isCorrect
                        ? 'correct'
                        : 'incorrect'
                      : ''
                  } ${option.isCorrect ? 'correct-answer' : ''}`}
                >
                  {option.optionText}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestResult;
