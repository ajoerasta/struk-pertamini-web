import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const P = [
  { id: 'pertalite', nama: 'PERTALITE', harga: 10000, subsidi: 3000 },
  { id: 'pertamax', nama: 'PERTAMAX', harga: 13000, subsidi: 0 },
  { id: 'solar', nama: 'SOLAR', harga: 6800, subsidi: 2000 },
]
const S = { id: 'spbu-1', noSpbu: '13.251.503', nama: 'SPBU PASAR AMBACANG', alamat: 'JL BY PASS KM 19 PADANG' }
const U = [{ id: 'u-1', username: 'admin', password: 'admin123', role: 'master', active: true }]
const T = {
  id: 't-1', nama: 'ambacang', logo: 'Pertamina',
  headerAlign: 'Tengah', header: ['', '', '', ''],
  footerAlign: 'Tengah',
  footer: ['Anda mendapat subsidi dari','Pemerintah sebesar Rp [subsidi]','(Perhitungan Subsidi Unaudited','atau Estimasi). Gunakan BBM','Subsidi secara bijak.',''],
}

export const useAppStore = create(persist((set, get) => ({
  currentUser: null, users: U,
  login: (u, p) => { const f = get().users.find(x => x.username === u && x.password === p && x.active); if (f) { set({ currentUser: f }); return true } return false },
  logout: () => set({ currentUser: null }),
  printerName: null, printerConnected: false, connectionType: 'bluetooth', printerSize: 58,
  setConnectionType: (v) => set({ connectionType: v }),
  setPrinterSize: (v) => set({ printerSize: v }),
  format: 'Pertamina4',
  fields: { tanggal: true, pulau: true, shift: true, noTrans: true, operator: true, noPlat: true, odo: true },
  toggleField: (k) => set(s => ({ fields: { ...s.fields, [k]: !s.fields[k] } })),
  setFormat: (f) => set({ format: f }),
  showLogo: true, showAwalan: true, showAkhiran: true, editCashChange: false, logoSize: 100,
  setShowLogo: (v) => set({ showLogo: v }),
  setShowAwalan: (v) => set({ showAwalan: v }),
  setShowAkhiran: (v) => set({ showAkhiran: v }),
  setEditCashChange: (v) => set({ editCashChange: v }),
  setLogoSize: (v) => set({ logoSize: v }),
  spbuList: [S], activeSpbuId: 'spbu-1',
  addSpbu: (d) => set(s => { const id = 'spbu-' + Date.now(); return { spbuList: [...s.spbuList, { ...d, id }], activeSpbuId: id } }),
  updateSpbu: (id, d) => set(s => ({ spbuList: s.spbuList.map(x => x.id === id ? { ...x, ...d } : x) })),
  deleteSpbu: (id) => set(s => { const n = s.spbuList.filter(x => x.id !== id); return { spbuList: n, activeSpbuId: s.activeSpbuId === id ? (n[0]?.id ?? null) : s.activeSpbuId } }),
  setActiveSpbu: (id) => set({ activeSpbuId: id }),
  getActiveSpbu: () => { const s = get(); return s.spbuList.find(x => x.id === s.activeSpbuId) || s.spbuList[0] },
  produkList: P, selectedProdukId: 'pertalite',
  addProduk: (d) => set(s => ({ produkList: [...s.produkList, { ...d, id: 'p-' + Date.now() }] })),
  updateProduk: (id, d) => set(s => ({ produkList: s.produkList.map(p => p.id === id ? { ...p, ...d } : p) })),
  deleteProduk: (id) => set(s => ({ produkList: s.produkList.filter(p => p.id !== id), selectedProdukId: s.selectedProdukId === id ? null : s.selectedProdukId })),
  setSelectedProduk: (id) => set({ selectedProdukId: id }),
  templates: [T], activeTemplateId: 't-1',
  addTemplate: (d) => set(s => { const id = 't-' + Date.now(); return { templates: [...s.templates, { ...d, id }], activeTemplateId: id } }),
  updateTemplate: (id, d) => set(s => ({ templates: s.templates.map(t => t.id === id ? { ...t, ...d } : t) })),
  deleteTemplate: (id) => set(s => { const n = s.templates.filter(t => t.id !== id); return { templates: n, activeTemplateId: s.activeTemplateId === id ? (n[0]?.id ?? null) : s.activeTemplateId } }),
  setActiveTemplate: (id) => set({ activeTemplateId: id }),
  getActiveTemplate: () => { const s = get(); return s.templates.find(t => t.id === s.activeTemplateId) || s.templates[0] },
  shift: '2', noTrans: '4785468', waktu: new Date().toISOString(),
  pulau: '2', volume: 20, operator: 'OPERATOR',
  noPlat: 'BA1090Y', odo: '', cash: 200000, change: 0, subsidi: 117960,
  setField: (k, v) => set({ [k]: v }),

  // ===== HISTORY =====
  history: [],
  addHistory: (entry) => set(s => {
    const item = { ...entry, id: 'h-' + Date.now(), createdAt: new Date().toISOString() }
    return { history: [item, ...s.history].slice(0, 100) }
  }),
  deleteHistory: (id) => set(s => ({ history: s.history.filter(h => h.id !== id) })),
  clearHistory: () => set({ history: [] }),
  getHistory: (id) => get().history.find(h => h.id === id),
  loadHistoryToForm: (id) => {
    const h = get().history.find(x => x.id === id)
    if (!h) return
    const d = h.data
    set({
      selectedProdukId: d.selectedProdukId,
      spbuId: d.spbuId,
      shift: d.shift,
      noTrans: d.noTrans,
      waktu: d.waktu,
      pulau: d.pulau,
      volume: d.volume,
      operator: d.operator,
      noPlat: d.noPlat,
      odo: d.odo,
      cash: d.cash,
      change: d.change,
    })
  },
}), { name: 'struk-pertamini-v4' }))
