'use client'
import { useEffect, useRef, useState, useMemo } from 'react'
import { SiteAP, rssiQuality, QUALITY_COLORS } from '@/lib/wifiTypes'
import { WifiSite } from '@/lib/types'
import { Wifi, ZoomIn, ZoomOut, RefreshCw, Maximize2, Info } from 'lucide-react'

interface Props {
  sites: WifiSite[]
  aps: SiteAP[]
}

// Site canvas dimensions by type (metres represented)
const SITE_DIMS: Record<string, { w: number; h: number; label: string; floors: number }> = {
  office:      { w: 240, h: 180, label: 'Office Building',        floors: 3 },
  warehouse:   { w: 300, h: 200, label: 'Warehouse',              floors: 1 },
  retail:      { w: 180, h: 140, label: 'Retail Store',           floors: 2 },
  campus:      { w: 320, h: 240, label: 'Campus',                 floors: 1 },
  outdoor:     { w: 280, h: 100, label: 'Outdoor Venue',          floors: 1 },
  industrial:  { w: 300, h: 200, label: 'Industrial Site',        floors: 1 },
  default:     { w: 220, h: 160, label: 'Site',                   floors: 1 },
}

// Seeded random (matches wifiTypes.ts pattern)
function sr(seed: number, min: number, max: number): number {
  const x = Math.sin(seed + 7.3) * 10000
  const r = x - Math.floor(x)
  return min + r * (max - min)
}

// Compute AP canvas positions from seed
function apPosition(apIdx: number, siteSeed: number, dims: { w: number; h: number }) {
  const margin = 0.15
  const x = sr(siteSeed + apIdx * 17 + 1, dims.w * margin, dims.w * (1 - margin))
  const y = sr(siteSeed + apIdx * 17 + 2, dims.h * margin, dims.h * (1 - margin))
  return { x, y }
}

// Path-loss model: RSSI at distance d (free-space + wall factor)
function rssiAtDist(apRssi: number, d: number, isOutdoor: boolean): number {
  const refDist = 1
  const n = isOutdoor ? 2.2 : 3.0  // path-loss exponent
  if (d < refDist) return apRssi
  return apRssi - 10 * n * Math.log10(d / refDist)
}

// Color for RSSI value (returns rgba)
function rssiColor(rssi: number, alpha: number): string {
  if (rssi >= -50) return `rgba(34,197,94,${alpha})`   // green-500
  if (rssi >= -67) return `rgba(59,130,246,${alpha})`  // blue-500
  if (rssi >= -75) return `rgba(234,179,8,${alpha})`   // yellow-500
  if (rssi >= -85) return `rgba(249,115,22,${alpha})`  // orange-500
  return `rgba(239,68,68,${alpha})`                    // red-500
}

const SCALE = 2.8  // pixels per metre

export function WifiSiteMap({ sites, aps }: Props) {
  const [selectedSiteId, setSelectedSiteId] = useState<string>(sites.filter(s => s.status !== 'planning')[0]?.id ?? '')
  const [zoom, setZoom] = useState(1)
  const [showGrid, setShowGrid] = useState(true)
  const [showLabels, setShowLabels] = useState(true)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const activeSites = useMemo(() => sites.filter(s => s.status !== 'planning'), [sites])
  const selectedSite = activeSites.find(s => s.id === selectedSiteId) ?? activeSites[0]
  const siteAPs = aps.filter(a => a.siteId === selectedSiteId)
  const dims = SITE_DIMS[selectedSite?.siteType ?? 'default'] ?? SITE_DIMS.default

  const CW = Math.round(dims.w * SCALE)
  const CH = Math.round(dims.h * SCALE)

  // Derive AP positions
  const apPositions = useMemo(() => {
    const siteSeed = activeSites.findIndex(s => s.id === selectedSiteId) * 37
    return siteAPs.map((ap, i) => {
      const pos = apPosition(i, siteSeed, { w: CW, h: CH })
      return { ap, x: pos.x, y: pos.y }
    })
  }, [siteAPs, selectedSiteId, CW, CH, activeSites])

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height

    ctx.clearRect(0, 0, W, H)

    // ── Background ────────────────────────────────────────────────────────────
    ctx.fillStyle = '#0b1220'
    ctx.fillRect(0, 0, W, H)

    // ── Site outline ──────────────────────────────────────────────────────────
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 2
    ctx.strokeRect(4, 4, W - 8, H - 8)

    // ── Grid ──────────────────────────────────────────────────────────────────
    if (showGrid) {
      ctx.strokeStyle = '#1f2937'
      ctx.lineWidth = 0.5
      const gridStep = 20 * SCALE / dims.w * (dims.w / 10)
      for (let x = gridStep; x < W; x += gridStep) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke()
      }
      for (let y = gridStep; y < H; y += gridStep) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
      }
    }

    // ── Heatmap ───────────────────────────────────────────────────────────────
    const resolution = 8
    const isOutdoor = selectedSite?.siteType === 'outdoor' || selectedSite?.siteType === 'campus'
    for (let px = 0; px < W; px += resolution) {
      for (let py = 0; py < H; py += resolution) {
        // Combine signal from all APs (log-domain sum)
        let bestRssi = -120
        for (const { ap, x: ax, y: ay } of apPositions) {
          if (ap.status === 'offline') continue
          const dist = Math.sqrt((px - ax) ** 2 + (py - ay) ** 2) / SCALE
          const rssi = rssiAtDist(ap.rssi, Math.max(0.5, dist), isOutdoor)
          if (rssi > bestRssi) bestRssi = rssi
        }
        if (apPositions.length === 0 || bestRssi < -100) {
          ctx.fillStyle = 'rgba(15,23,42,0.8)'
        } else {
          ctx.fillStyle = rssiColor(bestRssi, 0.55)
        }
        ctx.fillRect(px, py, resolution, resolution)
      }
    }

    // ── Network zone footer ───────────────────────────────────────────────────
    const apCountLabel = selectedSite?.apCount ?? 0
    ctx.fillStyle = 'rgba(75,85,99,0.10)'
    ctx.fillRect(16, H - 28, W - 32, 20)
    ctx.fillStyle = '#6b7280'
    ctx.font = `10px monospace`
    ctx.textAlign = 'center'
    ctx.fillText(`${apCountLabel} APs planned · ${siteAPs.length} deployed`, W / 2, H - 14)

    // ── AP icons ──────────────────────────────────────────────────────────────
    for (const { ap, x, y } of apPositions) {
      const q = rssiQuality(ap.rssi)
      const qColors: Record<string, string> = {
        excellent: '#22c55e', good: '#3b82f6', fair: '#eab308', poor: '#ef4444',
      }
      const color = ap.status === 'offline' ? '#6b7280' : ap.status === 'rebooting' ? '#f97316' : qColors[q]

      // Coverage radius ring
      if (ap.status !== 'offline') {
        const covRadius = isOutdoor ? 60 * SCALE : 20 * SCALE
        const grad = ctx.createRadialGradient(x, y, 0, x, y, covRadius / SCALE * SCALE)
        grad.addColorStop(0,   rssiColor(ap.rssi, 0.08))
        grad.addColorStop(0.6, rssiColor(ap.rssi, 0.04))
        grad.addColorStop(1,   rssiColor(ap.rssi, 0))
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(x, y, covRadius / SCALE * SCALE, 0, Math.PI * 2)
        ctx.fill()
      }

      // AP body
      ctx.fillStyle = ap.status === 'offline' ? '#374151' : '#111827'
      ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = color
      ctx.lineWidth = 2.5
      ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke()

      // WiFi icon (3 arcs)
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      for (let r = 4; r <= 9; r += 2.5) {
        ctx.beginPath()
        ctx.arc(x, y + 2, r, Math.PI * 1.25, Math.PI * 1.75)
        ctx.stroke()
      }
      ctx.fillStyle = color
      ctx.beginPath(); ctx.arc(x, y + 2, 1.5, 0, Math.PI * 2); ctx.fill()

      // Pulse ring if rebooting
      if (ap.status === 'rebooting') {
        ctx.strokeStyle = 'rgba(249,115,22,0.4)'
        ctx.lineWidth = 1
        ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke()
      }

      // Label
      if (showLabels) {
        ctx.fillStyle = '#f9fafb'
        ctx.font = 'bold 9px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(ap.model, x, y + 28)
        ctx.fillStyle = color
        ctx.font = '8px monospace'
        ctx.fillText(`${ap.rssi} dBm`, x, y + 38)
      }
    }

    // ── Legend ────────────────────────────────────────────────────────────────
    const legendItems = [
      { label: 'Excellent (≥ −50)', color: '#22c55e' },
      { label: 'Good (≥ −67)',      color: '#3b82f6' },
      { label: 'Fair (≥ −75)',      color: '#eab308' },
      { label: 'Poor (< −75)',      color: '#ef4444' },
    ]
    const lx = W - 130, ly = 12
    ctx.fillStyle = 'rgba(0,0,0,0.6)'
    ctx.beginPath()
    ctx.roundRect(lx - 6, ly - 4, 128, legendItems.length * 16 + 12, 6)
    ctx.fill()
    legendItems.forEach(({ label, color }, i) => {
      ctx.fillStyle = color
      ctx.fillRect(lx, ly + i * 16 + 4, 8, 8)
      ctx.fillStyle = '#d1d5db'
      ctx.font = '8px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(label, lx + 12, ly + i * 16 + 12)
    })

    // ── Site name header ──────────────────────────────────────────────────────
    ctx.fillStyle = 'rgba(0,0,0,0.6)'
    ctx.fillRect(4, 4, W - 8, 22)
    ctx.fillStyle = '#f9fafb'
    ctx.font = 'bold 11px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(`${selectedSite?.name ?? ''} · ${dims.label}`, 12, 19)
    ctx.fillStyle = '#6b7280'
    ctx.font = '9px monospace'
    ctx.textAlign = 'right'
    ctx.fillText(`${dims.w}m × ${dims.h}m  ·  ${siteAPs.length} AP${siteAPs.length !== 1 ? 's' : ''}`, W - 12, 19)

  }, [apPositions, selectedSiteId, showGrid, showLabels, CW, CH, dims, siteAPs, selectedSite])

  if (activeSites.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-600">
        <div className="text-center">
          <Wifi className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No active sites to display</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <select
          value={selectedSiteId}
          onChange={e => { setSelectedSiteId(e.target.value); setZoom(1) }}
          className="flex-1 min-w-48 bg-gray-900 border border-gray-700 text-white text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-600"
        >
          {activeSites.map(s => (
            <option key={s.id} value={s.id}>
              {s.name} — {s.city}, {s.country}
              {aps.filter(a => a.siteId === s.id).length > 0
                ? ` (${aps.filter(a => a.siteId === s.id).length} AP${aps.filter(a => a.siteId === s.id).length > 1 ? 's' : ''})`
                : ' (no APs)'}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1">
          <button onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
            className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700">
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs text-gray-400 w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(2.5, z + 0.25))}
            className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700">
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <button onClick={() => setShowGrid(g => !g)}
          className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${showGrid ? 'bg-gray-700 border-gray-600 text-white' : 'bg-transparent border-gray-700 text-gray-500'}`}>
          Grid
        </button>
        <button onClick={() => setShowLabels(l => !l)}
          className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${showLabels ? 'bg-gray-700 border-gray-600 text-white' : 'bg-transparent border-gray-700 text-gray-500'}`}>
          Labels
        </button>
        <button onClick={() => setZoom(1)}
          className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Canvas container */}
      <div ref={containerRef}
        className="overflow-auto rounded-xl border border-gray-800 bg-gray-950"
        style={{ maxHeight: '520px' }}>
        <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left',
          width: CW, height: CH, transition: 'transform 0.2s' }}>
          <canvas ref={canvasRef} width={CW} height={CH}
            className="block rounded-xl" />
        </div>
      </div>

      {/* AP signal table for selected site */}
      {siteAPs.length > 0 && (
        <div className="card-glow rounded-xl border border-gray-800 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-gray-800 text-xs font-semibold text-gray-300">
            Signal Detail — {selectedSite?.name}
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-[10px] text-gray-500 uppercase tracking-wider">
                {['Model', 'Vendor', 'Gen', 'Status', 'RSSI', 'SNR', 'Ch 2G', 'Ch 5G', 'Clients', 'Retry'].map(h => (
                  <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {siteAPs.map((ap, i) => {
                const pos = apPositions[i]
                const rq = rssiQuality(ap.rssi)
                return (
                  <tr key={ap.id} className="border-b border-gray-800/50 hover:bg-gray-900/50">
                    <td className="py-2 px-3 font-mono text-white font-medium">{ap.model}</td>
                    <td className="py-2 px-3 text-gray-400">{ap.vendor.replace('_', ' ')}</td>
                    <td className="py-2 px-3 text-gray-400">{ap.wifiGen.replace('wifi', 'WiFi ')}</td>
                    <td className="py-2 px-3">
                      <span className={`text-xs font-medium ${
                        ap.status === 'online' ? 'text-green-400' :
                        ap.status === 'degraded' ? 'text-yellow-400' :
                        ap.status === 'offline' ? 'text-red-400' : 'text-orange-400'
                      }`}>{ap.status}</span>
                    </td>
                    <td className={`py-2 px-3 font-mono font-bold ${QUALITY_COLORS[rq]}`}>{ap.rssi} dBm</td>
                    <td className={`py-2 px-3 font-mono ${ap.snr >= 20 ? 'text-green-400' : ap.snr >= 15 ? 'text-yellow-400' : 'text-red-400'}`}>{ap.snr} dB</td>
                    <td className="py-2 px-3 text-gray-400">ch {ap.channel2g}</td>
                    <td className="py-2 px-3 text-gray-400">ch {ap.channel5g}</td>
                    <td className="py-2 px-3 text-gray-300">{ap.clientCount}</td>
                    <td className={`py-2 px-3 font-mono ${ap.retryRate > 15 ? 'text-red-400' : ap.retryRate > 8 ? 'text-yellow-400' : 'text-green-400'}`}>
                      {ap.retryRate.toFixed(1)}%
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {siteAPs.length === 0 && (
        <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-900/40 border border-gray-800 rounded-xl px-4 py-3">
          <Info className="w-4 h-4 flex-shrink-0" />
          No APs are assigned to this site yet. Sites in planning or surveying status receive APs only after deployment begins.
        </div>
      )}
    </div>
  )
}
