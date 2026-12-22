import { useState, useEffect } from 'react'
import { useAppStore } from './store/useAppStore'
import { printer } from './services/printerService'
import { buildStrukEscPosChunks, cmdInit, cmdAlign, textToBytes, cmdFeed, cmdCut } from './services/escpos'
import { renderStrukToRaster, buildRasterEscPos, renderLogoToBitmap } from './services/receiptImage'
import { runAllLogoRasterTests } from './services/escposTestLogo'

import Splash from './components/Splash'
import BottomNav from './components/BottomNav'
import Toast from './components/Toast'

import TemplatePage from './pages/TemplatePage'
import ConnectPage from './pages/ConnectPage'
import PreviewPage from './pages/PreviewPage'
import SettingPage from './pages/SettingPage'

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [tab, setTab] = useState('connect')
  const [printerStatus, setPrinterStatus] = useState('disconnected')
  const [printing, setPrinting] = useState(false)
  const [toast, setToast] = useState(null)

  const state = useAppStore()

  useEffect(() => {
    printer.onStatus = (st) => {
      setPrinterStatus(st)
      if (st === 'disconnected') useAppStore.setState({ printerConnected: false, printerName: null })
    }
  }, [])

  function showToast(msg, ms = 2500) {
    setToast(msg)
    setTimeout(() => setToast(null), ms)
  }

  async function handleConnect() {
    try {
      const name = await printer.connect()
      useAppStore.setState({ printerName: name, printerConnected: true })
      showToast(`Tersambung: ${name}`)
    } catch (err) {
      if (err.name === 'NotFoundError') showToast('Dibatalkan')
      else showToast('Gagal: ' + err.message, 4000)
    }
  }

  async function handleDisconnect() {
    await printer.disconnect()
    useAppStore.setState({ printerConnected: false, printerName: null })
    showToast('Printer diputus')
  }

  async function handlePrint(mode = 'text') {
    if (!state.printerConnected) { showToast('Sambung printer dulu'); return }
    setPrinting(true)
    try {
      const spbu = state.getActiveSpbu()
      const produk = state.produkList.find(p => p.id === state.selectedProdukId)
      const tpl = state.getActiveTemplate()
      const dt = new Date(state.waktu)
      const waktuStr = `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}:${String(dt.getSeconds()).padStart(2,'0')}`
      const total = (produk?.harga || 0) * state.volume

      if (mode === 'image') {
        const raster = await renderStrukToRaster(state, spbu, produk, waktuStr, total, tpl)
        const header = new Uint8Array([...cmdInit(), ...cmdAlign(1)])
        const image = buildRasterEscPos(raster)
        const footer = new Uint8Array([...cmdFeed(4), ...cmdCut()])
        const combined = new Uint8Array(header.length + image.length + footer.length)
        combined.set(header, 0)
        combined.set(image, header.length)
        combined.set(footer, header.length + image.length)
        await printer.write(combined)
        showToast('✅ Struk (gambar) terkirim')
      } else {
        const maxWidth = state.printerSize === 80 ? 576 : 384
        if (state.showLogo && tpl?.logo && tpl.logo !== 'Tanpa Logo') {
          const logo = await renderLogoToBitmap(maxWidth)
          if (logo) {
            const logoBytes = buildRasterEscPos(logo)
            await printer.write(new Uint8Array(cmdAlign(1)))
            await new Promise(r => setTimeout(r, 80))
            await printer.write(logoBytes)
            await new Promise(r => setTimeout(r, 300))
          }
        }
        const chunks = buildStrukEscPosChunks(state, spbu, produk, waktuStr, total, tpl)
        for (const chunk of chunks) {
          await printer.write(chunk)
          await new Promise(r => setTimeout(r, 80))
        }
        showToast('✅ Struk (text) terkirim')
      }
    } catch (err) {
      showToast('❌ ' + err.message, 4000)
    } finally {
      setPrinting(false)
    }
  }

  async function handleTestPrint() {
    try {
      const bytes = [...cmdInit(), ...cmdAlign(1), ...textToBytes('TEST PRINT OK\n'), ...cmdFeed(3), ...cmdCut()]
      await printer.write(new Uint8Array(bytes))
      showToast('✅ Test print terkirim')
    } catch (err) {
      showToast('❌ ' + err.message, 4000)
    }
  }

  async function handleTestLogo() {
    if (!state.printerConnected) { showToast('Sambung printer dulu'); return }
    try {
      await runAllLogoRasterTests(printer)
      showToast('✅ Test logo raster terkirim')
    } catch (err) {
      showToast('❌ ' + err.message, 4000)
    }
  }

  if (showSplash) return <Splash onDone={() => setShowSplash(false)} />

  return (
    <div className="min-h-screen flex flex-col bg-[#eef0f5]">
      <div className="flex-1 overflow-y-auto pb-24">
        {tab === 'connect' && <ConnectPage onConnect={handleConnect} onDisconnect={handleDisconnect} onTestPrint={handleTestPrint} onTestLogo={handleTestLogo} printerStatus={printerStatus} />}
        {tab === 'template' && <TemplatePage onPreview={() => setTab('preview')} />}
        {tab === 'preview' && <PreviewPage onPrint={handlePrint} printing={printing} />}
        {tab === 'setting' && <SettingPage />}
      </div>
      <BottomNav tab={tab} setTab={setTab} />
      <Toast msg={toast} />
    </div>
  )
}
