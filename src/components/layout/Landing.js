import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1>Your Personal Prep Hub</h1>
        <p>Upload notes, create tests, and track your progress all in one place.</p>
        <div className="landing-buttons">
          <Link to="/register" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn">Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Landing;
