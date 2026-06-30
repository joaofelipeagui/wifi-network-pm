'use client'
import { useMemo, useState } from 'react'
import { WifiProject, WifiSite, SITE_TYPE_LABELS } from '@/lib/types'
import { Truck, CheckCircle, Clock, AlertTriangle, Boxes, Plane, Ship } from 'lucide-react'
import { LogisticsMap, pickHubAndMode, TransportMode } from './LogisticsMap'

interface Props { project: WifiProject }

type ShipmentStatus = 'delivered' | 'in_transit' | 'pending' | 'delayed'

interface Shipment {
  siteId:   string
  siteName: string
  country:  string
  lat:      number
  lng:      number
  apModel:  string
  qty:      number
  status:   ShipmentStatus
  eta:      string
  carrier:  string
  hub:      string
  mode:     TransportMode
}

function sr(seed: number, min: number, max: number): number {
  const x = Math.sin(seed + 7.3) * 10000
  const r = x - Math.floor(x)
  return Math.floor(min + r * (max - min + 1))
}

const CARRIERS = ['DHL Express', 'FedEx Freight', 'UPS Supply Chain', 'Local Courier', 'Regional Freight Co.']
const AP_MODELS = ['Catalyst CW9172I', 'Meraki MR57', 'Aruba AP-650', 'Ubiquiti U7-Pro', 'Ruckus T750']
const STATUS_WEIGHTS: ShipmentStatus[] = ['delivered', 'delivered', 'delivered', 'in_transit', 'in_transit', 'pending', 'delayed']

function buildShipments(sites: WifiSite[]): Shipment[] {
  return sites.map((site, i) => {
    const seed = i * 29 + 5
    const status: ShipmentStatus =
      site.status === 'active'    ? 'delivered' :
      site.status === 'degraded'  ? 'delivered' :
      site.status === 'deploying' ? STATUS_WEIGHTS[sr(seed, 0, 4)] :
      site.status === 'surveying' ? (sr(seed, 0, 1) === 0 ? 'pending' : 'in_transit') :
      'pending'
    const etaDays = status === 'delivered' ? 0 : sr(seed + 1, 2, 21)
    const { hub, mode } = pickHubAndMode(site, seed + 10)
    return {
      siteId:   site.id,
      siteName: site.name,
      country:  site.country,
      lat:      site.lat,
      lng:      site.lng,
      apModel:  AP_MODELS[sr(seed + 2, 0, AP_MODELS.length - 1)],
      qty:      site.apCount,
      status,
      eta:      status === 'delivered' ? 'Delivered' : new Date(Date.now() + etaDays * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      carrier:  CARRIERS[sr(seed + 3, 0, CARRIERS.length - 1)],
      hub,
      mode,
    }
  })
}

const MODE_META: Record<TransportMode, { label: string; color: string; icon: React.ElementType }> = {
  road: { label: 'Road', color: 'text-yellow-400', icon: Truck },
  air:  { label: 'Air',  color: 'text-blue-400',   icon: Plane },
  sea:  { label: 'Sea',  color: 'text-cyan-400',   icon: Ship  },
}

const STATUS_META: Record<ShipmentStatus, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  delivered:  { label: 'Delivered',  color: 'text-green-400',  bg: 'bg-green-950/30 border-green-800/30',   icon: CheckCircle   },
  in_transit: { label: 'In Transit', color: 'text-blue-400',   bg: 'bg-blue-950/30 border-blue-800/30',     icon: Truck         },
  pending:    { label: 'Pending',    color: 'text-gray-400',   bg: 'bg-gray-900/60 border-gray-800',        icon: Clock         },
  delayed:    { label: 'Delayed',    color: 'text-red-400',    bg: 'bg-red-950/30 border-red-800/30',       icon: AlertTriangle },
}

export function LogisticsView({ project }: Props) {
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'all'>('all')
  const [search, setSearch] = useState('')

  const shipments = useMemo(() => buildShipments(project.sites), [project])

  const counts = useMemo(() => {
    const c: Record<ShipmentStatus, number> = { delivered: 0, in_transit: 0, pending: 0, delayed: 0 }
    shipments.forEach(s => { c[s.status]++ })
    return c
  }, [shipments])

  const totalAPs = shipments.reduce((s, x) => s + x.qty, 0)
  const deliveredAPs = shipments.filter(s => s.status === 'delivered').reduce((s, x) => s + x.qty, 0)

  const filtered = useMemo(() => shipments.filter(s => {
    const q = search.toLowerCase()
    const matchSearch = !search || s.siteName.toLowerCase().includes(q) || s.country.toLowerCase().includes(q)
    const matchStatus = statusFilter === 'all' || s.status === statusFilter
    return matchSearch && matchStatus
  }), [shipments, search, statusFilter])

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Shipments', value: shipments.length, color: 'text-white' },
          { label: 'Delivered',       value: counts.delivered, color: 'text-green-400' },
          { label: 'In Transit',      value: counts.in_transit, color: 'text-blue-400' },
          { label: 'Pending',         value: counts.pending,   color: 'text-gray-400' },
          { label: 'Delayed',         value: counts.delayed,   color: counts.delayed > 0 ? 'text-red-400' : 'text-gray-600' },
          { label: 'APs Delivered',   value: `${deliveredAPs}/${totalAPs}`, color: 'text-cyan-400' },
        ].map(k => (
          <div key={k.label} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3">
            <div className={`text-xl font-bold ${k.color}`}>{k.value}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Delivery route map */}
      <LogisticsMap shipments={shipments} />

      {/* Inventory pipeline summary */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Boxes className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Equipment Pipeline</h3>
        </div>
        <div className="h-3 bg-gray-800 rounded-full overflow-hidden flex">
          {(['delivered', 'in_transit', 'pending', 'delayed'] as ShipmentStatus[]).map(s => {
            const pct = shipments.length ? (counts[s] / shipments.length) * 100 : 0
            const barColor: Record<ShipmentStatus, string> = {
              delivered: 'bg-green-600', in_transit: 'bg-blue-600', pending: 'bg-gray-600', delayed: 'bg-red-600',
            }
            return pct > 0 ? <div key={s} className={barColor[s]} style={{ width: `${pct}%` }} /> : null
          })}
        </div>
        <div className="flex gap-4 mt-3 flex-wrap">
          {(['delivered', 'in_transit', 'pending', 'delayed'] as ShipmentStatus[]).map(s => (
            <div key={s} className="flex items-center gap-1.5 text-[10px] text-gray-400">
              <span className={`w-2 h-2 rounded-full ${STATUS_META[s].color.replace('text-', 'bg-')}`} />
              {STATUS_META[s].label} ({counts[s]})
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search site or country..."
          className="flex-1 min-w-48 bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600 transition-colors"
        />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as ShipmentStatus | 'all')}
          className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-600">
          <option value="all">All statuses</option>
          {(['delivered', 'in_transit', 'pending', 'delayed'] as ShipmentStatus[]).map(s => (
            <option key={s} value={s}>{STATUS_META[s].label}</option>
          ))}
        </select>
      </div>

      {/* Shipment table */}
      <div className="overflow-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-800 text-[10px] text-gray-500 uppercase tracking-wider">
              {['Site', 'Country', 'Hub', 'Mode', 'AP Model', 'Qty', 'Carrier', 'ETA', 'Status'].map(h => (
                <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => {
              const meta = STATUS_META[s.status]
              const Icon = meta.icon
              const modeMeta = MODE_META[s.mode]
              const ModeIcon = modeMeta.icon
              return (
                <tr key={s.siteId} className="border-b border-gray-800/50 hover:bg-gray-900/50">
                  <td className="py-2 px-3 text-white font-medium truncate max-w-[200px]">{s.siteName}</td>
                  <td className="py-2 px-3 text-gray-400">{s.country}</td>
                  <td className="py-2 px-3 text-gray-400">{s.hub}</td>
                  <td className="py-2 px-3">
                    <span className={`inline-flex items-center gap-1 ${modeMeta.color}`}>
                      <ModeIcon className="w-3 h-3" /> {modeMeta.label}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-mono text-gray-300">{s.apModel}</td>
                  <td className="py-2 px-3 text-gray-300">{s.qty}</td>
                  <td className="py-2 px-3 text-gray-400">{s.carrier}</td>
                  <td className="py-2 px-3 text-gray-400">{s.eta}</td>
                  <td className="py-2 px-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${meta.bg} ${meta.color}`}>
                      <Icon className="w-3 h-3" /> {meta.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
