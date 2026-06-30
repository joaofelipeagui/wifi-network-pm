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
      { id: 's1', name: 'HQ — São Paulo', address: 'Av. Paulista 1000', city: 'São Paulo', state: 'SP', country: 'Brazil', lat: -23.5618, lng: -46.6558, siteType: 'office', apCount: 24, status: 'active', createdAt: now },
      { id: 's2', name: 'Warehouse — Campinas', address: 'Rod. Dom Pedro I km 132', city: 'Campinas', state: 'SP', country: 'Brazil', lat: -22.9099, lng: -47.0626, siteType: 'warehouse', apCount: 16, status: 'active', createdAt: now },
      { id: 's3', name: 'Retail — Rio Centro', address: 'Av. das Américas 4666', city: 'Rio de Janeiro', state: 'RJ', country: 'Brazil', lat: -22.9994, lng: -43.3647, siteType: 'retail', apCount: 8, status: 'deploying', createdAt: now },
      { id: 's4', name: 'Campus — Curitiba', address: 'Rod. BR-116 km 98', city: 'Curitiba', state: 'PR', country: 'Brazil', lat: -25.4641, lng: -49.2740, siteType: 'campus', apCount: 32, status: 'active', createdAt: now },
      { id: 's5', name: 'Industrial — Manaus', address: 'Distrito Industrial Rua 3 s/n', city: 'Manaus', state: 'AM', country: 'Brazil', lat: -3.0721, lng: -60.0058, siteType: 'industrial', apCount: 12, status: 'surveying', createdAt: now },
      { id: 's6', name: 'Outdoor Venue — Fortaleza', address: 'Av. Washington Soares 1321', city: 'Fortaleza', state: 'CE', country: 'Brazil', lat: -3.7793, lng: -38.4953, siteType: 'outdoor', apCount: 6, status: 'planning', createdAt: now },
    ],
  }
}
