import { createSlice } from '@reduxjs/toolkit'


const load = () => {
    try { return JSON.parse(localStorage.getItem('favorites_v1') || '[]') } catch { return [] }
}


const initialState = {
    list: load(), // array of { cityKey, name, lat, lon }
}


const slice = createSlice({
    name: 'favorites',
    initialState,
    reducers: {
        addFavorite(state, action) {
            state.list.push(action.payload)
            localStorage.setItem('favorites_v1', JSON.stringify(state.list))
        },
        removeFavorite(state, action) {
            state.list = state.list.filter(c => c.cityKey !== action.payload)
            localStorage.setItem('favorites_v1', JSON.stringify(state.list))
        }
    }
})
export const { addFavorite, removeFavorite } = slice.actions
export default slice.reducer