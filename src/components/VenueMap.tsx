import { useState, useMemo } from 'react'
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { Event, Venue } from '../utils/rollup'

interface Props {
  events: Event[]
}

interface VenueCount {
  venue: Venue
  count: number
}

function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function VenueMap({ events }: Props) {
  const today = new Date()
  const oneYearAgo = new Date(today)
  oneYearAgo.setFullYear(today.getFullYear() - 1)

  const [startDate, setStartDate] = useState(toDateString(oneYearAgo))
  const [endDate, setEndDate] = useState(toDateString(today))

  const venueCounts = useMemo<VenueCount[]>(() => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    end.setHours(23, 59, 59, 999)

    const map = new Map<string, { venue: Venue; eventIds: Set<string> }>()

    for (const event of events) {
      for (const dt of event.dateTimes) {
        if (dt.venue.is_soft_deleted) continue
        if (dt.start_time < start || dt.start_time > end) continue
        if (!dt.venue.gps_lat || !dt.venue.gps_long) continue

        const existing = map.get(dt.venue.id)
        if (existing) {
          existing.eventIds.add(event.eventId)
        } else {
          map.set(dt.venue.id, { venue: dt.venue, eventIds: new Set([event.eventId]) })
        }
      }
    }

    return Array.from(map.values()).map(({ venue, eventIds }) => ({
      venue,
      count: eventIds.size,
    }))
  }, [events, startDate, endDate])

  const maxCount = Math.max(1, ...venueCounts.map((v) => v.count))

  function radius(count: number): number {
    return Math.max(5, (Math.sqrt(count) / Math.sqrt(maxCount)) * 24)
  }

  return (
    <>
      <div className="controls">
        <label>
          From
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label>
          To
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </label>
        <span className="venue-count">{venueCounts.length} venues</span>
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
}
