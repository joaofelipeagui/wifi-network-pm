'use client'
import { useMemo, useState } from 'react'
import { Truck, Plane, Ship, Warehouse } from 'lucide-react'

export type TransportMode = 'road' | 'air' | 'sea'

export interface RouteShipment {
  siteId:   string
  siteName: string
  country:  string
  lat:      number
  lng:      number
  hub:      string
  mode:     TransportMode
  status:   'delivered' | 'in_transit' | 'pending' | 'delayed'
}

interface Hub { name: string; lat: number; lng: number }

export const LOGISTICS_HUBS: Hub[] = [
  { name: 'São Paulo Hub',    lat: -23.5505, lng: -46.6333 },
  { name: 'Bogotá Hub',       lat: 4.7110,   lng: -74.0721 },
  { name: 'Panama City Hub',  lat: 8.9824,   lng: -79.5199 },
  { name: 'Miami Air Hub',    lat: 25.7617,  lng: -80.1918 },
]

const ISLAND_COUNTRIES = new Set(['Cuba', 'Jamaica', 'Puerto Rico', 'Dominican Republic'])

function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const dLat = (b.lat - a.lat) * Math.PI / 180
  const dLng = (b.lng - a.lng) * Math.PI / 180
  const la1 = a.lat * Math.PI / 180
  const la2 = b.lat * Math.PI / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

function sr(seed: number, min: number, max: number): number {
  const x = Math.sin(seed + 7.3) * 10000
  const r = x - Math.floor(x)
  return Math.floor(min + r * (max - min + 1))
}

export function pickHubAndMode(
  site: { country: string; lat: number; lng: number },
  seed: number
): { hub: string; mode: TransportMode } {
  let nearest = LOGISTICS_HUBS[0]
  let best = Infinity
  for (const h of LOGISTICS_HUBS) {
    const d = haversine(h, site)
    if (d < best) { best = d; nearest = h }
  }
  if (ISLAND_COUNTRIES.has(site.country)) {
    return { hub: nearest.name, mode: sr(seed, 0, 1) === 0 ? 'sea' : 'air' }
  }
  if (best < 700)  return { hub: nearest.name, mode: 'road' }
  if (best < 2200) return { hub: nearest.name, mode: sr(seed, 0, 3) < 3 ? 'road' : 'air' }
  return { hub: nearest.name, mode: 'air' }
}

const MODE_META: Record<TransportMode, { label: string; color: string; icon: React.ElementType; dash: string }> = {
  road: { label: 'Road Freight', color: '#eab308', icon: Truck, dash: 'none' },
  air:  { label: 'Air Freight',  color: '#3b82f6', icon: Plane, dash: '4 3' },
  sea:  { label: 'Sea Freight',  color: '#06b6d4', icon: Ship,  dash: '1 4' },
}

const STATUS_DOT: Record<RouteShipment['status'], string> = {
  delivered:  '#22c55e',
  in_transit: '#3b82f6',
  pending:    '#6b7280',
  delayed:    '#ef4444',
}

// Bounding box covering Latin America + Caribbean
const LAT_MIN = -56, LAT_MAX = 33
const LNG_MIN = -120, LNG_MAX = -28
const VB_W = 760, VB_H = 680

function project(lat: number, lng: number) {
  const x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * VB_W
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * VB_H
  return { x, y }
}

interface Props { shipments: RouteShipment[] }

export function LogisticsMap({ shipments }: Props) {
  const [modeFilter, setModeFilter] = useState<Record<TransportMode, boolean>>({ road: true, air: true, sea: true })

  const visible = useMemo(() => shipments.filter(s => modeFilter[s.mode]), [shipments, modeFilter])

  const hubPoints = useMemo(() => LOGISTICS_HUBS.map(h => ({ ...h, ...project(h.lat, h.lng) })), [])

  const modeCounts = useMemo(() => {
    const c: Record<TransportMode, number> = { road: 0, air: 0, sea: 0 }
    shipments.forEach(s => { c[s.mode]++ })
    return c
  }, [shipments])

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Delivery Routes</h3>
        <div className="flex gap-2 flex-wrap">
          {(Object.keys(MODE_META) as TransportMode[]).map(m => {
            const meta = MODE_META[m]
            const Icon = meta.icon
            return (
              <button
                key={m}
                onClick={() => setModeFilter(f => ({ ...f, [m]: !f[m] }))}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-medium transition-colors ${
                  modeFilter[m] ? 'border-gray-600 text-white bg-gray-800' : 'border-gray-800 text-gray-600'
                }`}
                style={modeFilter[m] ? { borderColor: meta.color, color: meta.color } : undefined}
              >
                <Icon className="w-3 h-3" /> {meta.label} ({modeCounts[m]})
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-lg overflow-hidden border border-gray-800 bg-gray-950">
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full h-auto" style={{ maxHeight: 560 }}>
          {/* faint grid */}
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={`v${i}`} x1={(i + 1) * (VB_W / 9)} y1={0} x2={(i + 1) * (VB_W / 9)} y2={VB_H} stroke="#1f2937" strokeWidth={1} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h${i}`} x1={0} y1={(i + 1) * (VB_H / 8)} x2={VB_W} y2={(i + 1) * (VB_H / 8)} stroke="#1f2937" strokeWidth={1} />
          ))}

          {/* routes */}
          {visible.map(s => {
            const hub = LOGISTICS_HUBS.find(h => h.name === s.hub)!
            const p1 = project(hub.lat, hub.lng)
            const p2 = project(s.lat, s.lng)
            const meta = MODE_META[s.mode]
            const mx = (p1.x + p2.x) / 2 + (p1.y - p2.y) * 0.08
            const my = (p1.y + p2.y) / 2 + (p2.x - p1.x) * 0.08
            return (
              <path
                key={s.siteId}
                d={`M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`}
                fill="none"
                stroke={meta.color}
                strokeWidth={s.mode === 'road' ? 1 : 1.2}
                strokeDasharray={meta.dash}
                opacity={0.45}
              />
            )
          })}

          {/* site markers */}
          {visible.map(s => {
            const p = project(s.lat, s.lng)
            return <circle key={`pt_${s.siteId}`} cx={p.x} cy={p.y} r={2.2} fill={STATUS_DOT[s.status]} opacity={0.9} />
          })}

          {/* hub markers */}
          {hubPoints.map(h => (
            <g key={h.name}>
              <circle cx={h.x} cy={h.y} r={7} fill="#0e7490" opacity={0.25} />
              <circle cx={h.x} cy={h.y} r={4} fill="#22d3ee" stroke="#083344" strokeWidth={1.5} />
              <text x={h.x} y={h.y - 10} textAnchor="middle" fontSize={9} fill="#67e8f9" fontFamily="monospace">{h.name}</text>
            </g>
          ))}
        </svg>
      </div>

      <div className="flex items-center gap-4 flex-wrap text-[10px] text-gray-500">
        <div className="flex items-center gap-1.5"><Warehouse className="w-3 h-3 text-cyan-400" /> Distribution hub</div>
        {(['delivered', 'in_transit', 'pending', 'delayed'] as const).map(s => (
          <div key={s} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: STATUS_DOT[s] }} />
            {s.replace('_', ' ')}
          </div>
        ))}
      </div>
    </div>
  )
}
