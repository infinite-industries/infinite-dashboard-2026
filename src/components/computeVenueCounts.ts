import type { Event, Venue } from '../utils/rollup'

export interface VenueCount {
  venue: Venue
  count: number
}

export function computeVenueCounts(events: Event[], start: Date, windowEnd: Date): VenueCount[] {
  const endTimeWindow = new Date(windowEnd)
  endTimeWindow.setHours(23, 59, 59, 999)

  const venueIdToEventsInTimespane = new Map<string, { venue: Venue; eventIds: Set<string> }>()

  for (const event of events) {
    for (const dt of event.dateTimes) {
      // excludes deleted venues, but I'm thinking maybe we want to show these
      // if (dt.venue.is_soft_deleted) continue

      // skip events outside our time window (based off event start time)
      if (dt.start_time < start || dt.start_time > endTimeWindow) continue

      // skip events that we can't place due to lacking gps_lat/long -> we may be able to backfill some of these
      if (!dt.venue.gps_lat || !dt.venue.gps_long) continue

      const existing = venueIdToEventsInTimespane.get(dt.venue.id)
      if (existing) {
        existing.eventIds.add(event.eventId)
      } else {
        venueIdToEventsInTimespane.set(dt.venue.id, {
          venue: dt.venue,
          eventIds: new Set([event.eventId]),
        })
      }
    }
  }

  return Array.from(venueIdToEventsInTimespane.values()).map(({ venue, eventIds }) => ({
    venue,
    count: eventIds.size,
  }))
}
