const PRINTER_SERVICES = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  '0000ff00-0000-1000-8000-00805f9b34fb',
  '0000ffe0-0000-1000-8000-00805f9b34fb',
  '0000ae30-0000-1000-8000-00805f9b34fb',
]
export class PrinterService {
  constructor() { this.device = null; this.characteristic = null; this.onStatus = () => {} }
  isSupported() { return 'bluetooth' in navigator }
  async connect() {
    if (!this.isSupported()) throw new Error('Browser tidak support Web Bluetooth.')
    this.onStatus('scanning')
    const device = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: PRINTER_SERVICES })
    this.device = device
    device.addEventListener('gattserverdisconnected', () => { this.characteristic = null; this.onStatus('disconnected') })
    this.onStatus('connecting')
    const server = await device.gatt.connect()
    const services = await server.getPrimaryServices()
    let char = null
    for (const svc of services) {
      const chars = await svc.getCharacteristics()
      for (const c of chars) { if (c.properties.write || c.properties.writeWithoutResponse) { char = c; break } }
      if (char) break
    }
    if (!char) throw new Error('Tidak menemukan characteristic write.')
    this.characteristic = char
    this.onStatus('connected')
    return device.name || 'Printer'
  }
  async disconnect() {
    if (this.device?.gatt?.connected) this.device.gatt.disconnect()
    this.characteristic = null; this.device = null
    this.onStatus('disconnected')
  }
  async write(data) {
    if (!this.characteristic) throw new Error('Printer belum terhubung.')
    const chunkSize = 100
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize)
      if (this.characteristic.properties.writeWithoutResponse)
        await this.characteristic.writeValueWithoutResponse(chunk)
      else await this.characteristic.writeValue(chunk)
      await new Promise(r => setTimeout(r, 20))
    }
  }
}
export const printer = new PrinterService()
