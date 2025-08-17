import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Tests = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [file, setFile] = useState(null);

  useEffect(() => {
    const fetchQuizzes = async () => {
      const res = await axios.get('/api/quizzes', {
        headers: {
          'x-auth-token': localStorage.getItem('token')
        }
      });
      setQuizzes(res.data);
    };

    fetchQuizzes();
  }, []);

  const onFileChange = e => {
    setFile(e.target.files[0]);
  };

  const onSubmit = async e => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('/api/quizzes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-auth-token': localStorage.getItem('token')
        }
      });
      setQuizzes([res.data, ...quizzes]);
      setFile(null);
    } catch (err) {
      console.error(err.response.data);
    }
  };

  return (
    <div className="tests-container">
      <div className="tests-hero-fab">
        <div className="tests-hero-content-fab">
          <h1>Unleash Your Potential</h1>
          <p>Transform your documents into interactive quizzes and conquer your exams.</p>
        </div>
      </div>
      <div className="upload-section-fab">
        <form onSubmit={onSubmit} className="upload-form-fab">
          <label htmlFor="file-upload-fab" className="custom-file-upload-fab">
            <i className="fas fa-cloud-upload-alt"></i>
            <span>{file ? file.name : 'Choose a file...'}</span>
          </label>
          <input id="file-upload-fab" type="file" onChange={onFileChange} />
          <button type="submit" className="btn btn-primary">Create Quiz</button>
        </form>
      </div>
      <div className="tests-grid-fab">
        {quizzes.map(quiz => (
          <div key={quiz._id} className="test-card-fab">
            <div className="test-card-inner-fab">
              <div className="test-card-front-fab">
                <h3>{quiz.title}</h3>
              </div>
              <div className="test-card-back-fab">
                <p>{quiz.questions.length} Questions</p>
                <Link to={`/test/${quiz._id}`} className="btn">Start Test</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Tests;
