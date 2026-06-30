import { WifiSite, SiteType } from './types'

// ── Enums ─────────────────────────────────────────────────────────────────────
export type WifiGen      = 'wifi5' | 'wifi6' | 'wifi6e' | 'wifi7'
export type WifiVendor   = 'cisco_catalyst' | 'cisco_meraki' | 'aruba' | 'ubiquiti' | 'ruckus'
export type AccessType   = 'corporate' | 'guest' | 'ocpp' | 'iot' | 'emergency_lte'
export type APStatus     = 'online' | 'degraded' | 'offline' | 'rebooting'
export type WifiSecurity = 'wpa3_enterprise' | 'wpa3_personal' | 'wpa2_enterprise' | 'open_captive' | 'psk'
export type EventSeverity = 'info' | 'warning' | 'critical'
export type SignalQuality = 'excellent' | 'good' | 'fair' | 'poor'

export type WifiEventType =
  | 'client_association' | 'client_disassociation' | 'auth_failure'
  | 'fast_roaming' | 'slow_roaming' | 'band_steering'
  | 'dfs_radar' | 'channel_change' | 'interference'
  | 'ap_restart' | 'ap_online' | 'ap_offline' | 'poe_failure' | 'high_temp'
  | 'rogue_ap' | 'evil_twin' | 'brute_force_auth'
  | 'ocpp_connected' | 'ocpp_disconnected' | 'lte_failover'
  | 'refresh_triggered' | 'low_rssi_client' | 'high_retry_rate'
  | 'wpa3_downgrade' | 'dfs_channel_switch'

// ── AP Hardware Catalog ───────────────────────────────────────────────────────
export interface APModel {
  vendor:           WifiVendor
  model:            string
  wifiGen:          WifiGen
  bands:            ('2.4ghz' | '5ghz' | '6ghz')[]
  maxThroughputGbps: number
  spatialStreams:   number
  indoor:           boolean
  outdoor:          boolean
  poe:              '802.3at' | '802.3bt'
  uplink:           '1GbE' | '2.5GbE' | '10GbE'
  mlo:              boolean
  notes:            string
}

export const AP_CATALOG: APModel[] = [
  // ── Cisco Catalyst — WiFi 7 ────────────────────────────────────────────────
  { vendor: 'cisco_catalyst', model: 'CW9172I',  wifiGen: 'wifi7',  bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 9.0,  spatialStreams: 8,  indoor: true,  outdoor: false, poe: '802.3bt', uplink: '2.5GbE', mlo: true,  notes: '8-radio system; dedicated IoT radios; WIDS/WIPS' },
  { vendor: 'cisco_catalyst', model: 'CW9171I',  wifiGen: 'wifi7',  bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 6.5,  spatialStreams: 4,  indoor: true,  outdoor: false, poe: '802.3bt', uplink: '2.5GbE', mlo: true,  notes: 'Entry WiFi 7; compact; dual-radio tri-band' },
  // ── Cisco Catalyst — WiFi 6E ───────────────────────────────────────────────
  { vendor: 'cisco_catalyst', model: 'C9140AXE', wifiGen: 'wifi6e', bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 7.8,  spatialStreams: 4,  indoor: true,  outdoor: false, poe: '802.3bt', uplink: '1GbE',   mlo: false, notes: 'Tri-band 6E; high-performance indoor' },
  { vendor: 'cisco_catalyst', model: 'C9163E',   wifiGen: 'wifi6e', bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 9.0,  spatialStreams: 4,  indoor: false, outdoor: true,  poe: '802.3bt', uplink: '2.5GbE', mlo: false, notes: 'IP-67 rated outdoor; latest outdoor WiFi 6E' },
  // ── Cisco Catalyst — WiFi 6 ────────────────────────────────────────────────
  { vendor: 'cisco_catalyst', model: 'C9124AX',  wifiGen: 'wifi6',  bands: ['2.4ghz','5ghz'],        maxThroughputGbps: 5.2,  spatialStreams: 4,  indoor: false, outdoor: true,  poe: '802.3bt', uplink: '1GbE',   mlo: false, notes: 'Ruggedized outdoor; enterprise-grade security' },
  { vendor: 'cisco_catalyst', model: 'C9120AX',  wifiGen: 'wifi6',  bands: ['2.4ghz','5ghz'],        maxThroughputGbps: 5.2,  spatialStreams: 4,  indoor: true,  outdoor: false, poe: '802.3at', uplink: '1GbE',   mlo: false, notes: 'Flexible Radio Assignment; internal antennas' },
  // ── Cisco Meraki ───────────────────────────────────────────────────────────
  { vendor: 'cisco_meraki',   model: 'MR57',     wifiGen: 'wifi6e', bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 8.35, spatialStreams: 4,  indoor: true,  outdoor: false, poe: '802.3bt', uplink: '2.5GbE', mlo: false, notes: 'Cloud-managed; dual 2.5Gb Ethernet; WIDS + BT/IoT radio' },
  { vendor: 'cisco_meraki',   model: 'MR68',     wifiGen: 'wifi6e', bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 7.2,  spatialStreams: 4,  indoor: false, outdoor: true,  poe: '802.3bt', uplink: '1GbE',   mlo: false, notes: 'Cloud-managed outdoor WiFi 6E; IP-67' },
  // ── Aruba ──────────────────────────────────────────────────────────────────
  { vendor: 'aruba',          model: 'AP-650',   wifiGen: 'wifi6e', bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 7.8,  spatialStreams: 4,  indoor: true,  outdoor: false, poe: '802.3bt', uplink: '2.5GbE', mlo: false, notes: '1200 MHz in 6 GHz; flagship WiFi 6E' },
  { vendor: 'aruba',          model: 'AP-700',   wifiGen: 'wifi7',  bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 5.8,  spatialStreams: 4,  indoor: true,  outdoor: false, poe: '802.3bt', uplink: '2.5GbE', mlo: true,  notes: 'WiFi 7 indoor/industrial; ArubaOS 10 required' },
  // ── Ubiquiti ───────────────────────────────────────────────────────────────
  { vendor: 'ubiquiti',       model: 'U6-Enterprise', wifiGen: 'wifi6e', bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 6.5, spatialStreams: 10, indoor: true, outdoor: false, poe: '802.3bt', uplink: '2.5GbE', mlo: false, notes: '10 spatial streams; highest stream count; high-density' },
  { vendor: 'ubiquiti',       model: 'U7-Pro',   wifiGen: 'wifi7',  bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 9.3,  spatialStreams: 6,  indoor: true,  outdoor: false, poe: '802.3bt', uplink: '2.5GbE', mlo: true,  notes: '300+ client support; 2026 flagship' },
  { vendor: 'ubiquiti',       model: 'U7-Pro-XGS', wifiGen: 'wifi7', bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 9.3, spatialStreams: 6,  indoor: true,  outdoor: false, poe: '802.3bt', uplink: '10GbE',  mlo: true,  notes: '10GbE uplink; Zero-Wait DFS; spectral analysis; 2025' },
  // ── Ruckus ─────────────────────────────────────────────────────────────────
  { vendor: 'ruckus',         model: 'T750',     wifiGen: 'wifi6',  bands: ['2.4ghz','5ghz'],        maxThroughputGbps: 3.5,  spatialStreams: 4,  indoor: false, outdoor: true,  poe: '802.3bt', uplink: '2.5GbE', mlo: false, notes: 'IP-67; 1024 clients; 120° sector antenna' },
  { vendor: 'ruckus',         model: 'T670',     wifiGen: 'wifi7',  bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 9.34, spatialStreams: 6,  indoor: false, outdoor: true,  poe: '802.3bt', uplink: '2.5GbE', mlo: true,  notes: 'AI-driven outdoor WiFi 7; MLO; Preamble Puncturing' },
  { vendor: 'ruckus',         model: 'T670sn',   wifiGen: 'wifi7',  bands: ['2.4ghz','5ghz','6ghz'], maxThroughputGbps: 9.34, spatialStreams: 6,  indoor: false, outdoor: true,  poe: '802.3bt', uplink: '2.5GbE', mlo: true,  notes: 'Software-defined coverage; AI-enhanced; 2025 release' },
]

// ── Interfaces ────────────────────────────────────────────────────────────────
export interface WifiNetwork {
  accessType:   AccessType
  ssid:         string
  security:     WifiSecurity
  vlan:         number
  enabled:      boolean
  clientCount:  number
  bandwidthMbps: number
  captivePortal?: boolean
}

export interface SiteAP {
  id:           string
  siteId:       string
  siteName:     string
  siteCountry:  string
  deployment:   'indoor' | 'outdoor'
  vendor:       WifiVendor
  model:        string
  wifiGen:      WifiGen
  ipAddress:    string
  macAddress:   string
  firmwareVersion: string
  status:       APStatus
  uptimeHours:  number
  lastSeen:     string
  // Signal
  rssi:           number
  snr:            number
  channelUtil2g:  number
  channelUtil5g:  number
  channelUtil6g:  number | null
  channel2g:      number
  channel5g:      number
  channel6g:      number | null
  clientCount:    number
  retryRate:      number
  latencyMs:      number
  // OCPP
  ocppStatus:     'connected' | 'disconnected' | 'degraded'
  ocppLatencyMs:  number
  // LTE
  lteBackup:      boolean
  lteActive:      boolean
  lteSIMCarrier:  string
  lteSignalDbm:   number
  // Temp
  tempC:          number
  // Refresh
  lastRefresh:    string
  nextRefresh:    string
  refreshIntervalHours: number
  // Networks
  networks:       WifiNetwork[]
}

export interface WifiEvent {
  id:        string
  siteId:    string
  siteName:  string
  apId:      string
  apModel:   string
  type:      WifiEventType
  severity:  EventSeverity
  message:   string
  detail:    string
  timestamp: string
}

// ── Helpers ───────────────────────────────────────────────────────────────────
export const WIFI_GEN_LABELS: Record<WifiGen, string> = {
  wifi5:  'WiFi 5 (802.11ac)',
  wifi6:  'WiFi 6 (802.11ax)',
  wifi6e: 'WiFi 6E (802.11ax 6GHz)',
  wifi7:  'WiFi 7 (802.11be)',
}

export const WIFI_GEN_COLORS: Record<WifiGen, string> = {
  wifi5:  'text-gray-400 border-gray-600',
  wifi6:  'text-blue-400 border-blue-700',
  wifi6e: 'text-purple-400 border-purple-700',
  wifi7:  'text-cyan-400 border-cyan-700',
}

export const VENDOR_LABELS: Record<WifiVendor, string> = {
  cisco_catalyst: 'Cisco Catalyst',
  cisco_meraki:   'Cisco Meraki',
  aruba:          'Aruba (HPE)',
  ubiquiti:       'Ubiquiti',
  ruckus:         'Ruckus',
}

export const ACCESS_TYPE_LABELS: Record<AccessType, string> = {
  corporate:     'Corporate',
  guest:         'Guest',
  ocpp:          'OCPP Backhaul',
  iot:           'IoT / Sensors',
  emergency_lte: 'Emergency LTE',
}

export const ACCESS_TYPE_COLORS: Record<AccessType, string> = {
  corporate:     'bg-blue-900/60 text-blue-300 border-blue-700/40',
  guest:         'bg-green-900/60 text-green-300 border-green-700/40',
  ocpp:          'bg-yellow-900/60 text-yellow-300 border-yellow-700/40',
  iot:           'bg-purple-900/60 text-purple-300 border-purple-700/40',
  emergency_lte: 'bg-red-900/60 text-red-300 border-red-700/40',
}

export const STATUS_COLORS: Record<APStatus, string> = {
  online:    'text-green-400',
  degraded:  'text-yellow-400',
  offline:   'text-red-400',
  rebooting: 'text-orange-400',
}

export function rssiQuality(rssi: number): SignalQuality {
  if (rssi >= -50) return 'excellent'
  if (rssi >= -67) return 'good'
  if (rssi >= -75) return 'fair'
  return 'poor'
}

export function snrQuality(snr: number): SignalQuality {
  if (snr >= 25) return 'excellent'
  if (snr >= 20) return 'good'
  if (snr >= 15) return 'fair'
  return 'poor'
}

export const QUALITY_COLORS: Record<SignalQuality, string> = {
  excellent: 'text-green-400',
  good:      'text-blue-400',
  fair:      'text-yellow-400',
  poor:      'text-red-400',
}

export const QUALITY_BG: Record<SignalQuality, string> = {
  excellent: 'bg-green-500',
  good:      'bg-blue-500',
  fair:      'bg-yellow-500',
  poor:      'bg-red-500',
}

export const EVENT_META: Record<WifiEventType, { label: string; severity: EventSeverity; icon: string }> = {
  client_association:    { label: 'Client Associated',       severity: 'info',     icon: '📶' },
  client_disassociation: { label: 'Client Disassociated',    severity: 'info',     icon: '📵' },
  auth_failure:          { label: 'Auth Failure',            severity: 'warning',  icon: '🔐' },
  fast_roaming:          { label: 'Fast Roaming (802.11r)',  severity: 'info',     icon: '🔄' },
  slow_roaming:          { label: 'Slow Roaming',            severity: 'warning',  icon: '🐢' },
  band_steering:         { label: 'Band Steering',           severity: 'info',     icon: '📡' },
  dfs_radar:             { label: 'DFS Radar Detected',      severity: 'critical', icon: '⚡' },
  channel_change:        { label: 'Channel Change',          severity: 'warning',  icon: '📻' },
  interference:          { label: 'Interference Detected',   severity: 'warning',  icon: '📶' },
  ap_restart:            { label: 'AP Restarted',            severity: 'critical', icon: '🔄' },
  ap_online:             { label: 'AP Online',               severity: 'info',     icon: '✅' },
  ap_offline:            { label: 'AP Offline',              severity: 'critical', icon: '❌' },
  poe_failure:           { label: 'PoE Power Loss',          severity: 'critical', icon: '⚡' },
  high_temp:             { label: 'High Temperature',        severity: 'warning',  icon: '🌡️' },
  rogue_ap:              { label: 'Rogue AP Detected',       severity: 'critical', icon: '🚨' },
  evil_twin:             { label: 'Evil Twin Detected',      severity: 'critical', icon: '🔴' },
  brute_force_auth:      { label: 'Brute-Force Auth',        severity: 'critical', icon: '🛡️' },
  ocpp_connected:        { label: 'OCPP Reconnected',        severity: 'info',     icon: '🔌' },
  ocpp_disconnected:     { label: 'OCPP Disconnected',       severity: 'warning',  icon: '🔌' },
  lte_failover:          { label: 'LTE Failover Active',     severity: 'warning',  icon: '📱' },
  refresh_triggered:     { label: 'Network Refresh',         severity: 'info',     icon: '🔃' },
  low_rssi_client:       { label: 'Low RSSI Client',         severity: 'warning',  icon: '📉' },
  high_retry_rate:       { label: 'High Retry Rate',         severity: 'warning',  icon: '🔁' },
  wpa3_downgrade:        { label: 'WPA3 Downgrade Attempt',  severity: 'warning',  icon: '🔓' },
  dfs_channel_switch:    { label: 'DFS Channel Switch',      severity: 'info',     icon: '📻' },
}

// ── Seeded random ─────────────────────────────────────────────────────────────
function sr(seed: number, min: number, max: number): number {
  const x = Math.sin(seed + 7.3) * 10000
  const r = x - Math.floor(x)
  return Math.round(min + r * (max - min))
}
function sf(seed: number, min: number, max: number, dp = 1): number {
  const x = Math.sin(seed + 1.7) * 10000
  const r = x - Math.floor(x)
  return parseFloat((min + r * (max - min)).toFixed(dp))
}

function macAddr(seed: number): string {
  return ['00:1A:2B', sr(seed, 0, 255).toString(16).padStart(2,'0').toUpperCase(),
    sr(seed+1, 0, 255).toString(16).padStart(2,'0').toUpperCase(),
    sr(seed+2, 0, 255).toString(16).padStart(2,'0').toUpperCase()].join(':')
}

function ipAddr(seed: number): string {
  return `10.${sr(seed,1,254)}.${sr(seed+3,1,254)}.${sr(seed+6,2,250)}`
}

function fw(vendor: WifiVendor): string {
  const map: Record<WifiVendor, string> = {
    cisco_catalyst: `17.${sr(12,9,14)}.1`,
    cisco_meraki:   `MR 30.${sr(13,5,9)}.${sr(14,0,9)}`,
    aruba:          `10.6.0.${sr(15,1,9)}`,
    ubiquiti:       `7.${sr(16,0,3)}.${sr(17,0,9)}`,
    ruckus:         `7.2.${sr(18,0,9)}.${sr(19,100,999)}`,
  }
  return map[vendor]
}

function ago(minutes: number): string {
  const d = new Date(Date.now() - minutes * 60000)
  return d.toISOString()
}

function fromNow(hours: number): string {
  const d = new Date(Date.now() + hours * 3600000)
  return d.toISOString()
}

// Assign AP model based on site type and AP count
function pickModel(siteType: string | undefined, apCount: number | undefined, seed: number): APModel {
  const outdoor = siteType === 'outdoor'
  const highDensity = (apCount ?? 0) > 16
  const candidates = AP_CATALOG.filter(m => outdoor ? m.outdoor : m.indoor)
  const tier = highDensity ? 'wifi7' : (apCount ?? 0) > 8 ? 'wifi6e' : 'wifi6'
  const tiered = candidates.filter(m => m.wifiGen === tier)
  const pool = tiered.length > 0 ? tiered : candidates
  return pool[Math.abs(seed) % pool.length]
}

function genNetworks(siteType: string | undefined, apIdx: number, seed: number): WifiNetwork[] {
  const isPublic = siteType === 'retail' || siteType === 'campus' || siteType === 'outdoor'
  const prefix = ['CORP', 'NET', 'WiFi'][sr(seed + 50, 0, 2)]
  const nets: WifiNetwork[] = [
    {
      accessType: 'corporate',
      ssid: `${prefix}-Corp-${sr(seed + 3, 100, 999)}`,
      security: 'wpa3_enterprise',
      vlan: 10,
      enabled: true,
      clientCount: sr(seed + 4, 2, 50),
      bandwidthMbps: sr(seed + 5, 20, 200),
    },
    {
      accessType: 'iot',
      ssid: `${prefix}-IoT-${sr(seed + 8, 100, 999)}`,
      security: 'psk',
      vlan: 40,
      enabled: true,
      clientCount: sr(seed + 9, 2, 20),
      bandwidthMbps: sr(seed + 10, 2, 15),
    },
  ]
  if (isPublic) {
    nets.push({
      accessType: 'guest',
      ssid: `${prefix}-Guest`,
      security: 'open_captive',
      vlan: 30,
      enabled: true,
      clientCount: sr(seed + 6, 5, 80),
      bandwidthMbps: sr(seed + 7, 10, 80),
      captivePortal: true,
    })
  }
  if (sr(seed + 11, 0, 1) === 1) {
    nets.push({
      accessType: 'emergency_lte',
      ssid: `${prefix}-LTE-Backup`,
      security: 'psk',
      vlan: 50,
      enabled: sr(seed + 12, 0, 4) === 0,
      clientCount: 0,
      bandwidthMbps: 0,
    })
  }
  return nets
}

// ── Main demo generator ───────────────────────────────────────────────────────
export function generateSiteAPs(sites: WifiSite[]): SiteAP[] {
  const aps: SiteAP[] = []
  sites.forEach((site, si) => {
    if (site.status === 'planning' || site.status === 'surveying') return
    const apCount = site.apCount ?? 4
    const count = apCount > 16 ? 3 : apCount > 6 ? 2 : 1
    for (let ai = 0; ai < count; ai++) {
      const seed = si * 37 + ai * 13
      const model = pickModel(site.siteType, apCount, seed)
      const isOutdoor = model.outdoor
      const has6g = model.bands.includes('6ghz')
      const statusRoll = sr(seed + 5, 0, 19)
      const status: APStatus = statusRoll === 0 ? 'offline' : statusRoll <= 2 ? 'degraded' : statusRoll === 3 ? 'rebooting' : 'online'
      const rssi   = sr(seed + 20, -72, -41)
      const snr    = sr(seed + 21, 12, 38)
      const lteBackup = model.outdoor || sr(seed + 22, 0, 1) === 1
      const carriers = ['Verizon', 'AT&T', 'T-Mobile', 'Vodafone', 'Orange', 'Claro', 'Telcel', 'Movistar', 'SoftBank', 'Bharti Airtel']
      const lteCarrier = carriers[sr(seed + 41, 0, carriers.length - 1)]

      const ap: SiteAP = {
        id:           `ap_${site.id}_${ai}`,
        siteId:       site.id,
        siteName:     site.name,
        siteCountry:  site.country,
        deployment:   isOutdoor ? 'outdoor' : 'indoor',
        vendor:       model.vendor,
        model:        model.model,
        wifiGen:      model.wifiGen,
        ipAddress:    ipAddr(seed),
        macAddress:   macAddr(seed),
        firmwareVersion: fw(model.vendor),
        status,
        uptimeHours:  sr(seed + 23, 12, 8760),
        lastSeen:     ago(status === 'offline' ? sr(seed+24, 15, 180) : sr(seed+24, 0, 3)),
        rssi,
        snr,
        channelUtil2g:  sf(seed + 25, 8, 74),
        channelUtil5g:  sf(seed + 26, 12, 82),
        channelUtil6g:  has6g ? sf(seed + 27, 5, 55) : null,
        channel2g:      [1, 6, 11][sr(seed + 28, 0, 2)],
        channel5g:      [36, 40, 44, 48, 100, 104, 149, 153][sr(seed + 29, 0, 7)],
        channel6g:      has6g ? [5, 21, 37, 53, 69, 85, 101, 117][sr(seed + 30, 0, 7)] : null,
        clientCount:    sr(seed + 31, 2, site.siteType === 'campus' ? 150 : 60),
        retryRate:      sf(seed + 32, 1.2, 18.5),
        latencyMs:      sr(seed + 33, 4, 95),
        ocppStatus:     status === 'offline' ? 'disconnected' : statusRoll === 2 ? 'degraded' : 'connected',
        ocppLatencyMs:  sr(seed + 34, 35, 190),
        lteBackup,
        lteActive:      lteBackup && status === 'offline',
        lteSIMCarrier:  lteCarrier,
        lteSignalDbm:   sr(seed + 35, -110, -65),
        tempC:          sr(seed + 36, 28, isOutdoor ? 58 : 48),
        lastRefresh:    ago(sr(seed + 37, 60, 72 * 60)),
        nextRefresh:    fromNow(sr(seed + 38, 2, 48)),
        refreshIntervalHours: [24, 48, 72, 168][sr(seed + 39, 0, 3)],
        networks:       genNetworks(site.siteType, ai, seed + 40),
      }
      aps.push(ap)
    }
  })
  return aps
}

// ── Event generator (initial history) ────────────────────────────────────────
const EVENT_TEMPLATES: { type: WifiEventType; make: (ap: SiteAP, seed: number) => { message: string; detail: string } }[] = [
  { type: 'client_association',    make: (ap, s) => ({ message: `${ap.siteName} — client joined`, detail: `MAC ${macAddr(s)} → SSID EV-Guest-WiFi on ${ap.model} (${ap.channel5g} GHz)` }) },
  { type: 'client_disassociation', make: (ap, s) => ({ message: `${ap.siteName} — client left`, detail: `Client session ended after ${sr(s,3,90)} min; ${sr(s+1,10,850)} MB transferred` }) },
  { type: 'auth_failure',          make: (ap, s) => ({ message: `${ap.siteName} — 802.1X failure`, detail: `RADIUS rejected MAC ${macAddr(s)}; EAP-PEAP timeout on corporate VLAN 10` }) },
  { type: 'fast_roaming',          make: (ap, s) => ({ message: `${ap.siteName} — fast roam`, detail: `802.11r handoff in ${sr(s,8,48)} ms; client moved to adjacent AP` }) },
  { type: 'slow_roaming',          make: (ap, s) => ({ message: `${ap.siteName} — slow roam detected`, detail: `Client stuck at −${sr(s,75,88)} dBm for ${sr(s+1,30,120)} s before roaming; check coverage` }) },
  { type: 'band_steering',         make: (ap, s) => ({ message: `${ap.siteName} — band steered to 5 GHz`, detail: `Client migrated from 2.4 GHz (ch ${[1,6,11][s%3]}) → 5 GHz (ch ${ap.channel5g ?? '—'}) via 802.11v` }) },
  { type: 'dfs_radar',             make: (ap, s) => ({ message: `${ap.siteName} — DFS radar! Channel vacated`, detail: `Radar pulse on ch ${ap.channel5g ?? '—'}; all clients reassociating to ch ${[100,104,108][s%3]}` }) },
  { type: 'channel_change',        make: (ap, s) => ({ message: `${ap.siteName} — RRM channel change`, detail: `Auto-select: ch ${ap.channel5g ?? '—'} → ch ${[36,40,44,48][s%4]} (utilisation was ${sr(s,76,89)}%)` }) },
  { type: 'interference',          make: (ap, s) => ({ message: `${ap.siteName} — 2.4 GHz interference`, detail: `Non-WiFi source on ch ${[1,6,11][s%3]}; SNR dropped to ${sr(s,8,14)} dB; retry rate ${sr(s+1,18,35)}%` }) },
  { type: 'ap_restart',            make: (ap)    => ({ message: `${ap.siteName} — AP rebooted`, detail: `Watchdog triggered after ${ap.model} missed 3 keepalives; restart completed in 42 s` }) },
  { type: 'ap_online',             make: (ap)    => ({ message: `${ap.siteName} — AP online`, detail: `${ap.model} rejoined controller; OCPP re-established in 8 s; all SSIDs broadcasting` }) },
  { type: 'ap_offline',            make: (ap)    => ({ message: `${ap.siteName} — AP offline`, detail: `${ap.model} unreachable; last ping 4 min ago; PoE switch port checked — UP` }) },
  { type: 'high_temp',             make: (ap, s) => ({ message: `${ap.siteName} — high temperature`, detail: `${ap.model} internal temp ${sr(s,62,78)} °C (threshold 60 °C); check ventilation` }) },
  { type: 'poe_failure',           make: (ap)    => ({ message: `${ap.siteName} — PoE power lost`, detail: `Switch PoE budget exceeded or port fault; ${ap.model} offline; backup LTE activating` }) },
  { type: 'rogue_ap',              make: (ap, s) => ({ message: `${ap.siteName} — rogue AP detected`, detail: `Unknown SSID "FREE_WIFI_${sr(s,100,999)}" (MAC ${macAddr(s)}) detected; WIDS alert raised` }) },
  { type: 'evil_twin',             make: (ap)    => ({ message: `${ap.siteName} — evil twin attack`, detail: `Attacker broadcasting clone SSID with spoofed MAC; PMF blocking deauth frames` }) },
  { type: 'brute_force_auth',      make: (ap, s) => ({ message: `${ap.siteName} — brute-force attempt`, detail: `${sr(s,12,88)} failed 802.1X attempts from MAC ${macAddr(s)} in 60 s; account locked` }) },
  { type: 'ocpp_disconnected',     make: (ap)    => ({ message: `${ap.siteName} — OCPP link lost`, detail: `WebSocket to CSMS timed out; chargers queuing transactions locally; LTE failover checking` }) },
  { type: 'ocpp_connected',        make: (ap, s) => ({ message: `${ap.siteName} — OCPP reconnected`, detail: `WebSocket restored after ${sr(s,15,180)} s; ${sr(s+1,0,8)} queued transactions flushed to CSMS` }) },
  { type: 'lte_failover',          make: (ap, s) => ({ message: `${ap.siteName} — LTE failover active`, detail: `Primary WiFi down; ${ap.lteSIMCarrier ?? 'LTE'} link engaged; OCPP latency ~${sr(s + 7, 80, 250)} ms` }) },
  { type: 'refresh_triggered',     make: (ap)    => ({ message: `${ap.siteName} — network refreshed`, detail: `Scheduled AP restart completed; uptime reset; all SSIDs re-announced` }) },
  { type: 'low_rssi_client',       make: (ap, s) => ({ message: `${ap.siteName} — weak client signal`, detail: `Client at −${sr(s,76,89)} dBm (threshold −75 dBm); candidate for roaming to closer AP` }) },
  { type: 'high_retry_rate',       make: (ap, s) => ({ message: `${ap.siteName} — high retry rate`, detail: `${ap.model} retry rate ${sr(s,21,42)}% on 2.4 GHz ch ${[1,6,11][s%3]}; possible hidden node` }) },
  { type: 'wpa3_downgrade',        make: (ap, s) => ({ message: `${ap.siteName} — WPA3 downgrade attempt`, detail: `Legacy WPA2-only client ${macAddr(s)} attempting connection; policy blocks downgrade` }) },
  { type: 'dfs_channel_switch',    make: (ap, s) => ({ message: `${ap.siteName} — DFS channel switch`, detail: `Planned DFS switch: ch ${ap.channel5g ?? '—'} → ch ${[36,40,44][s%3]}; clients briefly reassociate` }) },
]

export function generateInitialEvents(aps: SiteAP[]): WifiEvent[] {
  if (aps.length === 0) return []
  // Scale history volume with fleet size — roughly 3 events per AP, capped for UI performance
  const count = Math.min(600, Math.max(40, aps.length * 3))
  const events: WifiEvent[] = []
  const now = Date.now()
  for (let i = 0; i < count; i++) {
    const ap   = aps[i % aps.length]
    const tpl  = EVENT_TEMPLATES[i % EVENT_TEMPLATES.length]
    const seed = i * 17 + 3
    const { message, detail } = tpl.make(ap, seed)
    const meta = EVENT_META[tpl.type]
    events.push({
      id:        `evt_init_${i}`,
      siteId:    ap.siteId,
      siteName:  ap.siteName,
      apId:      ap.id,
      apModel:   ap.model,
      type:      tpl.type,
      severity:  meta.severity,
      message,
      detail,
      timestamp: new Date(now - (count - i) * sr(seed, 60000, 360000)).toISOString(),
    })
  }
  return events.reverse()
}

export function generateLiveEvent(aps: SiteAP[], eventCount: number): WifiEvent {
  const seed = eventCount * 31 + Math.floor(Date.now() / 10000)
  const ap   = aps[Math.abs(seed) % aps.length]
  const tplIdx = Math.abs(seed * 7) % EVENT_TEMPLATES.length
  const tpl  = EVENT_TEMPLATES[tplIdx]
  const { message, detail } = tpl.make(ap, seed)
  const meta = EVENT_META[tpl.type]
  return {
    id:        `evt_live_${eventCount}_${Date.now()}`,
    siteId:    ap.siteId,
    siteName:  ap.siteName,
    apId:      ap.id,
    apModel:   ap.model,
    type:      tpl.type,
    severity:  meta.severity,
    message,
    detail,
    timestamp: new Date().toISOString(),
  }
}
