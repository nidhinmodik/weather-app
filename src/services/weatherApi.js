import axios from 'axios'
import dayjs from 'dayjs'


const API_KEY = import.meta.env.VITE_OWM_KEY
console.log('Loaded API key:', API_KEY);
const ONE_CALL = 'https://api.openweathermap.org/data/3.0/onecall'
const GEOCODING = 'https://api.openweathermap.org/geo/1.0/direct'



const sessionCache = new Map()


const safeGet = async (url, params) => {
    const key = url + JSON.stringify(params)
    if (sessionCache.has(key)) {
        const { ts, data } = sessionCache.get(key)
        // keep cache for 50s to satisfy 'not older than 60s' requirement
        if (Date.now() - ts < 50 * 1000) return data
    }
    try {
        const res = await axios.get(url, { params })
        sessionCache.set(key, { ts: Date.now(), data: res.data })
        return res.data
    } catch (err) {
        if (err.response) {
            // log server response so you can see status + body in console
            console.error('weatherApi error', err.response.status, err.response.data)
            if (err.response.status === 401) {
                throw new Error('OpenWeather 401 Unauthorized — check API key, plan, or API endpoint/version')
            }
        }
        throw err
    }
}


const getCityAll = async ({ lat, lon, units = 'metric' }) => {
    // onecall includes current, hourly, daily
    const data = await safeGet(ONE_CALL, { lat, lon, units, appid: API_KEY, exclude: 'minutely,alerts' })
    return data
}


const geocode = async (q, limit = 5) => {
    const data = await safeGet(GEOCODING, { q, limit, appid: API_KEY })
    return data // array of locations
}


export default { getCityAll, geocode }