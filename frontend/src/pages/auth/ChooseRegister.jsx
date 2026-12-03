import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/auth-shared.css';
import Logo from '../../components/Logo';

const ChooseRegister = () => {
  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="choose-register-title">
        <header>
          <Link to="/" className="auth-logo-link" aria-label="eatscroll home"><Logo /></Link>
          <h1 id="choose-register-title" className="auth-title">Register</h1>
          <p className="auth-subtitle">Pick how you want to join the platform.</p>
        </header>
        <div className="auth-choices">
          <Link to="/user/register" className="auth-submit">
            Register as normal user
          </Link>
          <Link to="/food-partner/register" className="auth-submit is-secondary">
            Register as food partner
          </Link>
        </div>
        <div className="auth-alt-action">
          Already have an account? <Link to="/user/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default ChooseRegister;
