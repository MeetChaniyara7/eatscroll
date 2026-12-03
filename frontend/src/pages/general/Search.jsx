import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { searchFoods } from '../../api/food'
import { getErrorMessage } from '../../api/client'
import { useFoodActions } from '../../hooks/useFoodActions'
import { CATEGORIES } from '../../utils/foodOptions'
import ReelFeed from '../../components/ReelFeed'
import EmptyState from '../../components/EmptyState'
import '../../styles/search.css'
import '../../styles/reels.css'
import '../../styles/skeleton.css'

// "up to" price options for the price filter
const PRICE_OPTIONS = [ 150, 250, 400 ]

const Search = () => {
  const [ query, setQuery ] = useState('')                    // what the user is typing
  const [ debouncedQuery, setDebouncedQuery ] = useState('')  // same text, but only after they stop typing
  const [ category, setCategory ] = useState('')
  const [ isVeg, setIsVeg ] = useState('')                    // "", "true" or "false"
  const [ maxPrice, setMaxPrice ] = useState('')
  const [ results, setResults ] = useState([])
  const [ isLoading, setIsLoading ] = useState(true)
  const [ openIndex, setOpenIndex ] = useState(null)          // which result is open as a reel
  const { likeVideo, saveVideo } = useFoodActions(setResults)

  // debounce: wait 400ms after the last key press before searching
  // (otherwise we would call the backend on every single letter)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 400)
    return () => clearTimeout(timer) // a new key press cancels the old timer
  }, [ query ])

  // search again whenever the text or a filter changes
  useEffect(() => {
    setIsLoading(true)
    searchFoods({ q: debouncedQuery, category, isVeg, maxPrice })
      .then(response => setResults(response.data.foodItems))
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [ debouncedQuery, category, isVeg, maxPrice ])

  const hasFilters = query || category || isVeg || maxPrice

  const clearAll = () => {
    setQuery('')
    setCategory('')
    setIsVeg('')
    setMaxPrice('')
  }

  // when a result is opened, show the reels starting from that result
  if (openIndex !== null) {
    const reelsFromHere = [ ...results.slice(openIndex), ...results.slice(0, openIndex) ]
    return (
      <div className="search-reels">
        <button type="button" className="search-reels__close" onClick={() => setOpenIndex(null)} aria-label="Back to search">
          ← Back
        </button>
        <ReelFeed items={reelsFromHere} onLike={likeVideo} onSave={saveVideo} />
      </div>
    )
  }

  return (
    <main className="search-page">
      <h1 className="search-title">Search</h1>

      <div className="search-box">
        <span className="search-box__icon" aria-hidden="true">🔍</span>
        <input
          type="search"
          placeholder="Search dishes or restaurants"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search dishes or restaurants"
        />
      </div>

      {/* category chips, scroll sideways on small screens */}
      <div className="filter-chips" role="group" aria-label="Category">
        <button type="button" className={`chip ${category === '' ? 'is-active' : ''}`} onClick={() => setCategory('')}>All</button>
        {CATEGORIES.map((item) => (
          <button key={item} type="button" className={`chip ${category === item ? 'is-active' : ''}`} onClick={() => setCategory(item)}>
            {item}
          </button>
        ))}
      </div>

      <div className="filter-row">
        <div className="filter-chips" role="group" aria-label="Food type">
          <button type="button" className={`chip ${isVeg === 'true' ? 'is-active' : ''}`} onClick={() => setIsVeg(isVeg === 'true' ? '' : 'true')}>
            <span className="veg-mark is-veg" aria-hidden="true" /> Veg
          </button>
          <button type="button" className={`chip ${isVeg === 'false' ? 'is-active' : ''}`} onClick={() => setIsVeg(isVeg === 'false' ? '' : 'false')}>
            <span className="veg-mark is-nonveg" aria-hidden="true" /> Non-veg
          </button>
        </div>

        <select className="filter-select" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Maximum price">
          <option value="">Any price</option>
          {PRICE_OPTIONS.map((price) => (
            <option key={price} value={price}>Up to ₹{price}</option>
          ))}
        </select>

        {hasFilters && <button type="button" className="filter-clear" onClick={clearAll}>Clear all</button>}
      </div>

      {isLoading && (
        <div className="result-grid">
          {[ 1, 2, 3, 4, 5, 6 ].map((n) => <span key={n} className="skeleton result-skeleton" />)}
        </div>
      )}

      {!isLoading && results.length === 0 && (
        <EmptyState title="No dishes found" message="Try another word or remove some filters." />
      )}

      {!isLoading && results.length > 0 && (
        <>
          <p className="result-count">{results.length} {results.length === 1 ? "dish" : "dishes"}</p>
          <div className="result-grid">
            {results.map((food, index) => (
              <button key={food._id} type="button" className="result-card" onClick={() => setOpenIndex(index)}>
                <video className="result-card__video" src={food.video + "#t=0.5"} muted preload="metadata" />
                <div className="result-card__info">
                  <span className="result-card__name">
                    {food.isVeg != null && <span className={`veg-mark ${food.isVeg ? 'is-veg' : 'is-nonveg'}`} aria-hidden="true" />}
                    {food.name}
                  </span>
                  <span className="result-card__meta">
                    {food.price != null && "₹" + food.price + " · "}{food.foodPartner?.name}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </main>
  )
}

export default Search
