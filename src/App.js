import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Landing from './components/layout/Landing';
import Register from './components/auth/Register';
import Login from './components/auth/Login';
import Notes from './components/notes/Notes';
import Profile from './components/profile/Profile';
import Tests from './components/tests/Tests';
import Test from './components/tests/Test';
import TestResult from './components/tests/TestResult';
import PrivateRoute from './components/routing/PrivateRoute';
import './App.css';
import setAuthToken from './utils/setAuthToken';

if (localStorage.token) {
  setAuthToken(localStorage.token);
}

const App = () => {
  const [auth, setAuth] = useState({
    token: localStorage.getItem('token'),
    isAuthenticated: null,
    loading: true,
    user: null
  });

  useEffect(() => {
    if (localStorage.token) {
      setAuthToken(localStorage.token);
      setAuth({ token: localStorage.token, isAuthenticated: true, loading: false });
    } else {
      setAuth({ token: null, isAuthenticated: false, loading: false });
    }
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    setAuth({ token: null, isAuthenticated: false, loading: false, user: null });
  };

  return (
    <Router>
      <Navbar auth={auth} logout={logout} />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<Register setAuth={setAuth} />} />
        <Route path="/login" element={<Login setAuth={setAuth} />} />
        <Route
          path="/notes"
          element={
            <PrivateRoute auth={auth}>
              <Notes />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute auth={auth}>
              <Profile auth={auth} />
            </PrivateRoute>
          }
        />
        <Route
          path="/tests"
          element={
            <PrivateRoute auth={auth}>
              <Tests />
            </PrivateRoute>
          }
        />
        <Route
          path="/test/:id"
          element={
            <PrivateRoute auth={auth}>
              <Test />
            </PrivateRoute>
          }
        />
        <Route
          path="/test-result/:id"
          element={
            <PrivateRoute auth={auth}>
              <TestResult />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
