// IE/A01: armado de documentos HTML autocontenidos (CSS y JS embebidos, sin recursos externos).

const MAPA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Escapa texto para insertarlo en HTML (evita inyección de etiquetas desde los datos). */
export const escapeHtml = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => MAPA[c])

/** Evita que un "</script>" dentro de los datos cierre el bloque de script. */
export const jsonParaScript = (dato) =>
  JSON.stringify(dato ?? null).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, ' ')

/**
 * Documento HTML completo.
 * @param {{ titulo: string, css?: string, body: string, script?: string, lang?: string }} partes
 */
export function documentoHtml({ titulo, css = '', body, script = '', lang = 'es' }) {
  return `<!doctype html>
<html lang="${escapeHtml(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="generator" content="Diagramador de flujos">
<title>${escapeHtml(titulo)}</title>
<style>
${css}
</style>
</head>
<body>
${body}
${script ? `<script>\n${script}\n</script>` : ''}
</body>
</html>
`
}
