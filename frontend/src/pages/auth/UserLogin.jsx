import React, { useState } from 'react';
import '../../styles/auth-shared.css';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';
import AuthRoleToggle from '../../components/AuthRoleToggle';
import PasswordInput from '../../components/PasswordInput';
import GoogleLoginButton from '../../components/GoogleLoginButton';

const UserLogin = () => {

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
      const response = await loginUser(email, password);

      // admins log in on this page too: the backend tells us the role
      const role = response.data.role || "user";
      login(response.data.user, role); // remember who is logged in
      toast.success("Welcome back!");
      navigate(role === "admin" ? "/admin" : "/feed"); // Redirect to the feed (or the admin page) after login
    } catch (err) {
      // show the message sent by the backend, or a default one
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }

  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="user-login-title">
        <header>
          <Link to="/" className="auth-logo-link" aria-label="eatscroll home"><Logo /></Link>
          <h1 id="user-login-title" className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to continue your food journey.</p>
        </header>
        <AuthRoleToggle mode="login" />
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" className={fieldErrors.email ? "has-error" : ""} />
            {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
          </div>
          <div className="field-group">
            <label htmlFor="password">Password</label>
            <PasswordInput placeholder="••••••••" autoComplete="current-password" hasError={!!fieldErrors.password} />
            {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
          </div>
          <Link to="/forgot-password" className="auth-forgot">Forgot password?</Link>
          {error && <p className="error-text" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner" aria-hidden="true" />}
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <GoogleLoginButton />
        <div className="auth-alt-action">
          New here? <Link to="/user/register">Create account</Link>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
