import rawData from './assets/infinite-dashboard-data-dump.json'
import type { EventRow } from './utils/event-row'
import { rollUp } from './utils/rollup'
import { getCities } from './utils/getCities'
import { TimeSeries } from './components/TimeSeries'
import './App.css'

const events = rollUp(rawData as EventRow[])
const cities = getCities(events)

function App() {
  return (
    <div className="dashboard">
      <h1>Infinite Dashboard</h1>
      <TimeSeries events={events} cities={cities} />
    </div>
  )
}

export default App
