import type { Event } from './rollup'

export function getCities(events: Event[]): string[] {
  const cities = new Set<string>()
  for (const event of events) {
    for (const dt of event.dateTimes) {
      if (dt.venue.city) cities.add(dt.venue.city)
    }
  }
  return Array.from(cities).sort()
}
