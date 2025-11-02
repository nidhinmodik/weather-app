import React, { useState, useRef, useEffect } from 'react'
import weatherApi from '../services/weatherApi'
import { useDispatch } from 'react-redux'
import { addFavorite } from '../features/favoritesSlice'
import './SearchBar.css'

export default function SearchBar() {
    const [q, setQ] = useState('')
    const [suggests, setSuggests] = useState([])
    const [highlight, setHighlight] = useState(-1)
    const dispatch = useDispatch()
    const debounceRef = useRef(null)
    const listRef = useRef(null)

    // debounced lookup
    useEffect(() => {
        if (!q || q.length < 2) {
            setSuggests([])
            setHighlight(-1)
            return
        }
        clearTimeout(debounceRef.current)
        debounceRef.current = setTimeout(async () => {
            try {
                const res = await weatherApi.geocode(q, 5)
                setSuggests(res.map(r => ({ name: `${r.name}, ${r.country}`, lat: r.lat, lon: r.lon })))
                setHighlight(-1)
            } catch (err) {
                console.error(err)
            }
        }, 300)
        return () => clearTimeout(debounceRef.current)
    }, [q])

    const onChange = (e) => {
        setQ(e.target.value)
    }

    const pick = (s) => {
        if (!s) return
        const key = `${s.name.replace(/[^a-z0-9]/gi, '')}_${s.lat}_${s.lon}`
        dispatch(addFavorite({ cityKey: key, name: s.name, lat: s.lat, lon: s.lon }))
        setQ('')
        setSuggests([])
        setHighlight(-1)
    }

    const onKeyDown = async (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault()
            const next = Math.min((highlight < 0 ? -1 : highlight) + 1, suggests.length - 1)
            setHighlight(next)
            scrollIntoView(next)
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            const prevIndex = Math.max((highlight < 0 ? suggests.length : highlight) - 1, 0)
            setHighlight(prevIndex)
            scrollIntoView(prevIndex)
        } else if (e.key === 'Enter') {
            e.preventDefault()
            if (highlight >= 0 && suggests[highlight]) {
                pick(suggests[highlight])
                return
            }
            if (suggests.length > 0) {
                pick(suggests[0])
                return
            }
            // fallback: try to geocode typed query and pick first result
            try {
                const res = await weatherApi.geocode(q, 1)
                if (res && res.length) {
                    const r = res[0]
                    pick({ name: `${r.name}, ${r.country}`, lat: r.lat, lon: r.lon })
                }
            } catch (err) {
                console.error(err)
            }
        } else if (e.key === 'Escape') {
            setSuggests([])
            setHighlight(-1)
        }
    }

    const scrollIntoView = (index) => {
        const ul = listRef.current
        if (!ul || index < 0) return
        const child = ul.children[index]
        if (child) child.scrollIntoView({ block: 'nearest' })
    }

    return (
        <div className="hero-search">
            <h1 className="hero-title">The Only Weather Forecast You Need</h1>
            <div className="searchbar" role="search" aria-label="Search city">
                <span className="icon search-icon" aria-hidden>
                    {/* magnifier */}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="7"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                </span>
                <input
                    value={q}
                    onChange={onChange}
                    onKeyDown={onKeyDown}
                    placeholder="Enter location..."
                    aria-autocomplete="list"
                    aria-controls="search-suggests"
                    aria-activedescendant={highlight >= 0 ? `sugg-${highlight}` : undefined}
                />
                <button
                    type="button"
                    className="icon action-icon"
                    title="Use current location"
                    onClick={async () => {
                        if (!navigator.geolocation) return
                        navigator.geolocation.getCurrentPosition(async (pos) => {
                            try {
                                const { latitude: lat, longitude: lon } = pos.coords
                                // reverse geocode if available
                                const res = await weatherApi.reverseGeocode(lat, lon)
                                const name = res && res.length ? `${res[0].name}, ${res[0].country}` : `Lat ${lat.toFixed(2)}, Lon ${lon.toFixed(2)}`
                                pick({ name, lat, lon })
                            } catch (err) {
                                console.error(err)
                            }
                        }, (err) => console.error(err))
                    }}
                >
                    {/* location icon */}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2v6"></path>
                        <path d="M12 22s8-4.5 8-11a8 8 0 10-16 0c0 6.5 8 11 8 11z"></path>
                    </svg>
                </button>

                <div className="suggests" role="listbox" id="search-suggests" ref={listRef}>
                    {suggests.map((s, i) => (
                        <div
                            id={`sugg-${i}`}
                            key={`${s.name}_${s.lat}_${s.lon}`} // more stable key
                            role="option"
                            aria-selected={highlight === i}
                            tabIndex={0}
                            className={`sugg-item ${highlight === i ? 'highlight' : ''}`}
                            onMouseDown={(ev) => { /* prevent input blur before click completes */ ev.preventDefault() }}
                            onClick={() => pick(s)}
                            onTouchStart={() => pick(s)}
                            onMouseEnter={() => setHighlight(i)}
                        >
                            {s.name}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}