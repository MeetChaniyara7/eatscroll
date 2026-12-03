import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getMyFoods, deleteFood } from '../../api/food'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import EmptyState from '../../components/EmptyState'
import EditFoodModal from '../../components/EditFoodModal'
import DishStatsChart from '../../components/DishStatsChart'
import VerifyEmailBanner from '../../components/VerifyEmailBanner'
import PartnerApprovalBanner from '../../components/PartnerApprovalBanner'
import '../../styles/dashboard.css'
import '../../styles/skeleton.css'

// food partner's home page: all their dishes with stats, edit and delete
const Dashboard = () => {
  const { account } = useAuth()
  const [ foods, setFoods ] = useState([])
  const [ isLoading, setIsLoading ] = useState(true)
  const [ editingFood, setEditingFood ] = useState(null) // the food in the edit pop-up

  useEffect(() => {
    getMyFoods()
      .then(response => setFoods(response.data.foodItems))
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [])

  const handleDelete = async (food) => {
    // simple browser "are you sure?" box
    const isSure = window.confirm(`Delete "${food.name}"? This also removes its video, likes and comments.`)
    if (!isSure) return

    try {
      await deleteFood(food._id)
      setFoods((prev) => prev.filter((f) => f._id !== food._id))
      toast.success("Food deleted")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  // add up the numbers of all dishes for the tiles at the top
  let totalViews = 0
  let totalLikes = 0
  let totalSaves = 0
  let totalComments = 0

  foods.forEach((food) => {
    totalViews += food.views ?? 0
    totalLikes += food.likeCount ?? 0
    totalSaves += food.savesCount ?? 0
    totalComments += food.commentsCount ?? 0
  })

  // replace the old food with the edited one
  const handleSaved = (updatedFood) => {
    setFoods((prev) => prev.map((f) => f._id === updatedFood._id ? updatedFood : f))
    setEditingFood(null)
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">Hi {account?.name}, here's how your dishes are doing.</p>
        </div>
        <Link to="/create-food" className="btn btn-primary">+ Upload dish</Link>
      </header>

      <PartnerApprovalBanner />
      <VerifyEmailBanner />

      {!isLoading && foods.length > 0 && (
        <section className="dashboard-section" aria-labelledby="analytics-title">
          <h2 id="analytics-title" className="dashboard-section-title">Analytics</h2>

          <div className="stat-tiles">
            <div className="stat-tile">
              <span className="stat-tile__label">Views</span>
              <span className="stat-tile__value">{totalViews}</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile__label">Likes</span>
              <span className="stat-tile__value">{totalLikes}</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile__label">Saves</span>
              <span className="stat-tile__value">{totalSaves}</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile__label">Comments</span>
              <span className="stat-tile__value">{totalComments}</span>
            </div>
          </div>

          <DishStatsChart foods={foods} />
        </section>
      )}

      <section className="dashboard-section" aria-labelledby="dishes-title">
        <h2 id="dishes-title" className="dashboard-section-title">Your dishes ({foods.length})</h2>

        {isLoading && (
          <div className="dish-list">
            {[ 1, 2, 3 ].map((n) => <span key={n} className="skeleton dish-row-skeleton" />)}
          </div>
        )}

        {!isLoading && foods.length === 0 && (
          <EmptyState
            title="No dishes yet"
            message="Upload your first dish video so diners can find you."
            action={{ to: "/create-food", label: "Upload a dish" }}
          />
        )}

        {!isLoading && foods.length > 0 && (
          <div className="dish-list">
            {foods.map((food) => (
              <article key={food._id} className="dish-row">
                {/* "#t=0.5" shows a frame from 0.5s as the thumbnail */}
                <video className="dish-row__thumb" src={food.video + "#t=0.5"} muted preload="metadata" />

                <div className="dish-row__info">
                  <h3 className="dish-row__name">
                    {food.isVeg != null && <span className={`veg-mark ${food.isVeg ? 'is-veg' : 'is-nonveg'}`} aria-label={food.isVeg ? 'Veg' : 'Non-veg'} />}
                    {food.name}
                  </h3>
                  <p className="dish-row__meta">
                    {food.price != null ? "₹" + food.price : "No price"}
                    {food.category && " · " + food.category}
                  </p>
                  <ul className="dish-row__stats" aria-label="Stats">
                    <li>👁 {food.views ?? 0}</li>
                    <li>♥ {food.likeCount ?? 0}</li>
                    <li>🔖 {food.savesCount ?? 0}</li>
                    <li>💬 {food.commentsCount ?? 0}</li>
                  </ul>
                </div>

                <div className="dish-row__actions">
                  <button type="button" className="btn btn-outline" onClick={() => setEditingFood(food)}>Edit</button>
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(food)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {editingFood && (
        <EditFoodModal food={editingFood} onClose={() => setEditingFood(null)} onSaved={handleSaved} />
      )}
    </main>
  )
}

export default Dashboard
