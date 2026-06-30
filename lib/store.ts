'use client'
import { WifiProject, WifiUser, WifiRole, WifiSite, SiteType, SiteStatus } from './types'

const PROJECTS_KEY = 'wifi_pm_projects'
const USER_KEY     = 'wifi_pm_user'
const ACCESS_KEY   = 'wifi_pm_access'

export function getProjects(): WifiProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

export function saveProject(p: WifiProject) {
  const all = getProjects()
  const idx = all.findIndex(x => x.id === p.id)
  if (idx >= 0) all[idx] = { ...p, updatedAt: new Date().toISOString() }
  else all.push(p)
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(all))
}

export function deleteProject(id: string) {
  const all = getProjects().filter(p => p.id !== id)
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(all))
}

export function getProject(id: string): WifiProject | null {
  return getProjects().find(p => p.id === id) ?? null
}

export function getUser(): WifiUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function saveUser(u: WifiUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(u))
}

export function getProjectAccess(projectId: string): WifiRole | null {
  try {
    const raw = localStorage.getItem(ACCESS_KEY)
    const map: Record<string, WifiRole> = raw ? JSON.parse(raw) : {}
    return map[projectId] ?? null
  } catch { return null }
}

export function setProjectAccess(projectId: string, role: WifiRole) {
  try {
    const raw = localStorage.getItem(ACCESS_KEY)
    const map: Record<string, WifiRole> = raw ? JSON.parse(raw) : {}
    map[projectId] = role
    localStorage.setItem(ACCESS_KEY, JSON.stringify(map))
  } catch {}
}

// ── Procedural site generation (extends the hand-picked base list to ~150) ───
function sr(seed: number, min: number, max: number): number {
  const x = Math.sin(seed + 7.3) * 10000
  const r = x - Math.floor(x)
  return Math.floor(min + r * (max - min + 1))
}

const CITY_POOL: { city: string; state: string; country: string; lat: number; lng: number }[] = [
  { city: 'São Paulo',        state: 'SP',  country: 'Brazil',                lat: -23.5505, lng: -46.6333 },
  { city: 'Rio de Janeiro',   state: 'RJ',  country: 'Brazil',                lat: -22.9068, lng: -43.1729 },
  { city: 'Belo Horizonte',   state: 'MG',  country: 'Brazil',                lat: -19.9167, lng: -43.9345 },
  { city: 'Curitiba',         state: 'PR',  country: 'Brazil',                lat: -25.4284, lng: -49.2733 },
  { city: 'Porto Alegre',     state: 'RS',  country: 'Brazil',                lat: -30.0346, lng: -51.2177 },
  { city: 'Salvador',         state: 'BA',  country: 'Brazil',                lat: -12.9777, lng: -38.5016 },
  { city: 'Recife',           state: 'PE',  country: 'Brazil',                lat: -8.0476,  lng: -34.8770 },
  { city: 'Fortaleza',        state: 'CE',  country: 'Brazil',                lat: -3.7172,  lng: -38.5433 },
  { city: 'Manaus',           state: 'AM',  country: 'Brazil',                lat: -3.1190,  lng: -60.0217 },
  { city: 'Campinas',         state: 'SP',  country: 'Brazil',                lat: -22.9099, lng: -47.0626 },
  { city: 'Brasília',         state: 'DF',  country: 'Brazil',                lat: -15.7975, lng: -47.8919 },
  { city: 'Goiânia',          state: 'GO',  country: 'Brazil',                lat: -16.6869, lng: -49.2648 },
  { city: 'Florianópolis',    state: 'SC',  country: 'Brazil',                lat: -27.5954, lng: -48.5480 },
  { city: 'Vitória',          state: 'ES',  country: 'Brazil',                lat: -20.3222, lng: -40.3381 },
  { city: 'Natal',            state: 'RN',  country: 'Brazil',                lat: -5.7945,  lng: -35.2110 },
  { city: 'Buenos Aires',     state: 'BA',  country: 'Argentina',             lat: -34.6037, lng: -58.3816 },
  { city: 'Córdoba',          state: 'CBA', country: 'Argentina',             lat: -31.4201, lng: -64.1888 },
  { city: 'Rosario',          state: 'SF',  country: 'Argentina',             lat: -32.9468, lng: -60.6393 },
  { city: 'Mendoza',          state: 'MDZ', country: 'Argentina',             lat: -32.8908, lng: -68.8272 },
  { city: 'Santiago',         state: 'RM',  country: 'Chile',                 lat: -33.4489, lng: -70.6693 },
  { city: 'Valparaíso',       state: 'VA',  country: 'Chile',                 lat: -33.0472, lng: -71.6127 },
  { city: 'Concepción',       state: 'BI',  country: 'Chile',                 lat: -36.8201, lng: -73.0444 },
  { city: 'Bogotá',           state: 'DC',  country: 'Colombia',              lat: 4.7110,   lng: -74.0721 },
  { city: 'Medellín',         state: 'ANT', country: 'Colombia',              lat: 6.2442,   lng: -75.5812 },
  { city: 'Cali',             state: 'VAC', country: 'Colombia',              lat: 3.4516,   lng: -76.5320 },
  { city: 'Barranquilla',     state: 'ATL', country: 'Colombia',              lat: 10.9685,  lng: -74.7813 },
  { city: 'Lima',             state: 'LAM', country: 'Peru',                  lat: -12.0464, lng: -77.0428 },
  { city: 'Arequipa',         state: 'ARE', country: 'Peru',                  lat: -16.3988, lng: -71.5350 },
  { city: 'Trujillo',         state: 'LAL', country: 'Peru',                  lat: -8.1116,  lng: -79.0288 },
  { city: 'Montevideo',       state: 'MVD', country: 'Uruguay',               lat: -34.9011, lng: -56.1645 },
  { city: 'Asunción',         state: 'ASU', country: 'Paraguay',              lat: -25.2637, lng: -57.5759 },
  { city: 'Santa Cruz',       state: 'SC',  country: 'Bolivia',               lat: -17.7833, lng: -63.1821 },
  { city: 'La Paz',           state: 'LP',  country: 'Bolivia',               lat: -16.4955, lng: -68.1333 },
  { city: 'Quito',            state: 'P',   country: 'Ecuador',               lat: -0.1807,  lng: -78.4678 },
  { city: 'Guayaquil',        state: 'G',   country: 'Ecuador',               lat: -2.1709,  lng: -79.9224 },
  { city: 'Caracas',          state: 'DC',  country: 'Venezuela',             lat: 10.4806,  lng: -66.9036 },
  { city: 'Panama City',      state: 'PA',  country: 'Panama',                lat: 8.9824,   lng: -79.5199 },
  { city: 'San José',         state: 'SJ',  country: 'Costa Rica',            lat: 9.9281,   lng: -84.0907 },
  { city: 'Guatemala City',   state: 'GM',  country: 'Guatemala',             lat: 14.6349,  lng: -90.5069 },
  { city: 'Tegucigalpa',      state: 'FM',  country: 'Honduras',              lat: 14.0723,  lng: -87.1921 },
  { city: 'Managua',          state: 'MN',  country: 'Nicaragua',             lat: 12.1364,  lng: -86.2514 },
  { city: 'San Salvador',     state: 'SS',  country: 'El Salvador',           lat: 13.6929,  lng: -89.2182 },
  { city: 'Santo Domingo',    state: 'DN',  country: 'Dominican Republic',    lat: 18.4861,  lng: -69.9312 },
  { city: 'San Juan',         state: 'SJ',  country: 'Puerto Rico',           lat: 18.4655,  lng: -66.1057 },
  { city: 'Havana',           state: 'LH',  country: 'Cuba',                  lat: 23.1136,  lng: -82.3666 },
  { city: 'Kingston',         state: 'KN',  country: 'Jamaica',               lat: 17.9712,  lng: -76.7936 },
]

const SITE_TYPE_PREFIX: Record<SiteType, string> = {
  office:     'Office',
  warehouse:  'Warehouse',
  retail:     'Retail',
  campus:     'Campus',
  outdoor:    'Outdoor Venue',
  industrial: 'Industrial Plant',
}

const SITE_TYPE_AP_RANGE: Record<SiteType, [number, number]> = {
  office:     [10, 28],
  warehouse:  [8, 18],
  retail:     [4, 10],
  campus:     [18, 36],
  outdoor:    [3, 8],
  industrial: [8, 16],
}

const ALL_SITE_TYPES: SiteType[] = ['office', 'warehouse', 'retail', 'campus', 'outdoor', 'industrial']
const STATUS_WEIGHTS: SiteStatus[] = [
  'active', 'active', 'active', 'active', 'active',
  'deploying', 'deploying',
  'surveying',
  'planning',
  'degraded',
]

function generateExtraSites(count: number, startIdx: number, now: string): WifiSite[] {
  const salt = Date.now()
  const sites: WifiSite[] = []
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i
    const seed = idx * 53 + 11
    const loc = CITY_POOL[sr(seed, 0, CITY_POOL.length - 1)]
    const siteType = ALL_SITE_TYPES[sr(seed + 1, 0, ALL_SITE_TYPES.length - 1)]
    const status = STATUS_WEIGHTS[sr(seed + 2, 0, STATUS_WEIGHTS.length - 1)]
    const [apMin, apMax] = SITE_TYPE_AP_RANGE[siteType]
    const apCount = sr(seed + 3, apMin, apMax)
    const jitterLat = (sr(seed + 4, -50, 50) / 1000)
    const jitterLng = (sr(seed + 5, -50, 50) / 1000)
    sites.push({
      id:        `site_gen_${salt}_${idx}`,
      name:      `${SITE_TYPE_PREFIX[siteType]} — ${loc.city} ${sr(seed + 6, 2, 99)}`,
      address:   `${['Av.', 'Rua', 'Calle', 'Rod.'][sr(seed + 7, 0, 3)]} ${['Central', 'Industrial', 'Norte', 'Principal', 'Comercial'][sr(seed + 8, 0, 4)]} ${sr(seed + 9, 100, 4999)}`,
      city:      loc.city,
      state:     loc.state,
      country:   loc.country,
      lat:       loc.lat + jitterLat,
      lng:       loc.lng + jitterLng,
      siteType,
      apCount,
      status,
      createdAt: now,
    })
  }
  return sites
}

// Generate a standalone batch of demo sites that can be appended to any project.
export function generateDemoSites(count: number = 150): WifiSite[] {
  return generateExtraSites(count, 1, new Date().toISOString())
}

export function createSampleProject(): WifiProject {
  const now = new Date().toISOString()
  return {
    id:          `proj_${Date.now()}`,
    name:        'HQ Network Rollout',
    description: 'WiFi 6E/7 deployment across headquarters and regional offices',
    createdAt:   now,
    updatedAt:   now,
    sites: [
      { id: 's1',  name: 'HQ — São Paulo',                 address: 'Av. Paulista 1000',              city: 'São Paulo',     state: 'SP', country: 'Brazil',        lat: -23.5618, lng: -46.6558, siteType: 'office',     apCount: 24, status: 'active',    createdAt: now },
      { id: 's2',  name: 'Warehouse — Campinas',            address: 'Rod. Dom Pedro I km 132',        city: 'Campinas',      state: 'SP', country: 'Brazil',        lat: -22.9099, lng: -47.0626, siteType: 'warehouse',  apCount: 16, status: 'active',    createdAt: now },
      { id: 's3',  name: 'Retail — Rio Centro',             address: 'Av. das Américas 4666',          city: 'Rio de Janeiro', state: 'RJ', country: 'Brazil',       lat: -22.9994, lng: -43.3647, siteType: 'retail',     apCount: 8,  status: 'deploying', createdAt: now },
      { id: 's4',  name: 'Campus — Curitiba',               address: 'Rod. BR-116 km 98',              city: 'Curitiba',      state: 'PR', country: 'Brazil',        lat: -25.4641, lng: -49.2740, siteType: 'campus',     apCount: 32, status: 'active',    createdAt: now },
      { id: 's5',  name: 'Industrial — Manaus',             address: 'Distrito Industrial Rua 3 s/n',  city: 'Manaus',        state: 'AM', country: 'Brazil',        lat: -3.0721,  lng: -60.0058, siteType: 'industrial', apCount: 12, status: 'surveying', createdAt: now },
      { id: 's6',  name: 'Outdoor Venue — Fortaleza',       address: 'Av. Washington Soares 1321',     city: 'Fortaleza',     state: 'CE', country: 'Brazil',        lat: -3.7793,  lng: -38.4953, siteType: 'outdoor',    apCount: 6,  status: 'planning',  createdAt: now },
      { id: 's7',  name: 'Office — Belo Horizonte',         address: 'Av. Afonso Pena 1500',           city: 'Belo Horizonte', state: 'MG', country: 'Brazil',       lat: -19.9208, lng: -43.9378, siteType: 'office',     apCount: 18, status: 'active',    createdAt: now },
      { id: 's8',  name: 'Warehouse — Porto Alegre',        address: 'Av. Assis Brasil 3500',          city: 'Porto Alegre',  state: 'RS', country: 'Brazil',       lat: -30.0277, lng: -51.2287, siteType: 'warehouse',  apCount: 14, status: 'degraded',  createdAt: now },
      { id: 's9',  name: 'Retail — Salvador',               address: 'Av. Tancredo Neves 2200',        city: 'Salvador',      state: 'BA', country: 'Brazil',       lat: -12.9714, lng: -38.5124, siteType: 'retail',     apCount: 6,  status: 'active',    createdAt: now },
      { id: 's10', name: 'Campus — Recife',                 address: 'Av. Boa Viagem 3000',            city: 'Recife',        state: 'PE', country: 'Brazil',       lat: -8.1119,  lng: -34.9059, siteType: 'campus',     apCount: 22, status: 'deploying', createdAt: now },
      { id: 's11', name: 'Office — Buenos Aires',           address: 'Av. del Libertador 6900',        city: 'Buenos Aires',  state: 'BA', country: 'Argentina',    lat: -34.5489, lng: -58.4598, siteType: 'office',     apCount: 20, status: 'active',    createdAt: now },
      { id: 's12', name: 'Warehouse — Córdoba',             address: 'Ruta Nacional 9 km 695',         city: 'Córdoba',       state: 'CBA', country: 'Argentina',   lat: -31.3994, lng: -64.2229, siteType: 'warehouse',  apCount: 10, status: 'surveying', createdAt: now },
      { id: 's13', name: 'Office — Santiago',               address: 'Av. Apoquindo 4501',             city: 'Santiago',      state: 'RM', country: 'Chile',       lat: -33.4172, lng: -70.5476, siteType: 'office',     apCount: 16, status: 'active',    createdAt: now },
      { id: 's14', name: 'Retail — Bogotá',                 address: 'Carrera 7 No. 71-21',            city: 'Bogotá',        state: 'DC', country: 'Colombia',     lat: 4.6533,   lng: -74.1341, siteType: 'retail',     apCount: 9,  status: 'deploying', createdAt: now },
      { id: 's15', name: 'Industrial — Lima',               address: 'Av. Argentina 4550',             city: 'Lima',          state: 'LAM', country: 'Peru',        lat: -12.0432, lng: -77.1142, siteType: 'industrial', apCount: 14, status: 'planning',  createdAt: now },
      { id: 's16', name: 'Campus — Montevideo',             address: 'Bvar. Artigas 1850',             city: 'Montevideo',    state: 'MVD', country: 'Uruguay',     lat: -34.8941, lng: -56.1524, siteType: 'campus',     apCount: 18, status: 'active',    createdAt: now },
      { id: 's17', name: 'Outdoor Venue — Asunción',        address: 'Av. Aviadores del Chaco 2050',   city: 'Asunción',      state: 'ASU', country: 'Paraguay',    lat: -25.2867, lng: -57.6470, siteType: 'outdoor',    apCount: 5,  status: 'planning',  createdAt: now },
      { id: 's18', name: 'Office — Quito',                  address: 'Av. Amazonas N34-451',           city: 'Quito',         state: 'P', country: 'Ecuador',      lat: -0.1807,  lng: -78.4678, siteType: 'office',     apCount: 12, status: 'active',    createdAt: now },
      { id: 's19', name: 'Warehouse — Panama City',         address: 'Av. Domingo Díaz, Zona Libre',   city: 'Panamá',        state: 'PA', country: 'Panama',      lat: 8.9936,   lng: -79.5197, siteType: 'warehouse',  apCount: 11, status: 'degraded',  createdAt: now },
      { id: 's20', name: 'Retail — Santo Domingo',          address: 'Av. John F. Kennedy 3',          city: 'Santo Domingo', state: 'DN', country: 'Dominican Republic', lat: 18.4861, lng: -69.9312, siteType: 'retail', apCount: 7,  status: 'surveying', createdAt: now },
      ...generateExtraSites(130, 21, now),
    ],
  }
}
