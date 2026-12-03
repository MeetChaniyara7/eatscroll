import React from 'react'
import { Link } from 'react-router-dom'
import Logo from '../../components/Logo'
import '../../styles/landing.css'

// sample food video shown inside the phone (free video from Pexels)
const DEMO_VIDEO = "https://videos.pexels.com/video-files/3298011/3298011-hd_1080_2048_25fps.mp4"

// the three "how it works" steps
const steps = [
  { title: "Scroll", text: "Watch short videos of real dishes from restaurants near you." },
  { title: "Save", text: "Like and save the dishes you want to try later." },
  { title: "Visit", text: "Open the restaurant's page and go eat it for real." }
]

// first page people see when they are not logged in
const Landing = () => {
  return (
    <div className="landing">
      <header className="landing-header">
        <Logo />
        <Link to="/user/login" className="landing-login">Log in</Link>
      </header>

      <main className="landing-hero">
        <section className="landing-text">
          <p className="landing-eyebrow">Food reels from local restaurants</p>
          <h1 className="landing-title">Hungry? <span>Scroll</span> first.</h1>
          <p className="landing-subtitle">
            See what a dish really looks like before you order. Short videos, straight from the kitchen.
          </p>

          <div className="landing-cards">
            <div className="landing-card">
              <h2>For Diners</h2>
              <p>Discover dishes and save your favourites.</p>
              <div className="landing-card-actions">
                <Link to="/user/register" className="btn btn-primary">Sign up</Link>
                <Link to="/user/login" className="btn btn-outline">Log in</Link>
              </div>
            </div>

            <div className="landing-card">
              <h2>For Restaurants</h2>
              <p>Upload dish videos and reach new customers.</p>
              <div className="landing-card-actions">
                <Link to="/food-partner/register" className="btn btn-primary">Join as partner</Link>
                <Link to="/food-partner/login" className="btn btn-outline">Partner login</Link>
              </div>
            </div>
          </div>
        </section>

        {/* phone mockup playing a food video */}
        <section className="landing-phone" aria-hidden="true">
          <div className="phone">
            <video className="phone-video" src={DEMO_VIDEO} autoPlay muted loop playsInline />
            <div className="phone-overlay">
              <span className="phone-store">Demo Kitchen</span>
              <span className="phone-dish">Fresh Garden Bowl · ₹249</span>
            </div>
          </div>
        </section>
      </main>

      <section className="landing-steps" aria-label="How it works">
        {steps.map((step, index) => (
          <div key={step.title} className="landing-step">
            <span className="landing-step-number">{index + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        ))}
      </section>

      <footer className="landing-footer">
        Built with MongoDB, Express, React and Node.js
      </footer>
    </div>
  )
}

export default Landing
