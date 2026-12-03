import React from 'react'
import '../styles/star-rating.css'

// 5 stars
// - to SHOW a rating:   <StarRating value={4.3} />
// - to PICK a rating:   <StarRating value={rating} onChange={setRating} />  (each star becomes a button)
const StarRating = ({ value = 0, onChange }) => {
    const stars = [ 1, 2, 3, 4, 5 ]

    // picking mode
    if (onChange) {
        return (
            <div className="stars stars--input" role="radiogroup" aria-label="Your rating">
                {stars.map((star) => (
                    <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={value === star}
                        aria-label={star + (star === 1 ? " star" : " stars")}
                        className={star <= value ? "is-filled" : ""}
                        onClick={() => onChange(star)}
                    >
                        ★
                    </button>
                ))}
            </div>
        )
    }

    // showing mode: a star is filled when the rating reaches it (4.3 -> 4 filled stars, rounded)
    return (
        <span className="stars" aria-label={value + " out of 5 stars"}>
            {stars.map((star) => (
                <span key={star} className={star <= Math.round(value) ? "is-filled" : ""} aria-hidden="true">★</span>
            ))}
        </span>
    )
}

export default StarRating
