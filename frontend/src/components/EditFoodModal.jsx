import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { updateFood } from '../api/food'
import { getErrorMessage } from '../api/client'
import { CATEGORIES, MAX_DESCRIPTION_LENGTH } from '../utils/foodOptions'
import '../styles/edit-food-modal.css'

// pop-up form to edit a food's details (the video can't be changed)
// Props:
// - food: the food to edit
// - onClose: close without saving
// - onSaved(updatedFood): called after a successful save
const EditFoodModal = ({ food, onClose, onSaved }) => {
  // start the form with the food's current values
  const [ name, setName ] = useState(food.name || '')
  const [ price, setPrice ] = useState(food.price ?? '')
  const [ category, setCategory ] = useState(food.category || '')
  const [ isVeg, setIsVeg ] = useState(food.isVeg == null ? '' : String(food.isVeg))
  const [ tags, setTags ] = useState((food.tags || []).join(', '))
  const [ description, setDescription ] = useState(food.description || '')
  const [ isSaving, setIsSaving ] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name.trim()) {
      toast.error("Food name is required")
      return
    }

    setIsSaving(true)
    try {
      const response = await updateFood(food._id, { name, price, category, isVeg, tags, description })
      toast.success("Food updated")
      onSaved(response.data.food)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      {/* stopPropagation: clicking inside the form should not close it */}
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-food-title" onClick={(e) => e.stopPropagation()}>
        <header className="modal__header">
          <h2 id="edit-food-title">Edit dish</h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close">✕</button>
        </header>

        <form className="modal__form" onSubmit={handleSubmit}>
          <label className="modal__field">
            <span>Name</span>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <div className="modal__row">
            <label className="modal__field">
              <span>Price (₹)</span>
              <input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} />
            </label>
            <label className="modal__field">
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">No category</option>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="modal__field">
            <span>Food type</span>
            <select value={isVeg} onChange={(e) => setIsVeg(e.target.value)}>
              <option value="">Not set</option>
              <option value="true">Veg</option>
              <option value="false">Non-veg</option>
            </select>
          </label>

          <label className="modal__field">
            <span>Tags (separate with commas)</span>
            <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} />
          </label>

          <label className="modal__field">
            <span>Description ({description.length} / {MAX_DESCRIPTION_LENGTH})</span>
            <textarea rows={3} maxLength={MAX_DESCRIPTION_LENGTH} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>

          <div className="modal__actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving && <span className="spinner" aria-hidden="true" />}
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditFoodModal
