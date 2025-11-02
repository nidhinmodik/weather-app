import React, { useEffect } from 'react'
import dayjs from 'dayjs'
import TempChart from './charts/TempChart'
import WindChart from './charts/WindChart'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCityWeather } from '../features/weatherSlice';
import './CityDetail.css'



export default function CityDetail() {
    const { cityKey } = useParams()
    const dispatch = useDispatch()
    const fav = useSelector(s => s.favorites.list.find(f => f.cityKey === cityKey))
    const weatherState = useSelector(s => s.weather.cities[cityKey])

    useEffect(() => {
        if (fav) dispatch(fetchCityWeather({ lat: fav.lat, lon: fav.lon, cityKey }))
    }, [dispatch, fav, cityKey])

    const data = weatherState?.data

    if (!data) return <div className="cd-loading">Loading...</div>

    const cur = data.current || {}
    const hourly = data.hourly || []
    const daily = data.daily || []

    const sunrise = cur.sunrise ? dayjs.unix(cur.sunrise).format('h:mm A') : '-'
    const sunset = cur.sunset ? dayjs.unix(cur.sunset).format('h:mm A') : '-'
    const humidity = cur.humidity ?? '-'
    const uv = cur.uvi ?? '-'
    const feels = cur.feels_like ? Math.round(cur.feels_like) : '-'
    const wind = cur.wind_speed ? `${cur.wind_speed} m/s` : '-'
    const description = cur.weather?.[0]?.description ?? ''

    return (
        <div className="city-detail-shell">
            <div className="hero-banner">
                <div className="hero-left">
                    <div className="location">{fav?.name}</div>
                    <div className="large-temp">{cur.temp ? Math.round(cur.temp) + '°' : '—'}</div>
                    <div className="desc">{description}</div>
                </div>
                <div className="hero-right">
                    <div className="sun-art" aria-hidden>🌄</div>
                    <div className="sun-times">{sunset} • Sunset</div>
                </div>
            </div>

            <div className="card chart-card">
                <div className="chart-title">Temperature — Precipitation — Wind</div>
                <div className="chart-area">
                    <TempChart hourly={hourly} />
                </div>
                <div className="week-strip">
                    {daily.slice(0, 7).map((d, i) => (
                        <div key={i} className="week-item">
                            <div className="wi-day">{dayjs.unix(d.dt).format('ddd')}</div>
                            <div className="wi-icon">{d.weather?.[0]?.main ?? '—'}</div>
                            <div className="wi-temps">{Math.round(d.temp?.min ?? 0)}° / {Math.round(d.temp?.max ?? 0)}°</div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="card compact">
                <div className="card-row">
                    <div>
                        <div className="label">Humidity</div>
                        <div className="value">{humidity}%</div>
                    </div>
                    <div>
                        <div className="label">UV Index</div>
                        <div className="value">{uv}</div>
                    </div>
                    <div>
                        <div className="label">Feels like</div>
                        <div className="value">{feels}°</div>
                    </div>
                    <div>
                        <div className="label">Wind</div>
                        <div className="value">{wind}</div>
                    </div>
                </div>
            </div>
            <div className="extras-row">


                <div className="right-extras">
                    <div className="card">
                        <h4>Wind (next 48h)</h4>
                        <WindChart hourly={hourly} />
                    </div>
                </div>
                
                <div className="left-extras">
                    <div className="card">
                        <h4>More details</h4>
                        <div className="details-grid">
                            <div><div className="d-label">Sunrise</div><div className="d-val">{sunrise}</div></div>
                            <div><div className="d-label">Pressure</div><div className="d-val">{cur.pressure ?? '-'} hPa</div></div>
                            <div><div className="d-label">Dew Point</div><div className="d-val">{cur.dew_point ? Math.round(cur.dew_point) + '°' : '-'}</div></div>
                            <div><div className="d-label">Chance Rain (next hr)</div><div className="d-val">{hourly[0]?.pop ? Math.round(hourly[0].pop * 100) + '%' : '-'}</div></div>
                        </div>
                    </div>
                </div>
            </div>





            <div className="cards-row">
                {/* <div className="card compact">
                    <div className="label">Monthly Rainfall</div>
                    <div className="value">45 mm</div>
                    <div className="note positive">+17% this year</div>
                </div> */}
            </div>

        </div>
    )
}