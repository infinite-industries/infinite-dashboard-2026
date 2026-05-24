import type { EventRow } from './event-row'

export interface Venue {
  id: string
  slug: string
  name: string
  address: string
  g_map_link: string
  is_soft_deleted: boolean
  gps_lat: number
  gps_long: number
  gps_alt: number
  street: string
  city: string
  state: string
  zip: string
  neighborhood: string
}

export interface DateTime {
  id: string
  start_time: Date
  end_time: Date
  optional_title: string | null
  timezone: string
  venue: Venue
}

export interface Event {
  eventId: string
  title: string
  multi_day: string | null
  image: string
  social_image: string
  admission_fee: string
  organizer_contact: string | null
  brief_description: string
  description: string
  links: string[]
  website_link: string
  ticket_link: string
  fb_event_link: string
  eventbrite_link: string
  bitly_link: string
  tags: string[]
  verified: boolean
  createdAt: string
  updatedAt: string
  reviewed_by_org: string | null
  accessibility: string[]
  category: string | null
  condition: string[]
  mode: string | null
  owning_partner_id: string | null
  dateTimes: DateTime[]
}

function normalizeCity(venueName: string, city: string, mode: string | null): string {
  if (mode === 'online') return 'online'
  if (!venueName) return 'unknown'
  if (venueName === 'Downtown Salt Lick') return 'Bath County'
  return city
}

export function rollUp(rows: EventRow[]): Event[] {
  const map = new Map<string, Event>()

  for (const row of rows) {
    let event = map.get(row.event_id)

    if (!event) {
      event = {
        eventId: row.event_id,
        title: row.title,
        multi_day: row.multi_day,
        image: row.image,
        social_image: row.social_image,
        admission_fee: row.admission_fee,
        organizer_contact: row.organizer_contact,
        brief_description: row.brief_description,
        description: row.description,
        links: row.links,
        website_link: row.website_link,
        ticket_link: row.ticket_link,
        fb_event_link: row.fb_event_link,
        eventbrite_link: row.eventbrite_link,
        bitly_link: row.bitly_link,
        tags: row.tags,
        verified: row.verified,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        reviewed_by_org: row.reviewed_by_org,
        accessibility: row.accessibility,
        category: row.category,
        condition: row.condition,
        mode: row.mode,
        owning_partner_id: row.owning_partner_id,
        dateTimes: [],
      }
      map.set(row.event_id, event)
    }

    event.dateTimes.push({
      id: row.id,
      start_time: new Date(row.start_time),
      end_time: new Date(row.end_time),
      optional_title: row.optional_title,
      timezone: row.timezone,
      venue: {
        id: row.venue_id,
        slug: row.slug,
        name: row.name,
        address: row.address,
        g_map_link: row.g_map_link,
        is_soft_deleted: row.is_soft_deleted,
        gps_lat: row.gps_lat,
        gps_long: row.gps_long,
        gps_alt: row.gps_alt,
        street: row.street,
        city: normalizeCity(row.name, row.city, row.mode),
        state: row.state,
        zip: row.zip,
        neighborhood: row.neighborhood,
      },
    })
  }

  for (const event of map.values()) {
    event.dateTimes.sort((a, b) => a.start_time.getTime() - b.start_time.getTime())
  }

  return Array.from(map.values())
}
