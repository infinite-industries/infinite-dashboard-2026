import { useState, useMemo } from 'react'
import rawData from './assets/infinite-dashboard-data-dump.json'
import type { EventRow } from './types'
import { rollUp } from './rollup'
import { getCities } from './getCities'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import './App.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

const events = rollUp(rawData as EventRow[])
const cities = getCities(events)

function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function App() {
  const today = new Date()
  const oneYearAgo = new Date(today)
  oneYearAgo.setFullYear(today.getFullYear() - 1)

  const [startDate, setStartDate] = useState(toDateString(oneYearAgo))
  const [endDate, setEndDate] = useState(toDateString(today))
  const [city, setCity] = useState('')

  const chartData = useMemo(() => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    end.setHours(23, 59, 59, 999)

    const counts = new Map<string, number>()

    for (const event of events) {
      if (event.dateTimes.length === 0) continue
      const first = event.dateTimes[0].start_time
      if (first >= start && first <= end) {
        if (city && !event.dateTimes.some(dt => dt.venue.city === city)) continue
        const day = toDateString(first)
        counts.set(day, (counts.get(day) ?? 0) + 1)
      }
    }

    const sorted = Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b))

    return {
      labels: sorted.map(([day]) => day),
      datasets: [
        {
          label: 'Events',
          data: sorted.map(([, count]) => count),
          borderColor: 'rgb(99, 102, 241)',
          backgroundColor: 'rgba(99, 102, 241, 0.5)',
          tension: 0.3,
        },
      ],
    }
  }, [startDate, endDate, city])

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: true, text: 'Events by Start Date' },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 },
      },
    },
  }

  return (
    <div className="dashboard">
      <h1>Infinite Dashboard</h1>
      <div className="controls">
        <label>
          From
          <input
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
          />
        </label>
        <label>
          City
          <select value={city} onChange={e => setCity(e.target.value)}>
            <option value="">All cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <div className="chart-container">
        <Line options={options} data={chartData} />
      </div>
    </div>
  )
}

export default App
