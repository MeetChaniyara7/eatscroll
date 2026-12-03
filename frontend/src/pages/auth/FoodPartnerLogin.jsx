import React, { useState } from 'react';
import '../../styles/auth-shared.css';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { loginFoodPartner } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const FoodPartnerLogin = () => {

  const navigate = useNavigate();
  const { login } = useAuth();
  const [ error, setError ] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const response = await loginFoodPartner(email, password);

      login(response.data.foodPartner, "partner"); // remember who is logged in
      toast.success("Welcome back!");
      navigate("/create-food"); // Redirect to create food page after login
    } catch (err) {
      // show the message sent by the backend, or a default one
      setError(getErrorMessage(err));
    }

  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="partner-login-title">
        <header>
          <h1 id="partner-login-title" className="auth-title">Partner login</h1>
          <p className="auth-subtitle">Access your dashboard and manage orders.</p>
        </header>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" placeholder="business@example.com" autoComplete="email" />
          </div>
          <div className="field-group">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" placeholder="Password" autoComplete="current-password" />
          </div>
          {error && <p className="error-text" role="alert">{error}</p>}
          <button className="auth-submit" type="submit">Sign In</button>
        </form>
        <div className="auth-alt-action">
          New partner? <Link to="/food-partner/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
};

export default FoodPartnerLogin;
