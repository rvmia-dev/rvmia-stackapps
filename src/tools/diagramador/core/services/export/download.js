// IE/A01: descarga de archivos generados en el navegador (sin servidor).

const dos = (n) => String(n).padStart(2, '0')

/** Nombre de archivo seguro: sin tildes ni caracteres raros, con sello de fecha. */
export function nombreArchivo(base, extension, fecha = new Date()) {
  const limpio = String(base || 'archivo')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9-_ ]+/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || 'archivo'
  const stamp = `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}_${dos(fecha.getHours())}-${dos(fecha.getMinutes())}`
  return `${limpio}_${stamp}.${extension}`
}

/** Descarga un Blob con el nombre indicado. */
export function descargarBlob(blob, nombre) {
  if (!(blob instanceof Blob)) throw new Error('No hay contenido para descargar')
  const url = URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = nombre
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
  } finally {
    // Se libera después de que el navegador tome el archivo.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

export const textoABlob = (texto, tipo) => new Blob([texto], { type: tipo })

/** Lee un archivo del usuario como ArrayBuffer (para importar). */
export function leerArrayBuffer(file) {
  if (typeof file?.arrayBuffer === 'function') return file.arrayBuffer()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'))
    reader.readAsArrayBuffer(file)
  })
}

export function blobADataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'))
    reader.readAsDataURL(blob)
  })
}
