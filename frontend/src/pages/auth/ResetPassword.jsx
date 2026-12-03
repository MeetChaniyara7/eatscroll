import React, { useState } from 'react';
import '../../styles/auth-shared.css';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import Logo from '../../components/Logo';
import PasswordInput from '../../components/PasswordInput';

// opened from the "Reset your password" email: /reset-password?token=...&role=user
const ResetPassword = () => {
  const navigate = useNavigate();
  const [ searchParams ] = useSearchParams();
  const token = searchParams.get("token");
  const role = searchParams.get("role") === "partner" ? "partner" : "user";

  const [ error, setError ] = useState('');
  const [ isSubmitting, setIsSubmitting ] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("The two passwords don't match");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await resetPassword(token, role, password);
      toast.success(response.data.message);
      navigate(role === "partner" ? "/food-partner/login" : "/user/login");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="reset-title">
        <header>
          <Link to="/" className="auth-logo-link" aria-label="eatscroll home"><Logo /></Link>
          <h1 id="reset-title" className="auth-title">Choose a new password</h1>
        </header>

        {!token ? (
          <p className="error-text" role="alert">This link is not complete. Please open the link from the email again.</p>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="password">New password</label>
              <PasswordInput id="password" placeholder="At least 6 characters" autoComplete="new-password" showStrength={true} />
            </div>
            <div className="field-group">
              <label htmlFor="confirmPassword">Confirm new password</label>
              <PasswordInput id="confirmPassword" autoComplete="new-password" />
            </div>
            {error && <p className="error-text" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting && <span className="spinner" aria-hidden="true" />}
              {isSubmitting ? "Saving..." : "Save new password"}
            </button>
          </form>
        )}

        <div className="auth-alt-action">
          Link expired? <Link to={"/forgot-password" + (role === "partner" ? "?role=partner" : "")}>Get a new one</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
