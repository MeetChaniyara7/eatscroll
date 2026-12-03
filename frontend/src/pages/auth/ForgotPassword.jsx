import React, { useState } from 'react';
import '../../styles/auth-shared.css';
import { Link, useSearchParams } from 'react-router-dom';
import { forgotPassword } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import Logo from '../../components/Logo';

// "Forgot password?" page: type your email, we email you a reset link
// /forgot-password            -> for users
// /forgot-password?role=partner -> for food partners
const ForgotPassword = () => {
  const [ searchParams ] = useSearchParams();
  const role = searchParams.get("role") === "partner" ? "partner" : "user";

  const [ error, setError ] = useState('');
  const [ sentMessage, setSentMessage ] = useState('');
  const [ previewUrl, setPreviewUrl ] = useState(''); // test inbox link (development only)
  const [ isSubmitting, setIsSubmitting ] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const email = e.target.email.value;
    if (!email.includes("@")) {
      setError("Please enter a valid email");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await forgotPassword(email, role);
      setSentMessage(response.data.message);
      setPreviewUrl(response.data.emailPreviewUrl || '');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const loginLink = role === "partner" ? "/food-partner/login" : "/user/login";

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="forgot-title">
        <header>
          <Link to="/" className="auth-logo-link" aria-label="eatscroll home"><Logo /></Link>
          <h1 id="forgot-title" className="auth-title">Forgot password?</h1>
          <p className="auth-subtitle">
            Enter the email of your {role === "partner" ? "food partner" : ""} account and we'll send you a link to choose a new password.
          </p>
        </header>

        {sentMessage ? (
          <div className="auth-message" role="status">
            <p>📧 {sentMessage}</p>
            <p className="small-note">The link works for 30 minutes. Check your spam folder too.</p>
            {/* only in development: open the fake test inbox */}
            {previewUrl && <a href={previewUrl} target="_blank" rel="noreferrer">Open test email (development only)</a>}
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
            </div>
            {error && <p className="error-text" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting && <span className="spinner" aria-hidden="true" />}
              {isSubmitting ? "Sending..." : "Send reset link"}
            </button>
          </form>
        )}

        <div className="auth-alt-action">
          Remembered it? <Link to={loginLink}>Back to login</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
