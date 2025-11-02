import React from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Brush } from 'recharts'


export default function TempChart({ hourly }) {
    const data = hourly.map(h => ({
        time: new Date(h.dt * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        temp: Math.round(h.temp),
        pop: Math.round((h.pop || 0) * 100),
    }))


    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="temp" />
                <Brush dataKey="time" height={30} stroke="#8884d8" />
            </LineChart>
        </ResponsiveContainer>
    )
}