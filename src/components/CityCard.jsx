import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCityWeather } from '../features/weatherSlice'


export default function CityCard({ city }) {
    const dispatch = useDispatch()
    const weatherState = useSelector(s => s.weather.cities[city.cityKey])


    useEffect(() => {
        const shouldFetch = !weatherState || (Date.now() - (weatherState.fetchedAt || 0) > 50 * 1000)
        if (shouldFetch) dispatch(fetchCityWeather({ lat: city.lat, lon: city.lon, cityKey: city.cityKey }))
    }, [dispatch, city.cityKey])


    const current = weatherState?.data?.current


    return (
        <div className="city-card">
            <Link to={`/city/${city.cityKey}`}>
                <h3>{city.name}</h3>
                {current ? (
                    <div>
                        <div className="temp">{Math.round(current.temp)}°</div>
                        <div className="cond">{current.weather?.[0]?.description}</div>
                        <div className="meta">Humidity: {current.humidity}% ● Wind: {current.wind_speed} m/s</div>
                    </div>
                ) : <div>Loading...</div>}
            </Link>
        </div>
    )
}