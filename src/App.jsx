import { useState, useEffect, useRef } from 'react'
import { useAppStore } from './store/useAppStore'
import { printer } from './services/printerService'
import { buildStrukEscPosChunks, cmdInit, cmdAlign, textToBytes, cmdFeed, cmdCut, cmdOpenDrawer } from './services/escpos'
import { buildStrukEscPosChunksUlakKarang, cmdOpenDrawerUlakKarang } from './services/escposUlakKarang'
import { buildStrukEscPosChunksMuaraKalaban, cmdOpenDrawerMuaraKalaban } from './services/escposMuaraKalaban'
import { renderLogoToBitmap, buildRasterSeparate } from './services/receiptImage'

import Splash from './components/Splash'
import BottomNav from './components/BottomNav'
import Toast from './components/Toast'

import TemplatePage from './pages/TemplatePage'
import ConnectPage from './pages/ConnectPage'
import PreviewPage from './pages/PreviewPage'
import SettingPage from './pages/SettingPage'
import HistoryPage from './pages/HistoryPage'
import LoginPage from './pages/LoginPage'

const delay = (ms) => new Promise(r => setTimeout(r, ms))
const TABS = ['connect', 'template', 'preview', 'history', 'setting']
const SESSION_TIMEOUT = 10 * 60 * 1000

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [tab, setTab] = useState('connect')
  const [printerStatus, setPrinterStatus] = useState('disconnected')
  const [printing, setPrinting] = useState(false)
  const [toast, setToast] = useState(null)
  const state = useAppStore()
  const touchStartX = useRef(null)
  const touchStartY = useRef(null)

  useEffect(() => {
    if (!state.currentUser) return
    const touchActivity = () => useAppStore.getState().setLastActivity()
    const events = ['click', 'touchstart', 'keydown', 'scroll', 'mousemove']
    events.forEach(e => window.addEventListener(e, touchActivity, { passive: true }))
    const checkIdle = () => {
      const last = useAppStore.getState().lastActivity
      if (last && Date.now() - last > SESSION_TIMEOUT) {
        useAppStore.getState().logout()
        setToast('⏰ Session habis — login ulang')
        setTimeout(() => setToast(null), 3000)
      }
    }
    const interval = setInterval(checkIdle, 30000)
    checkIdle()
    return () => {
      events.forEach(e => window.removeEventListener(e, touchActivity))
      clearInterval(interval)
    }
  }, [state.currentUser])

  useEffect(() => {
    const applyTheme = () => {
      let isDark = false
      if (state.darkMode === 'dark') isDark = true
      else if (state.darkMode === 'light') isDark = false
      else isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (isDark) document.documentElement.classList.add('dark')
      else document.documentElement.classList.remove('dark')
    }
    applyTheme()
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => { if (state.darkMode === 'auto') applyTheme() }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [state.darkMode])

  useEffect(() => {
    printer.onStatus = (st) => {
      setPrinterStatus(st)
      if (st === 'disconnected') useAppStore.setState({ printerConnected: false, printerName: null })
    }
  }, [])

  function showToast(msg, ms = 2500) { setToast(msg); setTimeout(() => setToast(null), ms) }

  function onTouchStart(e) {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }
  function onTouchEnd(e) {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    const dy = e.changedTouches[0].clientY - touchStartY.current
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const idx = TABS.indexOf(tab)
      if (dx < 0 && idx < TABS.length - 1) setTab(TABS[idx + 1])
      else if (dx > 0 && idx > 0) setTab(TABS[idx - 1])
    }
    touchStartX.current = null
    touchStartY.current = null
  }

  async function handleConnect() {
    try { const name = await printer.connect(); useAppStore.setState({ printerName: name, printerConnected: true }); showToast(`Tersambung: ${name}`) }
    catch (err) { if (err.name === 'NotFoundError') showToast('Dibatalkan'); else showToast('Gagal: ' + err.message, 4000) }
  }
  async function handleDisconnect() {
    await printer.disconnect(); useAppStore.setState({ printerConnected: false, printerName: null }); showToast('Printer diputus')
  }

  function getChunks(spbu, produk, waktuStr, total) {
    const layout = spbu?.layout || 'Default'
    if (layout === 'UlakKarang') return buildStrukEscPosChunksUlakKarang(state, spbu, produk, waktuStr, total)
    if (layout === 'MuaraKalaban') return buildStrukEscPosChunksMuaraKalaban(state, spbu, produk, waktuStr, total)
    return buildStrukEscPosChunks(state, spbu, produk, waktuStr, total)
  }

  function getDrawerCmd(spbu) {
    const layout = spbu?.layout || 'Default'
    if (layout === 'UlakKarang') return cmdOpenDrawerUlakKarang(0)
    if (layout === 'MuaraKalaban') return cmdOpenDrawerMuaraKalaban(0)
    return cmdOpenDrawer(0)
  }

  async function handlePrint() {
    if (!state.printerConnected) { showToast('Sambung printer dulu'); return }
    setPrinting(true)
    try {
      const spbu = state.getActiveSpbu()
      const produk = state.produkList.find(p => p.id === state.selectedProdukId)
      const dt = new Date(state.waktu)
      const waktuStr = `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}:${String(dt.getSeconds()).padStart(2,'0')}`
      const total = (produk?.harga || 0) * state.volume
      await printer.write(new Uint8Array(cmdInit())); await delay(100)
      if (state.showLogo) {
        const maxWidth = state.printerSize === 80 ? 576 : 384
        const logo = await renderLogoToBitmap(maxWidth)
        if (logo) {
          const { header, data } = buildRasterSeparate(logo)
          await printer.write(new Uint8Array(cmdAlign(1))); await delay(50)
          await printer.write(header); await delay(50)
          await printer.write(data); await delay(50)
          await printer.write(new Uint8Array([0x0A])); await delay(200)
        }
      }
      const chunks = getChunks(spbu, produk, waktuStr, total)
      for (const chunk of chunks) { await printer.write(chunk); await delay(80) }

      // ===== AUTO OPEN DRAWER =====
      if (state.autoOpenDrawer) {
        await delay(200)
        await printer.write(new Uint8Array(getDrawerCmd(spbu)))
        await delay(100)
        console.log('🖨️ Cash drawer dibuka')
      }

      useAppStore.getState().addHistory({
        data: { spbuNama: spbu.nama, spbuId: spbu.id, noTrans: state.noTrans, waktu: state.waktu, shift: state.shift, pulau: state.pulau, volume: state.volume, operator: state.operator, noPlat: state.noPlat, odo: state.odo, noHp: state.noHp, cash: state.cash, change: state.change, selectedProdukId: state.selectedProdukId, produkNama: produk?.nama || '', produkHarga: produk?.harga || 0, layout: spbu.layout || 'Default' }
      })
      showToast('✅ Struk terkirim' + (state.autoOpenDrawer ? ' & laci dibuka' : ''))
    } catch (err) { showToast('❌ ' + err.message, 4000) } finally { setPrinting(false) }
  }

  async function handleReprint(item) {
    if (!state.printerConnected) { showToast('Sambung printer dulu'); return }
    try {
      const d = item.data
      const spbu = state.spbuList.find(x => x.id === d.spbuId) || state.getActiveSpbu()
      const produk = state.produkList.find(p => p.id === d.selectedProdukId)
      const dt = new Date(d.waktu)
      const waktuStr = `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}:${String(dt.getSeconds()).padStart(2,'0')}`
      const total = (produk?.harga || 0) * d.volume
      await printer.write(new Uint8Array(cmdInit())); await delay(100)
      if (state.showLogo) {
        const maxWidth = state.printerSize === 80 ? 576 : 384
        const logo = await renderLogoToBitmap(maxWidth)
        if (logo) {
          const { header, data } = buildRasterSeparate(logo)
          await printer.write(new Uint8Array(cmdAlign(1))); await delay(50)
          await printer.write(header); await delay(50)
          await printer.write(data); await delay(50)
          await printer.write(new Uint8Array([0x0A])); await delay(200)
        }
      }
      const stateForPrint = { ...state, ...d, fields: state.fields }
      const layout = spbu?.layout || 'Default'
      const chunks = layout === 'UlakKarang' ? buildStrukEscPosChunksUlakKarang(stateForPrint, spbu, produk, waktuStr, total) : layout === 'MuaraKalaban' ? buildStrukEscPosChunksMuaraKalaban(stateForPrint, spbu, produk, waktuStr, total) : buildStrukEscPosChunks(stateForPrint, spbu, produk, waktuStr, total)
      for (const chunk of chunks) { await printer.write(chunk); await delay(80) }
      showToast('✅ Print ulang sukses')
    } catch (err) { showToast('❌ ' + err.message, 4000) }
  }

  function handleLoadToForm(item) { useAppStore.getState().loadHistoryToForm(item.id); setTab('template'); showToast('✅ Data dimuat ke form') }

  async function handleTestPrint() {
    try {
      const bytes = [...cmdInit(), ...cmdAlign(1), ...textToBytes('TEST PRINT OK\n'), ...cmdFeed(3), ...cmdCut()]
      await printer.write(new Uint8Array(bytes)); showToast('✅ Test print terkirim')
    } catch (err) { showToast('❌ ' + err.message, 4000) }
  }

  async function handleTestOpenDrawer() {
    if (!state.printerConnected) { showToast('Sambung printer dulu'); return }
    try {
      const spbu = state.getActiveSpbu()
      await printer.write(new Uint8Array(getDrawerCmd(spbu)))
      showToast('🔓 Laci dibuka (test)')
    } catch (err) { showToast('❌ ' + err.message, 4000) }
  }

  if (showSplash) return <Splash onDone={() => setShowSplash(false)} />
  if (!state.currentUser) return <LoginPage />

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-main)]" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="flex-1 overflow-y-auto pb-24">
        {tab === 'connect' && <ConnectPage onConnect={handleConnect} onDisconnect={handleDisconnect} onTestPrint={handleTestPrint} onTestOpenDrawer={handleTestOpenDrawer} printerStatus={printerStatus} />}
        {tab === 'template' && <TemplatePage onPreview={() => setTab('preview')} />}
        {tab === 'preview' && <PreviewPage onPrint={handlePrint} printing={printing} />}
        {tab === 'setting' && <SettingPage />}
        {tab === 'history' && <HistoryPage onLoadToForm={handleLoadToForm} onReprint={handleReprint} />}
      </div>
      <BottomNav tab={tab} setTab={setTab} />
      <Toast msg={toast} />
    </div>
  )
}
