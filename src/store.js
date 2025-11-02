import { configureStore } from '@reduxjs/toolkit'
import weatherReducer from './features/weatherSlice'
import favoritesReducer from './features/favoritesSlice'
import prefsReducer from './features/prefsSlice'


const store = configureStore({
    reducer: {
        weather: weatherReducer,
        favorites: favoritesReducer,
        prefs: prefsReducer,
    },
})


export default store