import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { hashPassword, generateSalt, verifyPassword } from '../services/auth'

const P = [
  { id: 'dexlite', nama: 'DEXLITE', harga: 14200, subsidi: 0 },
  { id: 'pertamax', nama: 'PERTAMAX', harga: 12800, subsidi: 0 },
  { id: 'pertalite', nama: 'PERTALITE', harga: 10000, subsidi: 3150 },
]

const DEFAULT_SPBU = [
  { id: 'spbu-ulak-karang', label: 'SPBU S. Parman', noSpbu: '11251502', nama: 'SPBU S. Parman - Padang', alamat: 'Jl. S Parman', layout: 'UlakKarang' },
  { id: 'spbu-muara-kalaban', label: 'SPBU Muara Kalaban', noSpbu: '13265525', nama: 'SPBU Muara Kalaban - Padang', alamat: 'Muara Kalaban, Kec. Gn. Tuleh', layout: 'MuaraKalaban' },
]

const INITIAL_ADMIN = { id: 'u-1', username: 'admin', passwordHash: '', salt: '', role: 'master', active: true }

export const useAppStore = create(persist((set, get) => ({
  currentUser: null,
  lastActivity: null,
  users: [INITIAL_ADMIN],
  authReady: false,

  initAuth: async () => {
    if (get().authReady) return
    const users = get().users
    const newUsers = await Promise.all(users.map(async u => {
      if (!u.passwordHash && u.username === 'admin') {
        const salt = generateSalt()
        const hash = await hashPassword('admin123', salt)
        return { ...u, salt, passwordHash: hash }
      }
      return u
    }))
    set({ users: newUsers, authReady: true })
  },

  login: async (username, password) => {
    const u = get().users.find(x => x.username === username && x.active)
    if (!u) return false
    const ok = await verifyPassword(password, u.salt, u.passwordHash)
    if (ok) { set({ currentUser: u, lastActivity: Date.now() }); return true }
    return false
  },

  logout: () => set({ currentUser: null, lastActivity: null }),
  setLastActivity: () => set({ lastActivity: Date.now() }),

  changePassword: async (userId, oldPass, newPass) => {
    const u = get().users.find(x => x.id === userId)
    if (!u) return false
    const ok = await verifyPassword(oldPass, u.salt, u.passwordHash)
    if (!ok) return false
    const salt = generateSalt()
    const hash = await hashPassword(newPass, salt)
    set(s => ({ users: s.users.map(x => x.id === userId ? { ...x, salt, passwordHash: hash } : x) }))
    return true
  },

  addUser: async (username, password, role = 'operator') => {
    const salt = generateSalt()
    const hash = await hashPassword(password, salt)
    set(s => ({ users: [...s.users, { id: 'u-' + Date.now(), username, salt, passwordHash: hash, role, active: true }] }))
  },

  updateUser: (id, d) => set(s => ({ users: s.users.map(u => u.id === id ? { ...u, ...d } : u) })),
  deleteUser: (id) => set(s => {
    const current = s.currentUser
    if (current && current.id === id) return {}
    return { users: s.users.filter(u => u.id !== id) }
  }),
  resetUserPassword: async (userId, newPass) => {
    const salt = generateSalt()
    const hash = await hashPassword(newPass, salt)
    set(s => ({ users: s.users.map(u => u.id === userId ? { ...u, salt, passwordHash: hash } : u) }))
  },

  darkMode: 'auto',
  setDarkMode: (v) => set({ darkMode: v }),
  printerName: null, printerConnected: false,
  connectionType: 'bluetooth', printerSize: 58,
  setConnectionType: (v) => set({ connectionType: v }),
  setPrinterSize: (v) => set({ printerSize: v }),
  format: 'Format Pertamina Baru',
  fields: { tanggal: true, pulau: true, shift: true, noTrans: true, operator: true, noPlat: true, odo: true, noHp: true },
  toggleField: (k) => set(s => ({ fields: { ...s.fields, [k]: !s.fields[k] } })),
  setFormat: (f) => set({ format: f }),
  showLogo: true, showAwalan: true, showAkhiran: true, editCashChange: false, logoSize: 100, autoOpenDrawer: true,
  setShowLogo: (v) => set({ showLogo: v }),
  setShowAwalan: (v) => set({ showAwalan: v }),
  setShowAkhiran: (v) => set({ showAkhiran: v }),
  setEditCashChange: (v) => set({ editCashChange: v }),
  setLogoSize: (v) => set({ logoSize: v }),
  setAutoOpenDrawer: (v) => set({ autoOpenDrawer: v }),
  spbuList: DEFAULT_SPBU,
  activeSpbuId: 'spbu-ulak-karang',
  addSpbu: (d) => set(s => { const id = 'spbu-' + Date.now(); return { spbuList: [...s.spbuList, { ...d, id, layout: 'Default' }], activeSpbuId: id } }),
  updateSpbu: (id, d) => set(s => ({ spbuList: s.spbuList.map(x => x.id === id ? { ...x, ...d } : x) })),
  deleteSpbu: (id) => set(s => { const n = s.spbuList.filter(x => x.id !== id); return { spbuList: n, activeSpbuId: s.activeSpbuId === id ? (n[0]?.id ?? null) : s.activeSpbuId } }),
  setActiveSpbu: (id) => set({ activeSpbuId: id }),
  getActiveSpbu: () => { const s = get(); return s.spbuList.find(x => x.id === s.activeSpbuId) || s.spbuList[0] },
  produkList: P, selectedProdukId: 'pertalite',
  addProduk: (d) => set(s => ({ produkList: [...s.produkList, { ...d, id: 'p-' + Date.now() }] })),
  updateProduk: (id, d) => set(s => ({ produkList: s.produkList.map(p => p.id === id ? { ...p, ...d } : p) })),
  deleteProduk: (id) => set(s => ({ produkList: s.produkList.filter(p => p.id !== id), selectedProdukId: s.selectedProdukId === id ? null : s.selectedProdukId })),
  setSelectedProduk: (id) => set({ selectedProdukId: id }),
  shift: '2', noTrans: '4785468', waktu: new Date().toISOString(),
  pulau: '2', volume: 20, operator: 'OPERATOR',
  noPlat: 'BA1090Y', odo: '', noHp: '', cash: 200000, change: 0,
  setField: (k, v) => set({ [k]: v }),
  history: [],
  addHistory: (entry) => set(s => {
    const item = { ...entry, id: 'h-' + Date.now(), createdAt: new Date().toISOString() }
    return { history: [item, ...s.history].slice(0, 100) }
  }),
  deleteHistory: (id) => set(s => ({ history: s.history.filter(h => h.id !== id) })),
  clearHistory: () => set({ history: [] }),
  loadHistoryToForm: (id) => {
    const h = get().history.find(x => x.id === id)
    if (!h) return
    const d = h.data
    set({ selectedProdukId: d.selectedProdukId, shift: d.shift, noTrans: d.noTrans, waktu: d.waktu, pulau: d.pulau, volume: d.volume, operator: d.operator, noPlat: d.noPlat, odo: d.odo, noHp: d.noHp, cash: d.cash, change: d.change })
  },
}), { name: 'struk-pertamini-v9' }))
