import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/auth-shared.css';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { registerFoodPartner } from '../../api/auth';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';
import AuthRoleToggle from '../../components/AuthRoleToggle';
import PasswordInput from '../../components/PasswordInput';

const FoodPartnerRegister = () => {

  const navigate = useNavigate();
  const { login } = useAuth();
  const [ error, setError ] = useState('');
  const [ fieldErrors, setFieldErrors ] = useState({});
  const [ isSubmitting, setIsSubmitting ] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const businessName = e.target.businessName.value;
    const contactName = e.target.contactName.value;
    const phone = e.target.phone.value;
    const email = e.target.email.value;
    const password = e.target.password.value;
    const address = e.target.address.value;

    // check the fields before sending them to the backend
    const errors = {};
    if (!businessName.trim()) errors.businessName = "Please enter your business name";
    if (!contactName.trim()) errors.contactName = "Please enter a contact name";
    if (!phone.trim()) errors.phone = "Please enter a phone number";
    if (!email.includes("@")) errors.email = "Please enter a valid email";
    if (password.length < 6) errors.password = "Password must be at least 6 characters";
    if (!address.trim()) errors.address = "Please enter your address";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    registerFoodPartner({
      name:businessName,
      contactName,
      phone,
      email,
      password,
      address
    })
      .then(response => {
        login(response.data.foodPartner, "partner"); // remember who is logged in
        toast.success("Partner account created!");
        navigate("/create-food"); // Redirect to create food page after successful registration
      })
      .catch(err => {
        // show the message sent by the backend, or a default one
        setError(getErrorMessage(err));
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="partner-register-title">
        <header>
          <Link to="/" className="auth-logo-link" aria-label="eatscroll home"><Logo /></Link>
          <h1 id="partner-register-title" className="auth-title">Partner sign up</h1>
          <p className="auth-subtitle">Grow your business with our platform.</p>
        </header>
        <AuthRoleToggle mode="register" />
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="businessName">Business Name</label>
            <input id="businessName" name="businessName" placeholder="Tasty Bites" autoComplete="organization" className={fieldErrors.businessName ? "has-error" : ""} />
            {fieldErrors.businessName && <p className="field-error">{fieldErrors.businessName}</p>}
          </div>
          <div className="two-col">
            <div className="field-group">
              <label htmlFor="contactName">Contact Name</label>
              <input id="contactName" name="contactName" placeholder="Jane Doe" autoComplete="name" className={fieldErrors.contactName ? "has-error" : ""} />
              {fieldErrors.contactName && <p className="field-error">{fieldErrors.contactName}</p>}
            </div>
            <div className="field-group">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" placeholder="+91 98765 43210" autoComplete="tel" className={fieldErrors.phone ? "has-error" : ""} />
              {fieldErrors.phone && <p className="field-error">{fieldErrors.phone}</p>}
            </div>
          </div>
          <div className="field-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" placeholder="business@example.com" autoComplete="email" className={fieldErrors.email ? "has-error" : ""} />
            {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
          </div>
          <div className="field-group">
            <label htmlFor="password">Password</label>
            <PasswordInput placeholder="At least 6 characters" autoComplete="new-password" showStrength={true} hasError={!!fieldErrors.password} />
            {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
          </div>
          <div className="field-group">
            <label htmlFor="address">Address</label>
            <input id="address" name="address" placeholder="123 Market Street" autoComplete="street-address" className={fieldErrors.address ? "has-error" : ""} />
            {fieldErrors.address
              ? <p className="field-error">{fieldErrors.address}</p>
              : <p className="small-note">Full address helps customers find you faster.</p>}
          </div>
          {error && <p className="error-text" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner" aria-hidden="true" />}
            {isSubmitting ? "Creating account..." : "Create Partner Account"}
          </button>
        </form>
        <div className="auth-alt-action">
          Already a partner? <Link to="/food-partner/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default FoodPartnerRegister;
