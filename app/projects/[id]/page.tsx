'use client'
import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Wifi, ArrowLeft, Plus, Trash2, Globe, Radio, LogOut, ChevronDown, Sparkles,
} from 'lucide-react'
import { getUser, getProject, saveProject, saveUser, generateDemoSites } from '@/lib/store'
import {
  WifiProject, WifiSite, WifiUser, WifiRole,
  SiteType, SiteStatus,
  ROLE_LABELS, ROLE_COLORS, SITE_TYPE_LABELS, SITE_STATUS_COLORS,
} from '@/lib/types'
import { WifiNetworkManager } from '@/components/WifiNetworkManager'
import { LogisticsView } from '@/components/LogisticsView'

// ── Role tab definitions ───────────────────────────────────────────────────────
type Tab = 'dashboard' | 'sites' | 'network' | 'logistics'

const ROLE_TABS: Record<WifiRole, { id: Tab; label: string }[]> = {
  network_engineer:  [{ id: 'dashboard', label: 'Dashboard' }, { id: 'sites', label: 'Sites' }, { id: 'network', label: 'Network Monitor' }],
  noc_operator:      [{ id: 'dashboard', label: 'Dashboard' }, { id: 'network', label: 'Network Monitor' }],
  site_manager:      [{ id: 'dashboard', label: 'Dashboard' }, { id: 'sites', label: 'Sites' }, { id: 'network', label: 'Network Monitor' }, { id: 'logistics', label: 'Logistics' }],
  director:          [{ id: 'dashboard', label: 'Executive View' }, { id: 'network', label: 'Network Summary' }, { id: 'logistics', label: 'Logistics' }],
  program_manager:   [{ id: 'dashboard', label: 'Dashboard' }, { id: 'sites', label: 'Sites' }, { id: 'network', label: 'Network Monitor' }, { id: 'logistics', label: 'Logistics' }],
  solutions_manager: [{ id: 'dashboard', label: 'Dashboard' }, { id: 'sites', label: 'Sites' }, { id: 'network', label: 'Network Monitor' }, { id: 'logistics', label: 'Logistics' }],
  tech_director:     [{ id: 'dashboard', label: 'Dashboard' }, { id: 'sites', label: 'Sites' }, { id: 'network', label: 'Network Monitor' }, { id: 'logistics', label: 'Logistics' }],
}

const SITE_TYPES: SiteType[] = ['office', 'warehouse', 'retail', 'campus', 'outdoor', 'industrial']
const SITE_STATUSES: SiteStatus[] = ['planning', 'surveying', 'deploying', 'active', 'degraded']

// ── Add Site Dialog ────────────────────────────────────────────────────────────
function AddSiteDialog({ onAdd, onClose }: {
  onAdd: (s: Omit<WifiSite, 'id' | 'createdAt'>) => void
  onClose: () => void
}) {
  const [form, setForm] = useState({
    name: '', address: '', city: '', state: '', country: '',
    lat: '', lng: '', siteType: 'office' as SiteType,
    apCount: '8', status: 'planning' as SiteStatus,
  })

  function submit() {
    const lat = parseFloat(form.lat), lng = parseFloat(form.lng)
    if (!form.name || isNaN(lat) || isNaN(lng)) return
    onAdd({ ...form, lat, lng, apCount: parseInt(form.apCount) || 8 })
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-white">Add Site</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white"><Plus className="w-4 h-4 rotate-45" /></button>
        </div>
        <div className="px-6 py-5 space-y-3">
          {[
            { key: 'name',    label: 'Site name',   placeholder: 'HQ — São Paulo' },
            { key: 'address', label: 'Address',      placeholder: 'Av. Paulista 1000' },
            { key: 'city',    label: 'City',         placeholder: 'São Paulo' },
            { key: 'state',   label: 'State',        placeholder: 'SP' },
            { key: 'country', label: 'Country',      placeholder: 'Brazil' },
            { key: 'lat',     label: 'Latitude',     placeholder: '-23.5618' },
            { key: 'lng',     label: 'Longitude',    placeholder: '-46.6558' },
            { key: 'apCount', label: 'AP count',     placeholder: '8' },
          ].map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-1">
              <label className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">{label}</label>
              <input
                value={form[key as keyof typeof form] as string}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600 transition-colors"
              />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Site type</label>
              <select value={form.siteType} onChange={e => setForm(f => ({ ...f, siteType: e.target.value as SiteType }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-600">
                {SITE_TYPES.map(t => <option key={t} value={t}>{SITE_TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as SiteStatus }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-600">
                {SITE_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-800">
          <button onClick={onClose} className="text-xs px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:text-white transition-colors">Cancel</button>
          <button onClick={submit} className="text-xs px-5 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white font-semibold transition-colors">Add Site</button>
        </div>
      </div>
    </div>
  )
}

// ── Sites table ────────────────────────────────────────────────────────────────
function SitesPanel({ project, onUpdate, canEdit }: { project: WifiProject; onUpdate: () => void; canEdit: boolean }) {
  const [addOpen, setAddOpen] = useState(false)

  function addSite(data: Omit<WifiSite, 'id' | 'createdAt'>) {
    const now = new Date().toISOString()
    const updated = { ...project, sites: [...project.sites, { ...data, id: `site_${Date.now()}`, createdAt: now }] }
    saveProject(updated)
    onUpdate()
    setAddOpen(false)
  }

  function deleteSite(id: string) {
    if (!confirm('Remove this site?')) return
    const updated = { ...project, sites: project.sites.filter(s => s.id !== id) }
    saveProject(updated)
    onUpdate()
  }

  function loadDemoSites() {
    const updated = { ...project, sites: [...project.sites, ...generateDemoSites(150)] }
    saveProject(updated)
    onUpdate()
  }

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="flex justify-end gap-2">
          {project.sites.length === 0 && (
            <button onClick={loadDemoSites}
              className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-xs font-semibold px-4 py-2 rounded-xl transition-colors">
              <Sparkles className="w-3.5 h-3.5" /> Load Demo Sites (150)
            </button>
          )}
          <button onClick={() => setAddOpen(true)}
            className="flex items-center gap-1.5 bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add Site
          </button>
        </div>
      )}
      {project.sites.length === 0 ? (
        <div className="text-center py-20 text-gray-600">
          <Globe className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No sites yet.</p>
        </div>
      ) : (
        <div className="overflow-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-[10px] text-gray-500 uppercase tracking-wider">
                {['Name', 'City', 'Country', 'Type', 'APs', 'Status', ''].map(h => (
                  <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {project.sites.map(s => (
                <tr key={s.id} className="border-b border-gray-800/50 hover:bg-gray-900/50 group">
                  <td className="py-2 px-3 text-white font-medium">{s.name}</td>
                  <td className="py-2 px-3 text-gray-400">{s.city}</td>
                  <td className="py-2 px-3 text-gray-400">{s.country}</td>
                  <td className="py-2 px-3 text-gray-400">{SITE_TYPE_LABELS[s.siteType]}</td>
                  <td className="py-2 px-3 text-gray-300">{s.apCount}</td>
                  <td className={`py-2 px-3 font-medium ${SITE_STATUS_COLORS[s.status]}`}>{s.status}</td>
                  <td className="py-2 px-3">
                    {canEdit && (
                      <button onClick={() => deleteSite(s.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {addOpen && <AddSiteDialog onAdd={addSite} onClose={() => setAddOpen(false)} />}
    </div>
  )
}

// ── Dashboard summary ──────────────────────────────────────────────────────────
function DashboardPanel({ project }: { project: WifiProject }) {
  const counts = SITE_STATUSES.reduce((acc, s) => {
    acc[s] = project.sites.filter(x => x.status === s).length
    return acc
  }, {} as Record<SiteStatus, number>)

  const kpis = [
    { label: 'Total Sites',  value: project.sites.length,   color: 'text-white'  },
    { label: 'Active',       value: counts.active,          color: 'text-green-400' },
    { label: 'Deploying',    value: counts.deploying,       color: 'text-yellow-400' },
    { label: 'Planning',     value: counts.planning,        color: 'text-blue-400' },
    { label: 'Surveying',    value: counts.surveying,       color: 'text-cyan-400' },
    { label: 'Degraded',     value: counts.degraded,        color: 'text-red-400' },
    { label: 'Total APs',    value: project.sites.reduce((s, x) => s + x.apCount, 0), color: 'text-purple-400' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3">
            <div className={`text-2xl font-bold ${k.color}`}>{k.value}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Sites by country */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-xs font-semibold text-gray-400 mb-4 uppercase tracking-wider">Sites by Country</h3>
        {(() => {
          const byCountry: Record<string, number> = {}
          project.sites.forEach(s => { byCountry[s.country] = (byCountry[s.country] ?? 0) + 1 })
          return Object.entries(byCountry).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([country, count]) => (
            <div key={country} className="flex items-center gap-3 mb-2">
              <span className="text-xs text-gray-400 w-32 truncate">{country}</span>
              <div className="flex-1 bg-gray-800 rounded-full h-1.5 overflow-hidden">
                <div className="h-full bg-cyan-600 rounded-full" style={{ width: `${(count / project.sites.length) * 100}%` }} />
              </div>
              <span className="text-xs text-gray-500 w-6 text-right">{count}</span>
            </div>
          ))
        })()}
      </div>

      {/* Recent sites */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-xs font-semibold text-gray-400 mb-4 uppercase tracking-wider">Recent Sites</h3>
        <div className="space-y-2">
          {project.sites.slice(-5).reverse().map(s => (
            <div key={s.id} className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0">
                <Radio className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-white truncate">{s.name}</div>
                <div className="text-[10px] text-gray-500">{s.city} · {SITE_TYPE_LABELS[s.siteType]}</div>
              </div>
              <span className={`text-[10px] font-medium ${SITE_STATUS_COLORS[s.status]}`}>{s.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function ProjectPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [project, setProject] = useState<WifiProject | null>(null)
  const [user, setUser]       = useState<WifiUser | null>(null)
  const [tab, setTab]         = useState<Tab>('dashboard')
  const [roleMenuOpen, setRoleMenuOpen] = useState(false)

  const reload = useCallback(() => {
    setProject(getProject(id))
  }, [id])

  useEffect(() => {
    const u = getUser()
    if (!u) { router.replace('/'); return }
    setUser(u)
    const p = getProject(id)
    if (!p) { router.replace('/projects'); return }
    setProject(p)
  }, [id, router])

  function switchRole(r: WifiRole) {
    if (!user) return
    const updated = { ...user, role: r }
    saveUser(updated)
    setUser(updated)
    setRoleMenuOpen(false)
    const tabs = ROLE_TABS[r]
    if (!tabs.find(t => t.id === tab)) setTab(tabs[0].id)
  }

  if (!project || !user) return null

  const tabs = ROLE_TABS[user.role]
  const canEdit = user.role !== 'director' && user.role !== 'noc_operator'

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-3 flex items-center gap-4">
        <button onClick={() => router.push('/projects')} className="text-gray-500 hover:text-gray-300 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Wifi className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span className="font-semibold text-sm text-white truncate">{project.name}</span>
        </div>

        {/* Role switcher */}
        <div className="relative">
          <button
            onClick={() => setRoleMenuOpen(o => !o)}
            className="flex items-center gap-2 bg-gray-900 border border-gray-700 rounded-xl px-3 py-1.5 text-xs hover:border-gray-500 transition-colors"
          >
            <span className="text-gray-500">Role:</span>
            <span className={`font-semibold ${ROLE_COLORS[user.role]}`}>{ROLE_LABELS[user.role]}</span>
            <ChevronDown className="w-3 h-3 text-gray-500" />
          </button>
          {roleMenuOpen && (
            <div className="absolute top-full mt-1 right-0 z-30 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl py-1 min-w-[190px]">
              {(Object.keys(ROLE_LABELS) as WifiRole[]).map(r => (
                <button key={r} onClick={() => switchRole(r)}
                  className={`w-full text-left px-4 py-2 text-xs hover:bg-gray-800 transition-colors flex items-center gap-2 ${r === user.role ? 'bg-gray-800' : ''}`}>
                  <span className={`w-2 h-2 rounded-full ${r === user.role ? 'bg-cyan-400' : 'bg-gray-700'}`} />
                  <span className={ROLE_COLORS[r]}>{ROLE_LABELS[r]}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button onClick={() => router.push('/')} className="text-gray-500 hover:text-gray-300 transition-colors">
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Tabs */}
      <div className="border-b border-gray-800 px-6">
        <div className="flex gap-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px ${
                tab === t.id ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        {tab === 'dashboard'  && <DashboardPanel project={project} />}
        {tab === 'sites'      && <SitesPanel project={project} onUpdate={reload} canEdit={canEdit} />}
        {tab === 'network'    && <WifiNetworkManager project={project} />}
        {tab === 'logistics'  && <LogisticsView project={project} />}
      </main>
    </div>
  )
}
