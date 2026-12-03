import React, { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LabelList, ResponsiveContainer } from 'recharts'
import '../styles/dish-stats-chart.css'

// the numbers you can switch between
const METRICS = [
  { key: "views", label: "Views" },
  { key: "likeCount", label: "Likes" },
  { key: "savesCount", label: "Saves" }
]

// box shown when you hover a bar
const ChartTooltip = ({ active, payload, metricLabel }) => {
  if (!active || !payload || payload.length === 0) return null
  const dish = payload[0].payload
  return (
    <div className="chart-tooltip">
      <strong>{dish.fullName}</strong>
      <span>{dish.value} {metricLabel.toLowerCase()}</span>
    </div>
  )
}

// horizontal bar chart: one bar per dish, for the chosen number (views, likes or saves)
const DishStatsChart = ({ foods }) => {
  const [ metric, setMetric ] = useState("views")
  const metricLabel = METRICS.find((m) => m.key === metric).label

  // chart data, biggest first; long names are shortened for the axis
  const data = foods
    .map((food) => ({
      fullName: food.name,
      name: food.name.length > 14 ? food.name.slice(0, 13) + "…" : food.name,
      value: food[ metric ] ?? 0
    }))
    .sort((a, b) => b.value - a.value)

  return (
    <div className="dish-chart">
      <div className="dish-chart__header">
        <h3 className="dish-chart__title">{metricLabel} per dish</h3>
        {/* switch between views, likes and saves */}
        <div className="dish-chart__switch" role="tablist" aria-label="Choose a number">
          {METRICS.map((m) => (
            <button
              key={m.key}
              type="button"
              role="tab"
              aria-selected={metric === m.key}
              className={metric === m.key ? "is-active" : ""}
              onClick={() => setMetric(m.key)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 44px of height per dish so the bars never squash together */}
      <ResponsiveContainer width="100%" height={data.length * 44 + 30}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} stroke="var(--color-border)" />
          <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--color-text-secondary)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={130} tick={{ fill: "var(--color-text)", fontSize: 13 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip metricLabel={metricLabel} />} cursor={{ fill: "var(--color-surface-alt)" }} />
          <Bar dataKey="value" fill="var(--color-chart)" barSize={18} radius={[ 0, 4, 4, 0 ]} isAnimationActive={false}>
            {/* the number at the end of each bar */}
            <LabelList dataKey="value" position="right" fill="var(--color-text)" fontSize={12} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default DishStatsChart
