import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ auth: { isAuthenticated, loading }, logout }) => {
  const authLinks = (
    <Fragment>
      <Link to="/profile" className="nav-link">Profile</Link>
      <Link to="/notes" className="nav-link">Notes</Link>
      <Link to="/tests" className="nav-link">Tests</Link>
      <a onClick={logout} href="#!" className="nav-link">
        <i className="fas fa-sign-out-alt"></i>{' '}
        <span className="hide-sm">Logout</span>
      </a>
    </Fragment>
  );

  const guestLinks = (
    <Fragment>
      <Link to="/register" className="nav-link">Register</Link>
      <Link to="/login" className="nav-link">Login</Link>
    </Fragment>
  );

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">IIT-JEE Prep</Link>
        <div className="navbar-links">
          {!loading && (isAuthenticated ? authLinks : guestLinks)}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
