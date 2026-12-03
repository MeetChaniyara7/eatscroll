import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/auth-shared.css';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';
import AuthRoleToggle from '../../components/AuthRoleToggle';
import PasswordInput from '../../components/PasswordInput';
import GoogleLoginButton from '../../components/GoogleLoginButton';

const UserRegister = () => {

    const navigate = useNavigate();
    const { login } = useAuth();
    const [ error, setError ] = useState('');
    const [ fieldErrors, setFieldErrors ] = useState({});
    const [ isSubmitting, setIsSubmitting ] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const firstName = e.target.firstName.value;
        const lastName = e.target.lastName.value;
        const email = e.target.email.value;
        const password = e.target.password.value;

        // check the fields before sending them to the backend
        const errors = {};
        if (!firstName.trim()) errors.firstName = "Please enter your first name";
        if (!email.includes("@")) errors.email = "Please enter a valid email";
        if (password.length < 6) errors.password = "Password must be at least 6 characters";

        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setIsSubmitting(true);

        try {
            const fullName = (firstName + " " + lastName).trim();
            const response = await registerUser(fullName, email, password);

            login(response.data.user, "user"); // remember who is logged in
            toast.success("Account created!");
            navigate("/feed")
        } catch (err) {
            // show the message sent by the backend, or a default one
            setError(getErrorMessage(err));
        } finally {
            setIsSubmitting(false);
        }

    };

    return (
        <div className="auth-page-wrapper">
            <div className="auth-card" role="region" aria-labelledby="user-register-title">
                <header>
                    <Link to="/" className="auth-logo-link" aria-label="eatscroll home"><Logo /></Link>
                    <h1 id="user-register-title" className="auth-title">Create your account</h1>
                    <p className="auth-subtitle">Join to explore and enjoy delicious meals.</p>
                </header>
                <AuthRoleToggle mode="register" />
                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="two-col">
                        <div className="field-group">
                            <label htmlFor="firstName">First Name</label>
                            <input id="firstName" name="firstName" placeholder="Jane" autoComplete="given-name" className={fieldErrors.firstName ? "has-error" : ""} />
                            {fieldErrors.firstName && <p className="field-error">{fieldErrors.firstName}</p>}
                        </div>
                        <div className="field-group">
                            <label htmlFor="lastName">Last Name</label>
                            <input id="lastName" name="lastName" placeholder="Doe" autoComplete="family-name" />
                        </div>
                    </div>
                    <div className="field-group">
                        <label htmlFor="email">Email</label>
                        <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" className={fieldErrors.email ? "has-error" : ""} />
                        {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
                    </div>
                    <div className="field-group">
                        <label htmlFor="password">Password</label>
                        <PasswordInput placeholder="At least 6 characters" autoComplete="new-password" showStrength={true} hasError={!!fieldErrors.password} />
                        {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
                    </div>
                    {error && <p className="error-text" role="alert">{error}</p>}
                    <button className="auth-submit" type="submit" disabled={isSubmitting}>
                        {isSubmitting && <span className="spinner" aria-hidden="true" />}
                        {isSubmitting ? "Creating account..." : "Sign Up"}
                    </button>
                </form>
        <GoogleLoginButton />
                <div className="auth-alt-action">
                    Already have an account? <Link to="/user/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
};

export default UserRegister;
