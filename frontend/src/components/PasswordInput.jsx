import React, { useState } from 'react'

// how strong is the password? returns 0 (empty) to 4 (strong)
const getPasswordStrength = (password) => {
  if (!password) return 0

  let score = 0
  if (password.length >= 6) score++
  if (password.length >= 10) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++ // upper and lower case
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score++ // number or symbol

  return Math.max(score, 1) // anything typed is at least "weak"
}

const strengthLabels = [ "", "Weak", "Okay", "Good", "Strong" ]

// password field with a show / hide button
// showStrength={true} also shows a strength bar (used on register pages)
const PasswordInput = ({ id = "password", placeholder, autoComplete, showStrength = false, hasError = false }) => {
  const [ isVisible, setIsVisible ] = useState(false)
  const [ strength, setStrength ] = useState(0)

  return (
    <>
      <div className="password-wrapper">
        <input
          id={id}
          name={id}
          type={isVisible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={hasError ? "has-error" : ""}
          aria-invalid={hasError}
          onChange={(e) => setStrength(getPasswordStrength(e.target.value))}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setIsVisible(!isVisible)}
          aria-label={isVisible ? "Hide password" : "Show password"}
        >
          {isVisible ? "Hide" : "Show"}
        </button>
      </div>

      {showStrength && strength > 0 && (
        <div className="password-strength" aria-live="polite">
          <div className="password-strength__bar">
            {/* 4 small bars, coloured up to the current strength */}
            {[ 1, 2, 3, 4 ].map((level) => (
              <span key={level} className={level <= strength ? `is-filled strength-${strength}` : ""} />
            ))}
          </div>
          <span className="password-strength__label">{strengthLabels[ strength ]}</span>
        </div>
      )}
    </>
  )
}

export default PasswordInput
