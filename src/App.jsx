import React, { useEffect } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import CityDetail from './components/CityDetail'
import SearchBar from './components/SearchBar'
import { useDispatch, useSelector } from 'react-redux'
import { setUnit } from './features/prefsSlice'
import './App.css' // added import for styles
import bg from './assets/448f330488f497321991d856c6d43d53.jpg'

export default function App() {
  const dispatch = useDispatch()
  const unit = useSelector(state => state.prefs?.unit || 'metric') // read current unit
  const navigate = useNavigate()

  useEffect(() => {
    const interval = setInterval(() => {
      // dispatch actions to refresh favorites (not shown fully)
    }, 50 * 1000)
    return () => clearInterval(interval)
  }, [dispatch])

  return (
    <div
      className="app"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minHeight: '100vh'
      }}
    >
      <nav className="topbar">
        <button
          type="button"
          className="home-btn"
          onClick={() => navigate('/')}
          aria-label="Go to Weather Dashboard"
        >
          Weather Dashboard
        </button>

        {/* new wrapper: search + centered prefs below it */}
        <div className="search-wrap">
          <SearchBar />
          <div className="prefs" role="tablist" aria-label="Temperature units">
            <button
              type="button"
              className={`unit-btn ${unit === 'metric' ? 'active' : ''}`}
              aria-pressed={unit === 'metric'}
              onClick={() => dispatch(setUnit('metric'))}
              title="Celsius"
            >
              °C
            </button>
            <button
              type="button"
              className={`unit-btn ${unit === 'imperial' ? 'active' : ''}`}
              aria-pressed={unit === 'imperial'}
              onClick={() => dispatch(setUnit('imperial'))}
              title="Fahrenheit"
            >
              °F
            </button>
          </div>
        </div>

      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/city/:cityKey" element={<CityDetail />} />
        </Routes>
      </main>
    </div>
  )
}