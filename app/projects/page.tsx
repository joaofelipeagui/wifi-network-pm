'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Wifi, Plus, LogOut, Trash2, ChevronRight, Radio, Globe } from 'lucide-react'
import { getUser, getProjects, saveProject, deleteProject } from '@/lib/store'
import { WifiProject, WifiUser, ROLE_LABELS, ROLE_COLORS, SITE_STATUS_COLORS } from '@/lib/types'

export default function ProjectsPage() {
  const router = useRouter()
  const [user, setUser]         = useState<WifiUser | null>(null)
  const [projects, setProjects] = useState<WifiProject[]>([])
  const [creating, setCreating] = useState(false)
  const [newName, setNewName]   = useState('')

  const reload = useCallback(() => {
    setUser(getUser())
    setProjects(getProjects())
  }, [])

  useEffect(() => {
    const u = getUser()
    if (!u) { router.replace('/'); return }
    setUser(u)
    setProjects(getProjects())
  }, [router])

  function handleLogout() {
    localStorage.removeItem('wifi_pm_user')
    router.push('/')
  }

  function handleCreate() {
    if (!newName.trim()) return
    const now = new Date().toISOString()
    const proj: WifiProject = {
      id: `proj_${Date.now()}`,
      name: newName.trim(),
      description: '',
      sites: [],
      createdAt: now,
      updatedAt: now,
    }
    saveProject(proj)
    setCreating(false)
    setNewName('')
    reload()
  }

  function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    if (confirm('Delete this project?')) { deleteProject(id); reload() }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Top bar */}
      <header className="border-b border-gray-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wifi className="w-5 h-5 text-cyan-400" />
          <span className="font-semibold text-sm text-white">WiFi Network PM</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs font-medium text-white">{user.name}</div>
            <div className={`text-[10px] ${ROLE_COLORS[user.role]}`}>{ROLE_LABELS[user.role]}</div>
          </div>
          <button onClick={handleLogout} className="text-gray-500 hover:text-gray-300 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-white">Projects</h1>
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> New Project
          </button>
        </div>

        {/* Create form */}
        {creating && (
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5 space-y-3">
            <p className="text-xs font-medium text-gray-300">New project name</p>
            <input
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              placeholder="e.g. HQ Network Rollout"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600 transition-colors"
            />
            <div className="flex gap-2">
              <button onClick={handleCreate} disabled={!newName.trim()}
                className="bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors">
                Create
              </button>
              <button onClick={() => { setCreating(false); setNewName('') }}
                className="text-gray-400 hover:text-gray-200 text-xs px-4 py-2 rounded-xl border border-gray-700 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Project list */}
        {projects.length === 0 ? (
          <div className="text-center py-20 text-gray-600">
            <Wifi className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No projects yet — create one to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map(p => {
              const active   = p.sites.filter(s => s.status === 'active').length
              const total    = p.sites.length
              const deploying = p.sites.filter(s => s.status === 'deploying').length
              return (
                <div
                  key={p.id}
                  onClick={() => router.push(`/projects/${p.id}`)}
                  className="group bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-600 cursor-pointer transition-colors flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-900 flex items-center justify-center flex-shrink-0">
                    <Wifi className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white">{p.name}</div>
                    {p.description && <div className="text-xs text-gray-500 mt-0.5 truncate">{p.description}</div>}
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1 text-[10px] text-gray-500">
                        <Globe className="w-3 h-3" /> {total} sites
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-green-400">
                        <Radio className="w-3 h-3" /> {active} active
                      </div>
                      {deploying > 0 && (
                        <div className="text-[10px] text-yellow-400">{deploying} deploying</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={e => handleDelete(p.id, e)}
                      className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-950/30 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
