
export interface EventRow {
  id: string
  title: string
  slug: string
  multi_day: string | null
  image: string
  social_image: string
  venue_id: string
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
  event_id: string
  start_time: string
  end_time: string
  optional_title: string | null
  timezone: string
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
