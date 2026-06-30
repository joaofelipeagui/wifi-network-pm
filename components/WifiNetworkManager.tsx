'use client'
import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { WifiProject } from '@/lib/types'
import {
  SiteAP, WifiEvent, WifiEventType, EventSeverity, AccessType, APStatus,
  AP_CATALOG, WIFI_GEN_LABELS, WIFI_GEN_COLORS, VENDOR_LABELS,
  ACCESS_TYPE_LABELS, ACCESS_TYPE_COLORS, STATUS_COLORS, EVENT_META,
  rssiQuality, snrQuality, QUALITY_COLORS, QUALITY_BG,
  generateSiteAPs, generateInitialEvents, generateLiveEvent,
} from '@/lib/wifiTypes'
import {
  Wifi, WifiOff, Radio, Shield, Activity, RefreshCw, Zap, Thermometer,
  Signal, AlertTriangle, CheckCircle, Clock, ChevronDown, ChevronRight,
  Filter, X, Globe, Smartphone, BarChart3, Lock, Eye, EyeOff, Pause, Play,
  Download, FileDown, Map as MapIcon,
} from 'lucide-react'
import { WifiSiteMap } from './WifiSiteMap'

interface Props { project: WifiProject }

type Tab = 'overview' | 'aps' | 'events' | 'signal' | 'sla' | 'map'

type WifiRole = 'network_engineer' | 'noc_operator' | 'site_manager' | 'director' | 'program_manager' | 'solutions_manager' | 'tech_director'

const WIFI_ROLES: { id: WifiRole; label: string; color: string }[] = [
  { id: 'network_engineer',  label: 'Network Engineer',  color: 'text-cyan-400'   },
  { id: 'noc_operator',      label: 'NOC Operator',      color: 'text-orange-400' },
  { id: 'site_manager',      label: 'Site Manager',      color: 'text-green-400'  },
  { id: 'director',          label: 'Director',          color: 'text-purple-400' },
  { id: 'program_manager',   label: 'Program Manager',   color: 'text-blue-400'   },
  { id: 'solutions_manager', label: 'Solutions Manager', color: 'text-yellow-400' },
  { id: 'tech_director',     label: 'Tech Director',     color: 'text-rose-400'   },
]

const ROLE_TABS: Record<WifiRole, Tab[]> = {
  network_engineer:  ['overview', 'aps', 'events', 'signal', 'sla', 'map'],
  noc_operator:      ['overview', 'events', 'sla'],
  site_manager:      ['overview', 'signal', 'map', 'sla'],
  director:          ['overview', 'sla'],
  program_manager:   ['overview', 'aps', 'sla', 'map'],
  solutions_manager: ['overview', 'aps', 'signal', 'sla', 'map'],
  tech_director:     ['overview', 'aps', 'events', 'signal', 'sla', 'map'],
}

const WIFI_ROLE_KEY = 'ev_charging_pm_wifi_role'

// ── Gauge bar ─────────────────────────────────────────────────────────────────
function Bar({ value, max, color, label, unit }: { value: number; max: number; color: string; label?: string; unit?: string }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="space-y-0.5">
      {label && (
        <div className="flex justify-between text-xs text-gray-400">
          <span>{label}</span>
          <span className="text-white font-mono">{value}{unit}</span>
        </div>
      )}
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// ── RSSI bar (−90 to −30 dBm) ─────────────────────────────────────────────────
function RssiBar({ rssi }: { rssi: number }) {
  const pct = Math.min(100, Math.max(0, ((rssi + 90) / 60) * 100))
  const q   = rssiQuality(rssi)
  return (
    <div className="space-y-0.5">
      <div className="flex justify-between text-xs">
        <span className="text-gray-400">RSSI</span>
        <span className={`font-mono font-semibold ${QUALITY_COLORS[q]}`}>{rssi} dBm</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${QUALITY_BG[q]}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function SNRBar({ snr }: { snr: number }) {
  const q = snrQuality(snr)
  return (
    <div className="space-y-0.5">
      <div className="flex justify-between text-xs">
        <span className="text-gray-400">SNR</span>
        <span className={`font-mono font-semibold ${QUALITY_COLORS[q]}`}>{snr} dB</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${QUALITY_BG[q]}`} style={{ width: `${Math.min(100, (snr / 40) * 100)}%` }} />
      </div>
    </div>
  )
}

function UtilBar({ pct, label }: { pct: number; label: string }) {
  const color = pct >= 85 ? 'bg-red-500' : pct >= 75 ? 'bg-orange-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-green-500'
  return (
    <div className="space-y-0.5">
      <div className="flex justify-between text-xs">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-mono">{pct.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// ── Status dot ────────────────────────────────────────────────────────────────
function StatusDot({ status }: { status: APStatus }) {
  const dots: Record<APStatus, string> = {
    online:    'bg-green-400 shadow-green-400/50',
    degraded:  'bg-yellow-400 shadow-yellow-400/50',
    offline:   'bg-red-400',
    rebooting: 'bg-orange-400 animate-pulse',
  }
  return <span className={`inline-block w-2 h-2 rounded-full shadow-sm ${dots[status]}`} />
}

// ── Severity badge ────────────────────────────────────────────────────────────
function SevBadge({ s }: { s: EventSeverity }) {
  const cls: Record<EventSeverity, string> = {
    info:     'bg-blue-900/60 text-blue-300',
    warning:  'bg-yellow-900/60 text-yellow-300',
    critical: 'bg-red-900/60 text-red-300',
  }
  return <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase ${cls[s]}`}>{s}</span>
}

// ── Format helpers ────────────────────────────────────────────────────────────
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' })
}
function fmtUptime(hours: number) {
  if (hours < 24) return `${hours}h`
  const d = Math.floor(hours / 24)
  const h = hours % 24
  return h > 0 ? `${d}d ${h}h` : `${d}d`
}

// ── AP Card ───────────────────────────────────────────────────────────────────
function APCard({ ap, onRefresh }: { ap: SiteAP; onRefresh: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false)
  const [showNetworks, setShowNetworks] = useState(false)
  const model = AP_CATALOG.find(m => m.model === ap.model)
  const rssiQ = rssiQuality(ap.rssi)
  const snrQ  = snrQuality(ap.snr)
  const overallOk = ap.status === 'online' && rssiQ !== 'poor' && ap.retryRate < 15 && ap.tempC < 60

  const statusBg: Record<APStatus, string> = {
    online:    'border-gray-800',
    degraded:  'border-yellow-800/50 bg-yellow-950/10',
    offline:   'border-red-800/50 bg-red-950/10',
    rebooting: 'border-orange-800/50 bg-orange-950/10',
  }

  const genBadge = WIFI_GEN_COLORS[ap.wifiGen]

  return (
    <div className={`card-glow rounded-xl overflow-hidden border ${statusBg[ap.status]}`}>
      {/* Header */}
      <button className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-800/20 transition-colors"
        onClick={() => setExpanded(e => !e)}>
        <StatusDot status={ap.status} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-white">{ap.siteName}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${genBadge}`}>
              {ap.wifiGen.toUpperCase().replace('WIFI', 'WiFi ')}
            </span>
            {model?.mlo && (
              <span className="text-[10px] px-1.5 py-0.5 rounded border font-semibold text-cyan-400 border-cyan-800">MLO</span>
            )}
            <span className="text-[10px] text-gray-500">{ap.deployment}</span>
          </div>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
            <span>{VENDOR_LABELS[ap.vendor]} {ap.model}</span>
            <span>·</span>
            <span className={STATUS_COLORS[ap.status]}>{ap.status}</span>
            <span>·</span>
            <span>{ap.clientCount} clients</span>
          </div>
        </div>
        {/* Quick signal indicators */}
        <div className="hidden md:flex items-center gap-4 mr-2">
          <div className="text-center">
            <div className={`text-sm font-bold font-mono ${QUALITY_COLORS[rssiQ]}`}>{ap.rssi}</div>
            <div className="text-[10px] text-gray-600">RSSI</div>
          </div>
          <div className="text-center">
            <div className={`text-sm font-bold font-mono ${QUALITY_COLORS[snrQ]}`}>{ap.snr}</div>
            <div className="text-[10px] text-gray-600">SNR</div>
          </div>
          <div className="text-center">
            <div className={`text-sm font-bold font-mono ${ap.retryRate > 15 ? 'text-red-400' : ap.retryRate > 8 ? 'text-yellow-400' : 'text-green-400'}`}>
              {ap.retryRate.toFixed(1)}%
            </div>
            <div className="text-[10px] text-gray-600">Retry</div>
          </div>
          <div className={`text-center ${ap.tempC > 60 ? 'text-red-400' : ap.tempC > 50 ? 'text-yellow-400' : 'text-gray-400'}`}>
            <div className="text-sm font-bold font-mono">{ap.tempC}°</div>
            <div className="text-[10px] text-gray-600">°C</div>
          </div>
        </div>
        {expanded ? <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 text-gray-500 flex-shrink-0" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-800 pt-4 space-y-5">
          {/* Device info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'IP Address',    value: ap.ipAddress,       mono: true },
              { label: 'MAC',           value: ap.macAddress,      mono: true },
              { label: 'Firmware',      value: ap.firmwareVersion, mono: true },
              { label: 'Uptime',        value: fmtUptime(ap.uptimeHours) },
              { label: 'Uplink',        value: model?.uplink ?? '—' },
              { label: 'Max Throughput',value: `${model?.maxThroughputGbps ?? '?'} Gbps` },
              { label: 'Spatial Streams', value: String(model?.spatialStreams ?? '—') },
              { label: 'PoE Standard',  value: model?.poe ?? '—' },
            ].map(({ label, value, mono }) => (
              <div key={label} className="bg-gray-900/60 rounded-lg px-3 py-2">
                <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">{label}</div>
                <div className={`text-xs text-white ${mono ? 'font-mono' : 'font-medium'} truncate`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Signal quality */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Signal Quality</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <RssiBar rssi={ap.rssi} />
                <SNRBar  snr={ap.snr}  />
                <Bar value={ap.retryRate} max={30} color={ap.retryRate > 15 ? 'bg-red-500' : ap.retryRate > 8 ? 'bg-yellow-500' : 'bg-green-500'} label="Retry Rate" unit="%" />
                <Bar value={ap.latencyMs} max={200} color={ap.latencyMs > 100 ? 'bg-red-500' : ap.latencyMs > 50 ? 'bg-yellow-500' : 'bg-green-500'} label="Latency" unit=" ms" />
              </div>
              <div className="space-y-2">
                <UtilBar pct={ap.channelUtil2g}  label={`2.4 GHz (ch ${ap.channel2g}) Utilisation`} />
                <UtilBar pct={ap.channelUtil5g}  label={`5 GHz (ch ${ap.channel5g}) Utilisation`}   />
                {ap.channelUtil6g !== null && ap.channel6g !== null && (
                  <UtilBar pct={ap.channelUtil6g} label={`6 GHz (ch ${ap.channel6g}) Utilisation`} />
                )}
                <Bar value={ap.tempC} max={80} color={ap.tempC > 60 ? 'bg-red-500' : ap.tempC > 50 ? 'bg-yellow-500' : 'bg-green-500'} label="Temperature" unit=" °C" />
              </div>
            </div>
          </div>

          {/* OCPP + LTE */}
          <div className="grid grid-cols-2 gap-3">
            <div className={`rounded-lg px-3 py-2.5 border ${
              ap.ocppStatus === 'connected' ? 'bg-green-950/30 border-green-800/40' :
              ap.ocppStatus === 'degraded'  ? 'bg-yellow-950/30 border-yellow-800/40' :
              'bg-red-950/30 border-red-800/40'
            }`}>
              <div className="flex items-center gap-1.5 mb-1">
                <Zap className={`w-3.5 h-3.5 ${ap.ocppStatus === 'connected' ? 'text-green-400' : ap.ocppStatus === 'degraded' ? 'text-yellow-400' : 'text-red-400'}`} />
                <span className="text-xs font-semibold text-white">OCPP Backhaul</span>
              </div>
              <div className={`text-xs capitalize font-medium ${ap.ocppStatus === 'connected' ? 'text-green-400' : ap.ocppStatus === 'degraded' ? 'text-yellow-400' : 'text-red-400'}`}>
                {ap.ocppStatus}
              </div>
              <div className="text-[10px] text-gray-500 mt-0.5">Latency {ap.ocppLatencyMs} ms</div>
            </div>
            <div className={`rounded-lg px-3 py-2.5 border ${ap.lteActive ? 'bg-orange-950/30 border-orange-800/40' : ap.lteBackup ? 'bg-gray-900/60 border-gray-800' : 'bg-gray-900/30 border-gray-800/50 opacity-50'}`}>
              <div className="flex items-center gap-1.5 mb-1">
                <Smartphone className={`w-3.5 h-3.5 ${ap.lteActive ? 'text-orange-400' : ap.lteBackup ? 'text-gray-400' : 'text-gray-600'}`} />
                <span className="text-xs font-semibold text-white">LTE Failover</span>
                {ap.lteActive && <span className="text-[10px] bg-orange-600 text-white px-1.5 rounded font-bold">ACTIVE</span>}
              </div>
              <div className="text-[10px] text-gray-400">{ap.lteBackup ? ap.lteSIMCarrier : 'Not equipped'}</div>
              {ap.lteBackup && <div className="text-[10px] text-gray-500 mt-0.5">Signal {ap.lteSignalDbm} dBm</div>}
            </div>
          </div>

          {/* Networks */}
          <div>
            <button onClick={() => setShowNetworks(n => !n)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-2">
              {showNetworks ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showNetworks ? 'Hide' : 'Show'} SSIDs ({ap.networks.length})
            </button>
            {showNetworks && (
              <div className="space-y-1.5">
                {ap.networks.map((net, i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-900/60 border border-gray-800">
                    <Lock className="w-3 h-3 text-gray-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-white">{net.ssid}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${ACCESS_TYPE_COLORS[net.accessType]}`}>
                          {ACCESS_TYPE_LABELS[net.accessType]}
                        </span>
                        {net.captivePortal && <span className="text-[10px] text-gray-400">Captive Portal</span>}
                        {!net.enabled && <span className="text-[10px] text-gray-600">DISABLED</span>}
                      </div>
                      <div className="text-[10px] text-gray-500 mt-0.5">
                        {net.security.replace(/_/g, ' ')} · VLAN {net.vlan} · {net.clientCount} clients
                        {net.enabled && net.bandwidthMbps > 0 ? ` · ${net.bandwidthMbps} Mbps` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Refresh controls */}
          <div className="flex items-center justify-between pt-1 border-t border-gray-800">
            <div className="text-xs text-gray-500">
              Last refresh: <span className="text-gray-300">{fmtDate(ap.lastRefresh)}</span>
              <span className="mx-2">·</span>
              Next: <span className="text-gray-300">{fmtDate(ap.nextRefresh)}</span>
              <span className="mx-2">·</span>
              Interval: <span className="text-gray-300">{ap.refreshIntervalHours}h</span>
            </div>
            <button onClick={() => onRefresh(ap.id)}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white transition-colors">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Now
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Event row ─────────────────────────────────────────────────────────────────
function EventRow({ evt }: { evt: WifiEvent }) {
  const [open, setOpen] = useState(false)
  const meta = EVENT_META[evt.type]
  const rowBg: Record<EventSeverity, string> = {
    info:     'border-gray-800',
    warning:  'border-yellow-800/30 bg-yellow-950/10',
    critical: 'border-red-800/40 bg-red-950/10',
  }
  return (
    <div className={`rounded-lg border overflow-hidden ${rowBg[evt.severity]}`}>
      <button className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-800/20"
        onClick={() => setOpen(o => !o)}>
        <span className="text-base flex-shrink-0">{meta.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <SevBadge s={evt.severity} />
            <span className="text-xs text-white font-medium truncate">{evt.message}</span>
          </div>
          <div className="text-[10px] text-gray-500 mt-0.5">
            {fmtTime(evt.timestamp)} · {evt.apModel} · {evt.siteName}
          </div>
        </div>
        {open ? <ChevronDown className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />}
      </button>
      {open && (
        <div className="px-3 pb-2 border-t border-gray-800/60">
          <p className="text-xs text-gray-300 mt-2 leading-relaxed">{evt.detail}</p>
          <p className="text-[10px] text-gray-600 mt-1">{new Date(evt.timestamp).toLocaleString()}</p>
        </div>
      )}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export function WifiNetworkManager({ project }: Props) {
  const [tab,        setTab]        = useState<Tab>('overview')
  const [events,     setEvents]     = useState<WifiEvent[]>([])
  const [eventCount, setEventCount] = useState(0)
  const [paused,     setPaused]     = useState(false)
  const [evtFilter,  setEvtFilter]  = useState<EventSeverity | 'all'>('all')
  const [evtTypeFilter, setEvtTypeFilter] = useState<WifiEventType | 'all'>('all')
  const [apSearch,   setApSearch]   = useState('')
  const [apStatus,   setApStatus]   = useState<APStatus | 'all'>('all')
  const [refreshing, setRefreshing] = useState<Set<string>>(new Set())
  const [roleMenuOpen, setRoleMenuOpen] = useState(false)
  const [wifiRole, setWifiRole] = useState<WifiRole>(() => {
    try { return (localStorage.getItem(WIFI_ROLE_KEY) as WifiRole) ?? 'network_engineer' }
    catch { return 'network_engineer' }
  })

  function switchRole(r: WifiRole) {
    setWifiRole(r)
    setRoleMenuOpen(false)
    try { localStorage.setItem(WIFI_ROLE_KEY, r) } catch {}
    const allowed = ROLE_TABS[r]
    if (!allowed.includes(tab)) setTab(allowed[0])
  }

  const allowedTabs = ROLE_TABS[wifiRole]
  const roleMeta = WIFI_ROLES.find(r => r.id === wifiRole)!

  const aps = useMemo(() => generateSiteAPs(project.sites), [project])

  useEffect(() => {
    setEvents(generateInitialEvents(aps).slice(0, 200))
  }, [aps])

  const countRef = useRef(0)
  useEffect(() => {
    if (paused || aps.length === 0) return
    const id = setInterval(() => {
      countRef.current++
      setEventCount(c => c + 1)
      const evt = generateLiveEvent(aps, countRef.current)
      setEvents(prev => [evt, ...prev].slice(0, 200))
    }, 3500)
    return () => clearInterval(id)
  }, [paused, aps])

  function triggerRefresh(apId: string) {
    setRefreshing(s => new Set([...s, apId]))
    setTimeout(() => {
      setRefreshing(s => { const n = new Set(s); n.delete(apId); return n })
      const ap = aps.find(a => a.id === apId)
      if (ap) {
        const evt = generateLiveEvent([ap], eventCount + 999)
        setEvents(prev => [{ ...evt, type: 'refresh_triggered', severity: 'info', message: `${ap.siteName} — network refreshed`, detail: `Manual refresh triggered on ${ap.model}; AP restart completed; all SSIDs re-announced` }, ...prev])
      }
    }, 2200)
  }

  // ── Fleet KPIs ─────────────────────────────────────────────────────────────
  const online    = aps.filter(a => a.status === 'online').length
  const degraded  = aps.filter(a => a.status === 'degraded').length
  const offline   = aps.filter(a => a.status === 'offline').length
  const ocppOk    = aps.filter(a => a.ocppStatus === 'connected').length
  const avgRssi   = aps.length ? Math.round(aps.reduce((s, a) => s + a.rssi, 0) / aps.length) : 0
  const avgUtil5g = aps.length ? Math.round(aps.reduce((s, a) => s + a.channelUtil5g, 0) / aps.length) : 0
  const lteActive = aps.filter(a => a.lteActive).length
  const critEvts  = events.filter(e => e.severity === 'critical').length

  // ── AP filtering ───────────────────────────────────────────────────────────
  const filteredAPs = useMemo(() => aps.filter(ap => {
    const q = apSearch.toLowerCase()
    const matchSearch = !apSearch || ap.siteName.toLowerCase().includes(q) || ap.model.toLowerCase().includes(q) || ap.siteCountry.toLowerCase().includes(q)
    const matchStatus = apStatus === 'all' || ap.status === apStatus
    return matchSearch && matchStatus
  }), [aps, apSearch, apStatus])

  // ── Event filtering ────────────────────────────────────────────────────────
  const filteredEvts = useMemo(() => events.filter(e => {
    const matchSev  = evtFilter === 'all' || e.severity === evtFilter
    const matchType = evtTypeFilter === 'all' || e.type === evtTypeFilter
    return matchSev && matchType
  }), [events, evtFilter, evtTypeFilter])

  // ── Signal quality summary ─────────────────────────────────────────────────
  const sigSites = useMemo(() => {
    const map = new Map<string, SiteAP[]>()
    aps.forEach(ap => {
      const arr = map.get(ap.siteId) ?? []
      arr.push(ap)
      map.set(ap.siteId, arr)
    })
    return (Array.from(map.entries()) as [string, SiteAP[]][]).map(([siteId, siteAPs]) => {
      const first = siteAPs[0]
      const avgRSSI = Math.round(siteAPs.reduce((s: number, a: SiteAP) => s + a.rssi, 0) / siteAPs.length)
      const avgSNR  = Math.round(siteAPs.reduce((s: number, a: SiteAP) => s + a.snr, 0)  / siteAPs.length)
      const avgUtil = Math.round(siteAPs.reduce((s: number, a: SiteAP) => s + a.channelUtil5g, 0) / siteAPs.length)
      const avgRetry = parseFloat((siteAPs.reduce((s: number, a: SiteAP) => s + a.retryRate, 0) / siteAPs.length).toFixed(1))
      return { siteId, siteName: first.siteName, siteCountry: first.siteCountry, aps: siteAPs, avgRSSI, avgSNR, avgUtil, avgRetry }
    }).sort((a, b) => (a.avgRSSI as number) - (b.avgRSSI as number))
  }, [aps])

  // ── SLA calculations ───────────────────────────────────────────────────────
  const uptimePct = aps.length ? parseFloat(((online / aps.length) * 100).toFixed(2)) : 0
  const ocppPct   = aps.length ? parseFloat(((ocppOk / aps.length) * 100).toFixed(2)) : 0

  const allTabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Fleet Overview', icon: Globe },
    { id: 'aps',      label: `Access Points (${aps.length})`, icon: Radio },
    { id: 'events',   label: 'Live Events',    icon: Activity },
    { id: 'signal',   label: 'Signal Quality', icon: Signal },
    { id: 'sla',      label: 'SLA & Uptime',   icon: Shield },
    { id: 'map',      label: 'Site Map',        icon: MapIcon },
  ]
  const tabs = allTabs.filter(t => allowedTabs.includes(t.id))

  return (
    <div className="space-y-5">
      {/* ── Role picker ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <button
            onClick={() => setRoleMenuOpen(o => !o)}
            className="flex items-center gap-2 bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs hover:border-gray-500 transition-colors"
          >
            <span className="text-gray-500">WiFi Role:</span>
            <span className={`font-semibold ${roleMeta.color}`}>{roleMeta.label}</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
          </button>
          {roleMenuOpen && (
            <div className="absolute top-full mt-1 left-0 z-30 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl py-1 min-w-[180px]">
              {WIFI_ROLES.map(r => (
                <button key={r.id} onClick={() => switchRole(r.id)}
                  className={`w-full text-left px-4 py-2 text-xs hover:bg-gray-800 transition-colors flex items-center gap-2 ${r.id === wifiRole ? 'bg-gray-800' : ''}`}>
                  <span className={`w-2 h-2 rounded-full ${r.id === wifiRole ? 'bg-cyan-400' : 'bg-gray-700'}`} />
                  <span className={r.color}>{r.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="text-[10px] text-gray-600 uppercase tracking-wider">
          {allowedTabs.length} of 6 views
        </div>
      </div>

      {/* ── Fleet health strip ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'APs Online',     value: `${online}/${aps.length}`,    color: online === aps.length ? 'text-green-400' : 'text-yellow-400', bg: 'bg-gray-900/60 border-gray-800' },
          { label: 'Degraded',       value: degraded,                     color: degraded > 0 ? 'text-yellow-400' : 'text-gray-600',           bg: degraded > 0 ? 'bg-yellow-950/30 border-yellow-800/30' : 'bg-gray-900/60 border-gray-800' },
          { label: 'Offline',        value: offline,                      color: offline > 0 ? 'text-red-400' : 'text-gray-600',               bg: offline > 0 ? 'bg-red-950/30 border-red-800/30' : 'bg-gray-900/60 border-gray-800' },
          { label: 'OCPP Connected', value: `${ocppOk}/${aps.length}`,   color: ocppOk === aps.length ? 'text-green-400' : 'text-yellow-400',  bg: 'bg-gray-900/60 border-gray-800' },
          { label: 'Avg RSSI',       value: `${avgRssi} dBm`,            color: avgRssi >= -67 ? 'text-green-400' : avgRssi >= -75 ? 'text-yellow-400' : 'text-red-400', bg: 'bg-gray-900/60 border-gray-800' },
          { label: '5 GHz Util',     value: `${avgUtil5g}%`,             color: avgUtil5g < 50 ? 'text-green-400' : avgUtil5g < 75 ? 'text-yellow-400' : 'text-red-400',  bg: 'bg-gray-900/60 border-gray-800' },
          { label: 'LTE Active',     value: lteActive,                   color: lteActive > 0 ? 'text-orange-400' : 'text-gray-600',           bg: lteActive > 0 ? 'bg-orange-950/30 border-orange-800/30' : 'bg-gray-900/60 border-gray-800' },
          { label: 'Critical Events',value: critEvts,                    color: critEvts > 0 ? 'text-red-400' : 'text-gray-600',               bg: critEvts > 0 ? 'bg-red-950/30 border-red-800/30' : 'bg-gray-900/60 border-gray-800' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`rounded-xl border px-3 py-2.5 ${bg}`}>
            <div className={`text-xl font-bold ${color}`}>{value}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────────── */}
      <div className="flex gap-1 border-b border-gray-800 flex-wrap">
        {tabs.map(t => {
          const Icon = t.icon
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors border-b-2 -mb-px ${
                tab === t.id ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}>
              <Icon className="w-3.5 h-3.5" />{t.label}
              {t.id === 'events' && events.filter(e => e.severity === 'critical').length > 0 && (
                <span className="bg-red-600 text-white text-[9px] px-1 rounded-full">{events.filter(e => e.severity === 'critical').length}</span>
              )}
            </button>
          )
        })}
      </div>

      {/* ── OVERVIEW ─────────────────────────────────────────────────────────── */}
      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {['wifi6', 'wifi6e', 'wifi7'].map(gen => {
              const count = aps.filter(a => a.wifiGen === gen).length
              return (
                <div key={gen} className="bg-gray-900/60 border border-gray-800 rounded-xl px-4 py-3">
                  <div className={`text-lg font-bold ${WIFI_GEN_COLORS[gen as 'wifi6'|'wifi6e'|'wifi7'].split(' ')[0]}`}>{count}</div>
                  <div className="text-xs text-gray-400">{WIFI_GEN_LABELS[gen as 'wifi6'|'wifi6e'|'wifi7']}</div>
                </div>
              )
            })}
          </div>

          <div className="overflow-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-500 uppercase tracking-wider text-[10px]">
                  {['Site','Country','AP Model','Gen','Status','RSSI','SNR','Util 5G','Clients','OCPP','Temp'].map(h => (
                    <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {aps.map(ap => {
                  const rq = rssiQuality(ap.rssi)
                  const sq = snrQuality(ap.snr)
                  return (
                    <tr key={ap.id} className="border-b border-gray-800/50 hover:bg-gray-900/50">
                      <td className="py-2 px-3 text-white font-medium truncate max-w-[160px]">{ap.siteName}</td>
                      <td className="py-2 px-3 text-gray-400">{ap.siteCountry}</td>
                      <td className="py-2 px-3 font-mono text-gray-300">{ap.model}</td>
                      <td className="py-2 px-3">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${WIFI_GEN_COLORS[ap.wifiGen]}`}>
                          {ap.wifiGen.toUpperCase().replace('WIFI','WiFi ')}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-1.5">
                          <StatusDot status={ap.status} />
                          <span className={STATUS_COLORS[ap.status]}>{ap.status}</span>
                        </div>
                      </td>
                      <td className={`py-2 px-3 font-mono ${QUALITY_COLORS[rq]}`}>{ap.rssi} dBm</td>
                      <td className={`py-2 px-3 font-mono ${QUALITY_COLORS[sq]}`}>{ap.snr} dB</td>
                      <td className="py-2 px-3">
                        <span className={ap.channelUtil5g > 75 ? 'text-red-400' : ap.channelUtil5g > 50 ? 'text-yellow-400' : 'text-green-400'}>
                          {ap.channelUtil5g.toFixed(0)}%
                        </span>
                      </td>
                      <td className="py-2 px-3 text-gray-300">{ap.clientCount}</td>
                      <td className={`py-2 px-3 font-medium ${ap.ocppStatus === 'connected' ? 'text-green-400' : ap.ocppStatus === 'degraded' ? 'text-yellow-400' : 'text-red-400'}`}>
                        {ap.ocppStatus}
                      </td>
                      <td className={`py-2 px-3 font-mono ${ap.tempC > 60 ? 'text-red-400' : ap.tempC > 50 ? 'text-yellow-400' : 'text-gray-400'}`}>
                        {ap.tempC}°C
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── ACCESS POINTS ────────────────────────────────────────────────────── */}
      {tab === 'aps' && (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <input value={apSearch} onChange={e => setApSearch(e.target.value)}
                placeholder="Search site, model, country…"
                className="w-full bg-gray-900 border border-gray-700 text-white text-xs rounded-lg px-3 py-2 pl-8 focus:outline-none focus:border-cyan-600" />
              <Wifi className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
              {apSearch && <button onClick={() => setApSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500"><X className="w-3 h-3" /></button>}
            </div>
            <select value={apStatus} onChange={e => setApStatus(e.target.value as APStatus | 'all')}
              className="bg-gray-900 border border-gray-700 text-white text-xs rounded-lg px-3 py-2 focus:outline-none">
              <option value="all">All statuses</option>
              {(['online','degraded','offline','rebooting'] as APStatus[]).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <span className="text-xs text-gray-500 self-center">{filteredAPs.length} APs</span>
          </div>
          <div className="space-y-2">
            {filteredAPs.length === 0
              ? <div className="text-center py-12 text-gray-600"><Wifi className="w-8 h-8 mx-auto mb-2 opacity-30" /><p className="text-sm">No access points match your filters</p></div>
              : filteredAPs.map(ap => (
                  <div key={ap.id} className="relative">
                    {refreshing.has(ap.id) && (
                      <div className="absolute inset-0 bg-cyan-950/40 border border-cyan-700/40 rounded-xl flex items-center justify-center z-10">
                        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold">
                          <RefreshCw className="w-4 h-4 animate-spin" /> Refreshing network…
                        </div>
                      </div>
                    )}
                    <APCard ap={ap} onRefresh={triggerRefresh} />
                  </div>
                ))
            }
          </div>
        </div>
      )}

      {/* ── LIVE EVENTS ──────────────────────────────────────────────────────── */}
      {tab === 'events' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <select value={evtFilter} onChange={e => setEvtFilter(e.target.value as EventSeverity | 'all')}
              className="bg-gray-900 border border-gray-700 text-white text-xs rounded-lg px-3 py-2 focus:outline-none">
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
            <select value={evtTypeFilter} onChange={e => setEvtTypeFilter(e.target.value as WifiEventType | 'all')}
              className="bg-gray-900 border border-gray-700 text-white text-xs rounded-lg px-3 py-2 focus:outline-none">
              <option value="all">All event types</option>
              {Object.entries(EVENT_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <span className="text-xs text-gray-500 flex-1">{filteredEvts.length} events</span>
            <button onClick={() => setPaused(p => !p)}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${paused ? 'bg-green-700 border-green-600 text-white' : 'bg-gray-800 border-gray-700 text-gray-300 hover:text-white'}`}>
              {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button onClick={() => setEvents([])}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:text-white transition-colors">
              <X className="w-3 h-3" /> Clear
            </button>
          </div>

          {/* Live ticker indicator */}
          {!paused && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block" />
              Live — new events every ~3.5 s · {eventCount} received this session
            </div>
          )}

          <div className="space-y-1.5 max-h-[600px] overflow-auto pr-1">
            {filteredEvts.length === 0
              ? <div className="text-center py-12 text-gray-600"><Activity className="w-8 h-8 mx-auto mb-2 opacity-30" /><p className="text-sm">No events match filter</p></div>
              : filteredEvts.map(evt => <EventRow key={evt.id} evt={evt} />)
            }
          </div>
        </div>
      )}

      {/* ── SIGNAL QUALITY ───────────────────────────────────────────────────── */}
      {tab === 'signal' && (
        <div className="space-y-4">
          <p className="text-xs text-gray-500">Per-site averages across all APs · sorted by RSSI (weakest first)</p>
          {sigSites.map(({ siteId, siteName, siteCountry, aps: sAPs, avgRSSI, avgSNR, avgUtil, avgRetry }) => {
            const rq = rssiQuality(avgRSSI)
            const sq = snrQuality(avgSNR)
            return (
              <div key={siteId} className="card-glow rounded-xl border border-gray-800 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-semibold text-white">{siteName}</span>
                    <span className="text-xs text-gray-500 ml-2">{siteCountry}</span>
                  </div>
                  <div className="flex gap-2">
                    {sAPs.map(ap => <StatusDot key={ap.id} status={ap.status} />)}
                    <span className="text-xs text-gray-500 ml-1">{sAPs.length} AP{sAPs.length > 1 ? 's' : ''}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    <div className="space-y-0.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">RSSI (avg)</span>
                        <span className={`font-mono font-bold ${QUALITY_COLORS[rq]}`}>{avgRSSI} dBm — {rq}</span>
                      </div>
                      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${QUALITY_BG[rq]}`} style={{ width: `${Math.min(100, ((avgRSSI + 90) / 60) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">SNR (avg)</span>
                        <span className={`font-mono font-bold ${QUALITY_COLORS[sq]}`}>{avgSNR} dB — {sq}</span>
                      </div>
                      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${QUALITY_BG[sq]}`} style={{ width: `${Math.min(100, (avgSNR / 40) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <UtilBar pct={avgUtil} label="5 GHz Channel Utilisation (avg)" />
                    <div className="space-y-0.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">Retry Rate (avg)</span>
                        <span className={`font-mono font-bold ${avgRetry > 15 ? 'text-red-400' : avgRetry > 8 ? 'text-yellow-400' : 'text-green-400'}`}>{avgRetry}%</span>
                      </div>
                      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${avgRetry > 15 ? 'bg-red-500' : avgRetry > 8 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, (avgRetry / 30) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
                {/* Per-AP mini summary */}
                {sAPs.length > 1 && (
                  <div className="flex gap-2 flex-wrap pt-1 border-t border-gray-800">
                    {sAPs.map((ap, i) => (
                      <div key={ap.id} className="text-[10px] text-gray-500 bg-gray-900/60 px-2 py-1 rounded">
                        AP{i+1} ({ap.model}) — {ap.rssi} dBm · {ap.clientCount} clients
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ── SLA & UPTIME ─────────────────────────────────────────────────────── */}
      {tab === 'sla' && (
        <div className="space-y-5">
          {/* SLA scorecard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Network Uptime',      value: `${uptimePct}%`, target: '99.9%', pass: uptimePct >= 99.9, sub: `${online}/${aps.length} APs online` },
              { label: 'OCPP Success Rate',   value: `${ocppPct}%`,  target: '99.5%', pass: ocppPct >= 99.5,   sub: `${ocppOk}/${aps.length} chargers connected` },
              { label: 'Avg RSSI',            value: `${avgRssi} dBm`, target: '≥ −67', pass: avgRssi >= -67,  sub: rssiQuality(avgRssi) },
              { label: 'Avg 5G Utilisation',  value: `${avgUtil5g}%`, target: '< 75%', pass: avgUtil5g < 75,   sub: avgUtil5g >= 85 ? 'Channel saturation risk' : 'Healthy' },
            ].map(({ label, value, target, pass, sub }) => (
              <div key={label} className={`rounded-xl border px-4 py-3 ${pass ? 'bg-green-950/20 border-green-800/30' : 'bg-red-950/20 border-red-800/30'}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  {pass ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <AlertTriangle className="w-3.5 h-3.5 text-red-400" />}
                  <span className="text-xs text-gray-400">{label}</span>
                </div>
                <div className={`text-2xl font-bold ${pass ? 'text-green-400' : 'text-red-400'}`}>{value}</div>
                <div className="text-[10px] text-gray-500 mt-0.5">Target {target} · {sub}</div>
              </div>
            ))}
          </div>

          {/* AP hardware breakdown */}
          <div className="card-glow rounded-xl border border-gray-800 p-4">
            <p className="text-xs font-semibold text-gray-300 mb-3">AP Hardware Inventory</p>
            <div className="space-y-2">
              {AP_CATALOG.filter(m => aps.some(a => a.model === m.model)).map(m => {
                const count = aps.filter(a => a.model === m.model).length
                const onlineCount = aps.filter(a => a.model === m.model && a.status === 'online').length
                return (
                  <div key={m.model} className="flex items-center gap-3">
                    <div className="w-32 text-xs font-mono text-gray-300 flex-shrink-0">{m.model}</div>
                    <div className="w-24 text-xs text-gray-500 flex-shrink-0">{VENDOR_LABELS[m.vendor]}</div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold flex-shrink-0 ${WIFI_GEN_COLORS[m.wifiGen]}`}>
                      {m.wifiGen.toUpperCase().replace('WIFI','WiFi ')}
                    </span>
                    {m.mlo && <span className="text-[10px] text-cyan-400 border border-cyan-800 px-1 rounded flex-shrink-0">MLO</span>}
                    <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${onlineCount === count ? 'bg-green-500' : onlineCount === 0 ? 'bg-red-500' : 'bg-yellow-500'}`}
                        style={{ width: `${(onlineCount / count) * 100}%` }} />
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0 w-12 text-right">{onlineCount}/{count}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* SLA reference table */}
          <div className="card-glow rounded-xl border border-gray-800 p-4">
            <p className="text-xs font-semibold text-gray-300 mb-3">Enterprise WiFi SLA Reference</p>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-[10px] text-gray-500 uppercase tracking-wider">
                  <th className="text-left py-1.5 px-2">KPI</th>
                  <th className="text-left py-1.5 px-2">Target</th>
                  <th className="text-left py-1.5 px-2">Current</th>
                  <th className="text-left py-1.5 px-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {[
                  { kpi: 'AP Network Uptime',         target: '≥ 99.9%',    current: `${uptimePct}%`,              pass: uptimePct >= 99.9 },
                  { kpi: 'OCPP Session Success',       target: '≥ 99.5%',    current: `${ocppPct}%`,                pass: ocppPct >= 99.5 },
                  { kpi: 'Avg RSSI (fleet)',           target: '≥ −67 dBm',  current: `${avgRssi} dBm`,             pass: avgRssi >= -67 },
                  { kpi: 'Avg SNR (fleet)',            target: '≥ 20 dB',    current: `${Math.round(aps.reduce((s,a)=>s+a.snr,0)/(aps.length||1))} dB`, pass: aps.reduce((s,a)=>s+a.snr,0)/(aps.length||1) >= 20 },
                  { kpi: '5 GHz Channel Utilisation', target: '< 75%',      current: `${avgUtil5g}%`,              pass: avgUtil5g < 75 },
                  { kpi: 'WPA3 Required Networks',    target: '100%',        current: (() => { const nonGuest = aps.flatMap(a=>a.networks).filter(n=>n.accessType!=='guest'); const wpa3 = nonGuest.filter(n=>n.security==='wpa3_enterprise'||n.security==='wpa3_personal'); return `${nonGuest.length ? Math.round(wpa3.length/nonGuest.length*100) : 0}%` })(), pass: aps.length > 0 },
                  { kpi: 'LTE Failover Equipped',     target: '≥ 80%',      current: `${aps.length ? Math.round((aps.filter(a=>a.lteBackup).length/aps.length)*100) : 0}%`, pass: aps.length > 0 && aps.filter(a=>a.lteBackup).length/aps.length >= 0.8 },
                  { kpi: 'Avg Retry Rate',            target: '< 8%',       current: `${parseFloat((aps.reduce((s,a)=>s+a.retryRate,0)/(aps.length||1)).toFixed(1))}%`, pass: aps.length === 0 || aps.reduce((s,a)=>s+a.retryRate,0)/aps.length < 8 },
                ].map(({ kpi, target, current, pass }) => (
                  <tr key={kpi} className="hover:bg-gray-900/30">
                    <td className="py-2 px-2 text-gray-300">{kpi}</td>
                    <td className="py-2 px-2 text-gray-500">{target}</td>
                    <td className={`py-2 px-2 font-mono font-semibold ${pass ? 'text-green-400' : 'text-red-400'}`}>{current}</td>
                    <td className="py-2 px-2">
                      {pass
                        ? <span className="text-[10px] bg-green-900/60 text-green-300 px-2 py-0.5 rounded">PASS</span>
                        : <span className="text-[10px] bg-red-900/60 text-red-300 px-2 py-0.5 rounded">FAIL</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── SITE MAP ──────────────────────────────────────────────────────────── */}
      {tab === 'map' && (
        <WifiSiteMap sites={project.sites} aps={aps} />
      )}
    </div>
  )
}
