import React from 'react'
import '../styles/food-grid.css'

// grid of dish tiles (video thumbnail + name + price + restaurant)
// Props:
// - foods: list of foods
// - onOpen(index): called when a tile is tapped
const FoodGrid = ({ foods, onOpen }) => {
  return (
    <div className="food-grid">
      {foods.map((food, index) => (
        <button key={food._id} type="button" className="food-card" onClick={() => onOpen(index)}>
          {/* "#t=0.5" shows a frame from 0.5s as the thumbnail */}
          <video className="food-card__video" src={food.video + "#t=0.5"} muted preload="metadata" />
          <div className="food-card__info">
            <span className="food-card__name">
              {food.isVeg != null && <span className={`veg-mark ${food.isVeg ? 'is-veg' : 'is-nonveg'}`} aria-hidden="true" />}
              {food.name}
            </span>
            <span className="food-card__meta">
              {food.price != null && "₹" + food.price + " · "}{food.foodPartner?.name}
            </span>
          </div>
        </button>
      ))}
    </div>
  )
}

export default FoodGrid
