// ── WiFi Network PM — core domain types ──────────────────────────────────────

export type SiteType = 'office' | 'warehouse' | 'retail' | 'campus' | 'outdoor' | 'industrial'
export type SiteStatus = 'planning' | 'surveying' | 'deploying' | 'active' | 'degraded'

export interface WifiSite {
  id:        string
  name:      string
  address:   string
  city:      string
  state?:    string
  country:   string
  lat:       number
  lng:       number
  siteType:  SiteType
  apCount:   number
  status:    SiteStatus
  createdAt: string
}

export type WifiRole =
  | 'network_engineer'
  | 'noc_operator'
  | 'site_manager'
  | 'director'
  | 'program_manager'
  | 'solutions_manager'
  | 'tech_director'

export interface WifiUser {
  name:   string
  role:   WifiRole
  avatar: string
}

export interface WifiProject {
  id:          string
  name:        string
  description: string
  sites:       WifiSite[]
  createdAt:   string
  updatedAt:   string
}

export const SITE_TYPE_LABELS: Record<SiteType, string> = {
  office:      'Office',
  warehouse:   'Warehouse',
  retail:      'Retail',
  campus:      'Campus',
  outdoor:     'Outdoor',
  industrial:  'Industrial',
}

export const SITE_STATUS_COLORS: Record<SiteStatus, string> = {
  planning:   'text-gray-400',
  surveying:  'text-blue-400',
  deploying:  'text-yellow-400',
  active:     'text-green-400',
  degraded:   'text-red-400',
}

export const ROLE_LABELS: Record<WifiRole, string> = {
  network_engineer:  'Network Engineer',
  noc_operator:      'NOC Operator',
  site_manager:      'Site Manager',
  director:          'Director',
  program_manager:   'Program Manager',
  solutions_manager: 'Solutions Manager',
  tech_director:     'Tech Director',
}

export const ROLE_COLORS: Record<WifiRole, string> = {
  network_engineer:  'text-cyan-400',
  noc_operator:      'text-orange-400',
  site_manager:      'text-green-400',
  director:          'text-purple-400',
  program_manager:   'text-blue-400',
  solutions_manager: 'text-yellow-400',
  tech_director:     'text-rose-400',
}
