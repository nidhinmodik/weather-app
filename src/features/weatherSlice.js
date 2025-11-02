import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import weatherApi from '../services/weatherApi'
import dayjs from 'dayjs'


// Thunk: fetch aggregated data for a city (current + hourly + daily + historical as needed)
export const fetchCityWeather = createAsyncThunk(
    'weather/fetchCityWeather',
    async ({ lat, lon, cityKey }, { getState, rejectWithValue }) => {
        try {
            // We ask the service to handle caching and rate limiting policies
            const data = await weatherApi.getCityAll({ lat, lon })
            return { cityKey, data, fetchedAt: Date.now() }
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)


const initialState = {
    cities: {}, // keyed by cityKey -> { data, status, fetchedAt }
    loading: false,
    error: null,
}


const slice = createSlice({
    name: 'weather',
    initialState,
    reducers: {
        clearCity(state, action) {
            delete state.cities[action.payload]
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCityWeather.pending, (state) => { state.loading = true; state.error = null })
            .addCase(fetchCityWeather.fulfilled, (state, action) => {
                const { cityKey, data, fetchedAt } = action.payload
                state.cities[cityKey] = { data, fetchedAt, status: 'idle' }
                state.loading = false
            })
            .addCase(fetchCityWeather.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload || action.error.message
            })
    }
})


export const { clearCity } = slice.actions
export default slice.reducer