import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'


export default function WindChart({ hourly }) {
    const data = hourly.map(h => ({ time: new Date(h.dt * 1000).toLocaleTimeString([], { hour: '2-digit' }), wind: h.wind_speed }))
    return (
        <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data}><XAxis dataKey="time" /><YAxis /><Tooltip /><Bar dataKey="wind" /></BarChart>
        </ResponsiveContainer>
    )
}