'use client'
import { WifiProject, WifiUser, WifiRole } from './types'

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
    ],
  }
}
