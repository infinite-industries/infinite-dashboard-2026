import rawData from './assets/infinite-dashboard-data-dump.json'
import type { EventRow } from './utils/event-row'
import { rollUp } from './utils/rollup'
import { getCities } from './utils/getCities'
import { TimeSeries } from './components/TimeSeries'
import { VenueMap } from './components/VenueMap'
import { VenueMapSlider } from './components/VenueMapSlider'
import './App.css'

const events = rollUp(rawData as EventRow[])
const cities = getCities(events)

function App() {
  return (
    <div className="dashboard">
      <h1>Infinite Dashboard</h1>
      <section>
        <h2>Events over time</h2>
        <TimeSeries events={events} cities={cities} />
      </section>
      <section>
        <h2>Venues by event count</h2>
        <VenueMap events={events} />
      </section>
      <section>
        <h2>Venues by event count (sliding window)</h2>
        <VenueMapSlider events={events} />
      </section>
    </div>
  )
}

export default App
