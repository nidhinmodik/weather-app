import { createSlice } from '@reduxjs/toolkit'
const load = () => ({ unit: localStorage.getItem('unit') || 'metric' })
const slice = createSlice({
    name: 'prefs',
    initialState: load(),
    reducers: {
        setUnit(state, action) { state.unit = action.payload; localStorage.setItem('unit', action.payload) }
    }
})
export const { setUnit } = slice.actions
export default slice.reducer