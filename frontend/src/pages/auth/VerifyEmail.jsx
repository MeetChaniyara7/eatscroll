import React, { useEffect, useRef, useState } from 'react';
import '../../styles/auth-shared.css';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyEmail } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';

// opened from the "Verify your email" email: /verify-email?token=...&role=user
// it checks the link straight away and shows the result
const VerifyEmail = () => {
  const [ searchParams ] = useSearchParams();
  const token = searchParams.get("token");
  const role = searchParams.get("role") === "partner" ? "partner" : "user";
  const { account, role: loggedInRole, login } = useAuth();

  const [ status, setStatus ] = useState(token ? "checking" : "error"); // "checking", "done" or "error"
  const [ message, setMessage ] = useState(token ? "" : "This link is not complete. Please open the link from the email again.");
  const hasSent = useRef(false); // send the request only once

  useEffect(() => {
    if (!token || hasSent.current) return;
    hasSent.current = true;

    verifyEmail(token, role)
      .then(response => {
        setStatus("done");
        setMessage(response.data.message);
      })
      .catch(err => {
        setStatus("error");
        setMessage(getErrorMessage(err));
      });
  }, [ token, role ]);

  // if this account is logged in here, hide the "please verify" banner straight away
  useEffect(() => {
    if (status === "done" && account && loggedInRole === role && !account.isEmailVerified) {
      login({ ...account, isEmailVerified: true }, role);
    }
  }, [ status, account, loggedInRole, role, login ]);

  // where to go next
  let nextLink = role === "partner" ? "/food-partner/login" : "/user/login";
  if (account) nextLink = loggedInRole === "partner" ? "/dashboard" : "/feed";

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="verify-title">
        <header>
          <Link to="/" className="auth-logo-link" aria-label="eatscroll home"><Logo /></Link>
          <h1 id="verify-title" className="auth-title">
            {status === "checking" && "Checking your link..."}
            {status === "done" && "Email verified ✓"}
            {status === "error" && "Link not working"}
          </h1>
        </header>

        {message && <p className={status === "error" ? "error-text" : "auth-message"} role="status">{message}</p>}

        {status !== "checking" && (
          <Link to={nextLink} className="auth-submit not-found-link">{account ? "Continue" : "Go to login"}</Link>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
