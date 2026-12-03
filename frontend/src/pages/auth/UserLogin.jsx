import React, { useState } from 'react';
import '../../styles/auth-shared.css';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const UserLogin = () => {

  const navigate = useNavigate();
  const { login } = useAuth();
  const [ error, setError ] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const response = await loginUser(email, password);

      login(response.data.user, "user"); // remember who is logged in
      toast.success("Welcome back!");
      navigate("/"); // Redirect to home after login
    } catch (err) {
      // show the message sent by the backend, or a default one
      setError(getErrorMessage(err));
    }

  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="user-login-title">
        <header>
          <h1 id="user-login-title" className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to continue your food journey.</p>
        </header>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
          </div>
          <div className="field-group">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" placeholder="••••••••" autoComplete="current-password" />
          </div>
          {error && <p className="error-text" role="alert">{error}</p>}
          <button className="auth-submit" type="submit">Sign In</button>
        </form>
        <div className="auth-alt-action">
          New here? <Link to="/user/register">Create account</Link>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
