import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import './Dashboard.css'
import bg from '../assets/448f330488f497321991d856c6d43d53.jpg';

export default function Dashboard() {
    const favorites = useSelector(state => state.favorites?.list || [])
    const [weatherDetails, setWeatherDetails] = useState({}) // map key -> { humidity, wind }

    // stable composite key: prefer cityKey (unique), otherwise use sanitized name + coords
    const compositeKey = item => {
        const id = item.cityKey ?? item.id ?? item.name ?? item.city ?? 'place';
        const lat = (item.lat ?? '').toString();
        const lon = (item.lon ?? '').toString();
        const sanitize = s => String(s).replace(/[,\s\/\\]+/g, '_');
        return `${sanitize(id)}_${sanitize(lat)}_${sanitize(lon)}`;
    };
    
    // fetch minimal current humidity & wind for favorites (uses Open-Meteo — no API key)
    useEffect(() => {
        if (!favorites || favorites.length === 0) return;

        const toFetch = favorites
            .map(f => ({ key: compositeKey(f), lat: f.lat, lon: f.lon }))
            .filter(({ key }) => !weatherDetails[key]); // only fetch missing

        if (toFetch.length === 0) return;

        (async () => {
            const newDetails = {};
            await Promise.all(toFetch.map(async ({ key, lat, lon }) => {
                if (lat == null || lon == null) return;
                try {
                    // Open-Meteo: current_weather + hourly relative humidity (no api key)
                    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current_weather=true&hourly=relativehumidity_2m&timezone=UTC`;
                    const res = await fetch(url);
                    if (!res.ok) return;
                    const json = await res.json();
                    // get current time returned by API and find matching humidity value
                    const currentTime = json?.current_weather?.time;
                    let humidity = null;
                    if (currentTime && Array.isArray(json?.hourly?.time) && Array.isArray(json?.hourly?.relativehumidity_2m)) {
                        const idx = json.hourly.time.indexOf(currentTime);
                        if (idx >= 0) humidity = json.hourly.relativehumidity_2m[idx];
                    }
                    const wind = json?.current_weather?.windspeed ?? null;
                    newDetails[key] = {
                        humidity: humidity != null ? `${Math.round(humidity)}%` : '—',
                        wind: wind != null ? `${wind} m/s` : '—'
                    };
                } catch (err) {
                    // network / parse error — ignore per-item
                    newDetails[key] = { humidity: '—', wind: '—' };
                }
            }));
            // merge in
            setWeatherDetails(prev => ({ ...prev, ...newDetails }));
        })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [favorites])
    
    // attach original index so we can produce unique fallback keys and better diagnostics
    const keyedPairs = (favorites || []).map((item, index) => [compositeKey(item), { ...item, _origIndex: index }]);
    // keep last occurrence for each compositeKey (change to .reverse() logic if you prefer first)
    const dedupedItems = Array.from(new Map(keyedPairs).values());
    
    // diagnostics: find duplicates and show their original indices
    const allKeys = (favorites || []).map(compositeKey);
    const dupKeys = [...new Set(allKeys.filter((k, i, arr) => arr.indexOf(k) !== i))];
    if (dupKeys.length) {
        const details = dupKeys.map(k => ({
            key: k,
            indices: allKeys.reduce((acc, v, i) => (v === k ? acc.concat(i) : acc), [])
        }));
        console.warn('Duplicate dashboard items detected (composite key) — indices:', details);
    }
    
    // compute the final keys we'll render and log them for verification
    // ensure final rendered keys are guaranteed-unique by adding an occurrence suffix if needed
    const used = new Map(); // baseKey -> count
    const finalRenderKeys = dedupedItems.map((item, i) => {
        const base = item.cityKey ?? compositeKey(item);
        const seen = used.get(base) ?? 0;
        const key = seen === 0 ? base : `${base}#${seen}`;
        used.set(base, seen + 1);
        return key;
    });
    console.debug('Dashboard will render keys (len, unique):', finalRenderKeys.length, new Set(finalRenderKeys).size);
    console.debug('renderKeysPreview:', finalRenderKeys);
    
    return (
        <div className="dashboard">
            {/* background layer with ~40% opacity */}
            <div
                className="dashboard-bg"
                style={{
                    backgroundColor: 'linear-gradient(90deg, #8c8f95ff, #252526ff)',
                    // backgroundImage: `url(${bg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: 0.4
                }}
                aria-hidden="true"
            />
            <div className="dashboard-content">
                {/* <h2>Your Favorites</h2> */}
                <section className="favorites-section">
                    <h2 className="favorites-title">Your Favorites</h2>

                    <div className="favorites-grid" role="list">
                        {dedupedItems.map((item, idx) => {
                            const key = finalRenderKeys[idx];
                            const details = weatherDetails[compositeKey(item)] ?? {};
                            return (
                                <div key={key}>
                                    <article className="fav-card" role="listitem">
                                        <header className="card-header">
                                            <Link to={`/city/${item.cityKey}`} className="card-title">{item.name}</Link>
                                        </header>

                                        <div className="card-body">
                                            <div className="card-temp">
                                                {item.temp != null ? `${Math.round(item.temp)}${item.unitSymbol ?? '°'}` : '—'}
                                            </div>
                                            <div className="card-desc">{item.desc ?? ''}</div>
                                            <div className="card-meta">
                                                Humidity: {item.humidity ?? details.humidity ?? '—'} • Wind: {item.wind ?? details.wind ?? '—'}
                                            </div>
                                        </div>
                                    </article>
                                </div>
                            )
                        })}
                    </div>
                </section>
            </div>
        </div>
    )
 }