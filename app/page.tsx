'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Wifi, Shield, Radio, Activity } from 'lucide-react'
import { getUser, saveUser, getProjects, saveProject, createSampleProject } from '@/lib/store'
import { WifiRole, ROLE_LABELS, ROLE_COLORS } from '@/lib/types'

const ROLES: WifiRole[] = [
  'network_engineer', 'noc_operator', 'site_manager',
  'director', 'program_manager', 'solutions_manager', 'tech_director',
]

export default function LoginPage() {
  const router = useRouter()
  const [name, setName]   = useState('')
  const [role, setRole]   = useState<WifiRole>('network_engineer')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const u = getUser()
    if (u) { router.replace('/projects'); return }
    setReady(true)
  }, [router])

  function handleLogin() {
    if (!name.trim()) return
    saveUser({ name: name.trim(), role, avatar: name.trim()[0].toUpperCase() })
    if (getProjects().length === 0) saveProject(createSampleProject())
    router.push('/projects')
  }

  if (!ready) return null

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-950">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-950 border border-cyan-800">
            <Wifi className="w-8 h-8 text-cyan-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">WiFi Network PM</h1>
          <p className="text-sm text-gray-400">Enterprise WiFi deployment &amp; monitoring</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: Radio,    label: 'WiFi 6/6E/7' },
            { icon: Activity, label: 'Live NOC'     },
            { icon: Shield,   label: 'WPA3 / WIDS'  },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl px-3 py-2.5 text-center">
              <Icon className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
              <span className="text-[10px] text-gray-400">{label}</span>
            </div>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400">Your name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="e.g. João Felipe"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400">Your role</label>
            <div className="grid grid-cols-1 gap-1.5">
              {ROLES.map(r => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-colors text-xs ${
                    role === r
                      ? 'bg-cyan-950/40 border-cyan-700 text-white'
                      : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-300'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${role === r ? 'bg-cyan-400' : 'bg-gray-700'}`} />
                  <span className={role === r ? ROLE_COLORS[r] : ''}>{ROLE_LABELS[r]}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={!name.trim()}
            className="w-full bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-xl transition-colors"
          >
            Enter Platform
          </button>
        </div>
      </div>
    </div>
  )
}
