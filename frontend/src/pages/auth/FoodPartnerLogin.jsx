import React, { useState } from 'react';
import '../../styles/auth-shared.css';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { loginFoodPartner } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';
import AuthRoleToggle from '../../components/AuthRoleToggle';
import PasswordInput from '../../components/PasswordInput';

const FoodPartnerLogin = () => {

  const navigate = useNavigate();
  const { login } = useAuth();
  const [ error, setError ] = useState('');
  const [ fieldErrors, setFieldErrors ] = useState({});
  const [ isSubmitting, setIsSubmitting ] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const email = e.target.email.value;
    const password = e.target.password.value;

    // check the fields before sending them to the backend
    const errors = {};
    if (!email.includes("@")) errors.email = "Please enter a valid email";
    if (!password) errors.password = "Please enter your password";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    try {
      const response = await loginFoodPartner(email, password);

      login(response.data.foodPartner, "partner"); // remember who is logged in
      toast.success("Welcome back!");
      navigate("/dashboard"); // Redirect to the dashboard after login
    } catch (err) {
      // show the message sent by the backend, or a default one
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }

  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="partner-login-title">
        <header>
          <Link to="/" className="auth-logo-link" aria-label="eatscroll home"><Logo /></Link>
          <h1 id="partner-login-title" className="auth-title">Partner login</h1>
          <p className="auth-subtitle">Upload dish videos and manage your store.</p>
        </header>
        <AuthRoleToggle mode="login" />
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" placeholder="business@example.com" autoComplete="email" className={fieldErrors.email ? "has-error" : ""} />
            {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
          </div>
          <div className="field-group">
            <label htmlFor="password">Password</label>
            <PasswordInput placeholder="Password" autoComplete="current-password" hasError={!!fieldErrors.password} />
            {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
          </div>
          <Link to="/forgot-password?role=partner" className="auth-forgot">Forgot password?</Link>
          {error && <p className="error-text" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner" aria-hidden="true" />}
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <div className="auth-alt-action">
          New partner? <Link to="/food-partner/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
};

export default FoodPartnerLogin;
