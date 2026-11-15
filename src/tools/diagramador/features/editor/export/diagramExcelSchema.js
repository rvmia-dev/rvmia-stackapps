// IE/A01: columnas del Excel del diagrama (exportar e importar usan las mismas).
// `key` es el encabezado normalizado (claveEncabezado), así importar entiende el archivo exportado.
export const COLUMNAS_DIAGRAMA = [
  { header: 'Nombre', key: 'nombre', width: 40 },
  { header: 'Versión', key: 'version', width: 10 },
  { header: 'Nodos', key: 'nodos', width: 10 },
  { header: 'Conexiones', key: 'conexiones', width: 12 },
  { header: 'Exportado', key: 'exportado', width: 26 },
]

export const COLUMNAS_NODOS = [
  { header: 'Id', key: 'id', width: 26 },
  { header: 'Tipo', key: 'tipo', width: 16 },
  { header: 'Figura', key: 'figura', width: 14 },
  { header: 'X', key: 'x', width: 8 },
  { header: 'Y', key: 'y', width: 8 },
  { header: 'Nombre', key: 'nombre', width: 24 },
  { header: 'Subtítulo', key: 'subtitulo', width: 20 },
  { header: 'Icono', key: 'icono', width: 12 },
  { header: 'Categoría', key: 'categoria', width: 14 },
  { header: 'Descripción', key: 'descripcion', width: 40 },
  { header: 'Salida 1', key: 'salida1', width: 10 },
  { header: 'Salida 2', key: 'salida2', width: 10 },
]

export const COLUMNAS_CONEXIONES = [
  { header: 'Id', key: 'id', width: 26 },
  { header: 'Origen', key: 'origen', width: 26 },
  { header: 'Puerto origen', key: 'puertoorigen', width: 14 },
  { header: 'Destino', key: 'destino', width: 26 },
  { header: 'Puerto destino', key: 'puertodestino', width: 14 },
  { header: 'Etiqueta', key: 'etiqueta', width: 18 },
  { header: 'Punteada', key: 'punteada', width: 10 },
  { header: 'Estilo de línea', key: 'estilo', width: 16 },
  { header: 'Flechas', key: 'flecha', width: 16 },
  { header: 'Color', key: 'color', width: 12 },
  { header: 'Grosor', key: 'grosor', width: 10 },
]
