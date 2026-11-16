import { useRef, useState } from 'react'
import { Alert, Button, Input, Progress, Select, Space, Typography, message } from 'antd'
import { Cable, ExternalLink, Upload } from 'lucide-react'
import styles from '../industrialDesign.module.css'

const { Text } = Typography

const parseIntelHex = (text) => {
  const memory = new Map()
  let upperAddress = 0
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    if (!line.startsWith(':')) throw new Error('HEX inválido: registro sin carácter de inicio.')
    const record = line.slice(1).match(/.{2}/g)?.map((pair) => Number.parseInt(pair, 16)) || []
    const count = record[0]
    if (record.length !== count + 5 || record.reduce((sum, byte) => (sum + byte) & 0xff, 0) !== 0) throw new Error('HEX inválido: longitud o checksum incorrecto.')
    const address = (record[1] << 8) | record[2]
    const type = record[3]
    if (type === 0) record.slice(4, 4 + count).forEach((byte, index) => memory.set(upperAddress + address + index, byte))
    else if (type === 1) break
    else if (type === 4) upperAddress = ((record[4] << 8) | record[5]) << 16
    else if (type === 2) upperAddress = ((record[4] << 8) | record[5]) << 4
  }
  if (!memory.size) throw new Error('El HEX no contiene bytes de programa.')
  if (Math.max(...memory.keys()) >= 0x7e00) throw new Error('La imagen alcanza el bootloader o excede la zona de aplicación del UNO Rev3.')
  return memory
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** STK500v1/Optiboot directo por Web Serial; solo para ATmega328P UNO Rev3. */
const flashUnoRev3 = async (file, onProgress) => {
  const port = await navigator.serial.requestPort()
  let reader
  let writer
  try {
    await port.open({ baudRate: 115200, dataBits: 8, stopBits: 1, parity: 'none' })
    reader = port.readable.getReader()
    writer = port.writable.getWriter()
    const readExact = async (size) => {
      const bytes = []
      while (bytes.length < size) {
        const { value, done } = await Promise.race([
          reader.read(),
          wait(2800).then(() => { throw new Error('Tiempo agotado esperando respuesta del bootloader.') }),
        ])
        if (done) throw new Error('El puerto serie se cerró durante la carga.')
        bytes.push(...value)
      }
      return bytes.slice(0, size)
    }
    const command = async (bytes, responseBytes = 2) => {
      await writer.write(new Uint8Array(bytes))
      const response = await readExact(responseBytes)
      if (response[0] !== 0x14 || response.at(-1) !== 0x10) throw new Error('Respuesta STK500 inesperada. Comprueba que sea un UNO Rev3 con bootloader Optiboot.')
      return response.slice(1, -1)
    }

    // Pulso de auto-reset y espera al bootloader Optiboot.
    await port.setSignals({ dataTerminalReady: false })
    await wait(1100)
    await command([0x30, 0x20]) // STK_GET_SYNC; timeout avoids hanging the UI on a data-only cable.
    await command([0x50, 0x20]) // STK_ENTER_PROGMODE
    const signature = await command([0x75, 0x20], 5)
    if (signature[0] !== 0x1e || signature[1] !== 0x95 || signature[2] !== 0x0f) throw new Error(`Firma AVR ${signature.map((byte) => byte.toString(16).padStart(2, '0')).join(' ')}; esta ficha requiere ATmega328P. No se cargó el firmware.`)

    const memory = parseIntelHex(await file.text())
    const pageSize = 128
    const pages = [...new Set([...memory.keys()].map((address) => Math.floor(address / pageSize)))].sort((a, b) => a - b)
    for (const [pageIndex, page] of pages.entries()) {
      const baseAddress = page * pageSize
      const pageBytes = Array.from({ length: pageSize }, (_, index) => memory.get(baseAddress + index) ?? 0xff)
      const wordAddress = baseAddress >> 1
      await command([0x55, wordAddress & 0xff, (wordAddress >> 8) & 0xff, 0x20]) // STK_LOAD_ADDRESS
      await command([0x64, 0, pageSize, 0x46, ...pageBytes, 0x20]) // STK_PROG_PAGE, flash memory
      onProgress(Math.round(((pageIndex + 1) / pages.length) * 100))
    }
    await command([0x51, 0x20]) // STK_LEAVE_PROGMODE
  } finally {
    try { if (writer) { writer.releaseLock() } } catch (error) { console.error('[DISEÑO INDUSTRIAL:SOLTAR ESCRITOR SERIE]', error) }
    try { if (reader) { await reader.cancel(); reader.releaseLock() } } catch (error) { console.error('[DISEÑO INDUSTRIAL:CERRAR LECTOR SERIE]', error) }
    try { if (port.readable || port.writable) await port.close() } catch (error) { console.error('[DISEÑO INDUSTRIAL:CERRAR PUERTO SERIE]', error) }
  }
}

/** Carga serial local: no compila firmware y requiere permiso explícito del navegador. */
export default function DeviceProgrammingPanel({ technicalData, productId }) {
  const fileRef = useRef(null)
  const [file, setFile] = useState(null)
  const [portState, setPortState] = useState('Desconectado')
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState('')
  const [offset, setOffset] = useState('0x0')
  const [flashSize, setFlashSize] = useState('keep')

  if (!technicalData?.programming) return null
  const { programming } = technicalData

  const pickFile = (event) => {
    const selected = event.target.files?.[0] || null
    event.target.value = ''
    setFile(selected)
    setProgress(0)
    setLog(selected ? `Archivo seleccionado: ${selected.name} (${selected.size.toLocaleString()} bytes)` : '')
  }

  const flashEspressif = async () => {
    if (!file || !file.name.toLowerCase().endsWith('.bin')) {
      message.error('Selecciona una imagen .bin mergeada para este modelo.')
      return
    }
    if (!('serial' in navigator)) {
      message.error('Web Serial no está disponible. Abre esta app en Chrome o Edge sobre HTTPS o localhost.')
      return
    }
    if (!window.confirm(`Se escribirá firmware en el dispositivo físico seleccionado. El BIN debe ser una imagen mergeada para ${technicalData.model} y su mapa de memoria exacto. ¿Continuar?`)) return
    let transport
    setBusy(true)
    setProgress(0)
    setLog('Solicitando acceso al puerto serie…')
    try {
      // requestPort debe ejecutarse como consecuencia directa de este clic del usuario.
      const { ESPLoader, Transport } = await import('esptool-js')
      const port = await navigator.serial.requestPort()
      setPortState('Puerto autorizado')
      transport = new Transport(port, false)
      const terminal = {
        clean: () => setLog(''),
        writeLine: (line) => setLog((previous) => `${previous}${previous ? '\n' : ''}${line}`.slice(-5000)),
        write: (text) => setLog((previous) => `${previous}${text}`.slice(-5000)),
      }
      const loader = new ESPLoader({ transport, baudrate: 115200, terminal })
      const chip = await loader.main()
      const expectedChip = ({ 'esp32-devkitc': 'esp32', 'esp32-c3-devkit': 'esp32-c3', 'esp32-s3-devkit': 'esp32-s3', 'esp32-c6-devkit': 'esp32-c6' })[productId]
      const detected = chip.toLowerCase().replaceAll('-', '').replaceAll('_', '')
      if (!expectedChip || !detected.includes(expectedChip.replaceAll('-', ''))) {
        throw new Error(`Chip detectado ${chip}; la ficha espera ${expectedChip || 'otro objetivo'}. No se escribió el firmware.`)
      }
      setPortState(`Conectado · ${chip}`)
      const bytes = new Uint8Array(await file.arrayBuffer())
      const flashAddress = Number(offset)
      if (!Number.isInteger(flashAddress) || flashAddress < 0) throw new Error('La dirección de memoria debe ser un entero válido, por ejemplo 0x0.')
      setLog((previous) => `${previous}\nCargando ${file.name} en ${chip}…`)
      await loader.writeFlash({
        fileArray: [{ data: bytes, address: flashAddress }],
        flashMode: 'keep', flashFreq: 'keep', flashSize,
        eraseAll: false, compress: true,
        reportProgress: (_index, written, total) => setProgress(Math.min(100, Math.round((written / total) * 100))),
      })
      await loader.after('hard_reset')
      setProgress(100)
      setPortState(`Carga completa · ${chip}`)
      setLog((previous) => `${previous}\nCarga terminada; se envió reinicio al dispositivo.`)
      message.success(`Firmware cargado en ${chip}`)
    } catch (error) {
      console.error('[DISEÑO INDUSTRIAL:FLASH ESPRESSIF]', error)
      setPortState('Error de conexión/carga')
      setLog((previous) => `${previous}\nError: ${error.message || 'No fue posible conectar o cargar el firmware.'}`)
      message.error(error.message || 'No fue posible cargar el firmware ESP32.')
    } finally {
      if (transport) {
        try { await transport.disconnect() } catch (disconnectError) { console.error('[DISEÑO INDUSTRIAL:CIERRE SERIE]', disconnectError) }
      }
      setBusy(false)
    }
  }

  const flashArduinoUno = async () => {
    if (!file || !file.name.toLowerCase().endsWith('.hex')) {
      message.error('Selecciona un archivo .hex compilado para Arduino UNO Rev3.')
      return
    }
    if (!('serial' in navigator)) {
      message.error('Web Serial no está disponible. Abre esta app en Chrome o Edge sobre HTTPS o localhost.')
      return
    }
    setBusy(true)
    setProgress(0)
    setPortState('Solicitando puerto serie…')
    try {
      await flashUnoRev3(file, (percentage) => setProgress(percentage))
      setPortState('Carga completa · Arduino UNO Rev3')
      message.success('Firmware HEX cargado y verificado en Arduino UNO Rev3.')
    } catch (error) {
      console.error('[DISEÑO INDUSTRIAL:FLASH ARDUINO]', error)
      setPortState('Error de conexión/carga')
      message.error(error.message || 'No fue posible cargar el HEX. Verifica placa, bootloader y puerto.')
    } finally {
      setBusy(false)
    }
  }

  const isEsp = programming.method === 'espressif-bin'
  const isUno = programming.method === 'arduino-avr-web'
  const supportedDirect = isEsp || isUno

  return <section className={styles.hardwarePanel} aria-label="Programación de dispositivo físico">
    <div className={styles.hardwareTitle}><Cable size={15}/><b>Equipo físico</b><span>{portState}</span></div>
    <p>{programming.compiler}</p>
    {supportedDirect ? <>
      <input ref={fileRef} hidden type="file" accept={isEsp ? '.bin,application/octet-stream' : '.hex,text/plain'} onChange={pickFile}/>
      <Space wrap size={6}>
        <Button size="small" icon={<Upload size={14}/>} onClick={() => fileRef.current?.click()} disabled={busy}>Elegir {isEsp ? 'imagen BIN' : 'archivo HEX'}</Button>
        {isUno && <Button size="small" type="primary" loading={busy} disabled={!file} onClick={flashArduinoUno}>Conectar y cargar</Button>}
      </Space>
      {file && <Text className={styles.hardwareFile}>{file.name}</Text>}
      {isEsp && <>
        <label className={styles.hardwareField}>Dirección de carga (hexadecimal)<Input size="small" value={offset} onChange={(event) => setOffset(event.target.value)} disabled={busy}/></label>
        <label className={styles.hardwareField}>Tamaño de flash<Select size="small" value={flashSize} onChange={setFlashSize} disabled={busy} options={['keep','4MB','8MB','16MB'].map((value) => ({ value, label: value === 'keep' ? 'Conservar configuración del firmware' : value }))}/></label>
        <Button type="primary" size="small" icon={<Upload size={14}/>} loading={busy} disabled={!file} onClick={flashEspressif}>Conectar y cargar BIN</Button>
      </>}
      <Progress size="small" percent={progress} showInfo/>
      <pre className={styles.hardwareLog}>{log || 'La selección de puerto se abrirá al iniciar la carga.'}</pre>
    </> : <>
      <Alert type="info" showIcon message="Flujo oficial del fabricante" description="La app identifica el equipo y sus interfaces, pero no escribe firmware en esta referencia. Usa el compilador y agente oficiales indicados para evitar cargar una imagen incompatible."/>
      {programming.method === 'arduino-cloud' && <Button size="small" icon={<ExternalLink size={14}/>} href={productId?.startsWith('arduino.uno-q-') ? 'https://www.arduino.cc/en/software' : 'https://cloud.arduino.cc/editor'} target="_blank" rel="noreferrer">{productId?.startsWith('arduino.uno-q-') ? 'Arduino App Lab / IDE 2+' : 'Abrir Arduino Cloud Editor'}</Button>}
      {programming.method === 'vendor-only' && <Text className={styles.hardwareNote}>Programación/carga propietaria; el editor se limita a documentación, distribución y cableado.</Text>}
    </>}
    <a className={styles.sourceLink} href={technicalData.source} target="_blank" rel="noreferrer">Ficha/manual oficial ↗</a>
  </section>
}
