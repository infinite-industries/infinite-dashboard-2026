import { useState, useMemo } from 'react'
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { Event } from '../utils/rollup'
import { computeVenueCounts, type VenueCount } from './computeVenueCounts'

const WINDOW_DAYS = 90

export function VenueMapSlider({ events }: { events: Event[] }) {
  const [sliderValue, setSliderValue] = useState(0)

  const { minDate, sliderMax } = useMemo(() => computeMinDateAndSliderMax(events), [events])

  const windowStart = addDays(minDate, sliderValue)
  const windowEnd = addDays(windowStart, WINDOW_DAYS)

  const venueCounts = useMemo<VenueCount[]>(
    () => computeVenueCounts(events, windowStart, windowEnd),
    [events, windowStart, windowEnd]
  )

  const maxCount = Math.max(1, ...venueCounts.map((v) => v.count))

  return (
    <>
      <div className="slider-controls">
        <input
          type="range"
          min={0}
          max={sliderMax}
          value={sliderValue}
          onChange={(e) => setSliderValue(Number(e.target.value))}
        />
        <div className="slider-label">
          <span>{formatWindowLabel(windowStart, windowEnd)}</span>
          <span className="venue-count">{venueCounts.length} venues</span>
        </div>
      </div>
      <div className="map-container">
        <MapContainer center={[38.04, -84.5]} zoom={12} style={{ height: '520px', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {venueCounts.map(({ venue, count }) => (
            <CircleMarker
              key={venue.id}
              center={[venue.gps_lat, venue.gps_long]}
              radius={radius(count)}
              pathOptions={{
                color: 'rgb(99, 102, 241)',
                fillColor: 'rgb(99, 102, 241)',
                fillOpacity: 0.45,
                weight: 1.5,
              }}
            >
              <Tooltip>
                <strong>{venue.name}</strong>
                <br />
                {venue.address}
                <br />
                {count} event{count !== 1 ? 's' : ''}
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </>
  )

  function addDays(date: Date, days: number): Date {
    const d = new Date(date)
    d.setDate(d.getDate() + days)
    return d
  }

  function formatWindowLabel(start: Date, end: Date): string {
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    return `${fmt(start)} – ${fmt(end)}`
  }

  function computeMinDateAndSliderMax(events: Event[]) {
    let min = Infinity
    let max = -Infinity

    for (const event of events) {
      for (const dt of event.dateTimes) {
        if (dt.venue.is_soft_deleted) continue
        if (!dt.venue.gps_lat || !dt.venue.gps_long) continue
        const t = dt.start_time.getTime()
        if (t < min) min = t
        if (t > max) max = t
      }
    }

    const minD = new Date(min)
    const totalDays = Math.floor((max - min) / (1000 * 60 * 60 * 24))
    return { minDate: minD, sliderMax: Math.max(0, totalDays - WINDOW_DAYS) }
  }

  function radius(count: number): number {
    return Math.max(5, (Math.sqrt(count) / Math.sqrt(maxCount)) * 24)
  }
}
