'use client'
import { useMemo, useState } from 'react'
import { WifiProject } from '@/lib/types'
import { Truck, CheckCircle, Clock, AlertTriangle, Boxes, Plane, Ship } from 'lucide-react'
import { LogisticsMap, buildShipments, Shipment, TransportMode } from './LogisticsMap'

interface Props { project: WifiProject }

type DisplayStatus = 'delivered' | 'in_transit' | 'preparing' | 'customs'

const MODE_META: Record<TransportMode, { label: string; color: string; icon: React.ElementType }> = {
  road: { label: 'Road', color: 'text-yellow-400', icon: Truck },
  air:  { label: 'Air',  color: 'text-blue-400',   icon: Plane },
  sea:  { label: 'Sea',  color: 'text-cyan-400',   icon: Ship  },
}

const STATUS_META: Record<DisplayStatus, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  delivered:  { label: 'Delivered',  color: 'text-green-400',  bg: 'bg-green-950/30 border-green-800/30',   icon: CheckCircle   },
  in_transit: { label: 'In Transit', color: 'text-blue-400',   bg: 'bg-blue-950/30 border-blue-800/30',     icon: Truck         },
  preparing:  { label: 'Preparing',  color: 'text-gray-400',   bg: 'bg-gray-900/60 border-gray-800',        icon: Clock         },
  customs:    { label: 'On Hold',    color: 'text-orange-400', bg: 'bg-orange-950/30 border-orange-800/30', icon: AlertTriangle },
}

export function LogisticsView({ project }: Props) {
  const [statusFilter, setStatusFilter] = useState<DisplayStatus | 'all'>('all')
  const [search, setSearch] = useState('')

  const shipments = useMemo(() => buildShipments(project), [project])

  const counts = useMemo(() => {
    const c: Record<DisplayStatus, number> = { delivered: 0, in_transit: 0, preparing: 0, customs: 0 }
    shipments.forEach(s => { c[s.status as DisplayStatus]++ })
    return c
  }, [shipments])

  const totalAPs = shipments.reduce((s, x) => s + x.qty, 0)
  const deliveredAPs = shipments.filter(s => s.status === 'delivered').reduce((s, x) => s + x.qty, 0)

  const filtered = useMemo(() => shipments.filter(s => {
    const q = search.toLowerCase()
    const matchSearch = !search || s.siteName.toLowerCase().includes(q) || s.siteCountry.toLowerCase().includes(q)
    const matchStatus = statusFilter === 'all' || s.status === statusFilter
    return matchSearch && matchStatus
  }), [shipments, search, statusFilter])

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Shipments', value: shipments.length,    color: 'text-white' },
          { label: 'Delivered',       value: counts.delivered,    color: 'text-green-400' },
          { label: 'In Transit',      value: counts.in_transit,   color: 'text-blue-400' },
          { label: 'Preparing',       value: counts.preparing,    color: 'text-gray-400' },
          { label: 'On Hold',         value: counts.customs,      color: counts.customs > 0 ? 'text-orange-400' : 'text-gray-600' },
          { label: 'APs Delivered',   value: `${deliveredAPs}/${totalAPs}`, color: 'text-cyan-400' },
        ].map(k => (
          <div key={k.label} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3">
            <div className={`text-xl font-bold ${k.color}`}>{k.value}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Delivery route map */}
      <LogisticsMap project={project} />

      {/* Inventory pipeline summary */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Boxes className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Equipment Pipeline</h3>
        </div>
        <div className="h-3 bg-gray-800 rounded-full overflow-hidden flex">
          {(['delivered', 'in_transit', 'preparing', 'customs'] as DisplayStatus[]).map(s => {
            const pct = shipments.length ? (counts[s] / shipments.length) * 100 : 0
            const barColor: Record<DisplayStatus, string> = {
              delivered: 'bg-green-600', in_transit: 'bg-blue-600', preparing: 'bg-gray-600', customs: 'bg-orange-600',
            }
            return pct > 0 ? <div key={s} className={barColor[s]} style={{ width: `${pct}%` }} /> : null
          })}
        </div>
        <div className="flex gap-4 mt-3 flex-wrap">
          {(['delivered', 'in_transit', 'preparing', 'customs'] as DisplayStatus[]).map(s => (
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
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as DisplayStatus | 'all')}
          className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-600">
          <option value="all">All statuses</option>
          {(['delivered', 'in_transit', 'preparing', 'customs'] as DisplayStatus[]).map(s => (
            <option key={s} value={s}>{STATUS_META[s].label}</option>
          ))}
        </select>
      </div>

      {/* Shipment table */}
      <div className="overflow-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-800 text-[10px] text-gray-500 uppercase tracking-wider">
              {['Site', 'Country', 'Origin Hub', 'Mode', 'AP Model', 'Qty', 'Carrier', 'ETA', 'Status'].map(h => (
                <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => {
              const meta = STATUS_META[s.status as DisplayStatus]
              const Icon = meta.icon
              const modeMeta = MODE_META[s.mode]
              const ModeIcon = modeMeta.icon
              return (
                <tr key={s.siteId} className="border-b border-gray-800/50 hover:bg-gray-900/50">
                  <td className="py-2 px-3 text-white font-medium truncate max-w-[200px]">{s.siteName}</td>
                  <td className="py-2 px-3 text-gray-400">{s.siteCountry}</td>
                  <td className="py-2 px-3 text-gray-400">{s.originCity}</td>
                  <td className="py-2 px-3">
                    <span className={`inline-flex items-center gap-1 ${modeMeta.color}`}>
                      <ModeIcon className="w-3 h-3" /> {modeMeta.label}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-mono text-gray-300">{s.apModel}</td>
                  <td className="py-2 px-3 text-gray-300">{s.qty}</td>
                  <td className="py-2 px-3 text-gray-400">{s.carrier}</td>
                  <td className="py-2 px-3 text-gray-400">{s.status === 'delivered' ? 'Delivered' : `${s.etaHours}h`}</td>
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
