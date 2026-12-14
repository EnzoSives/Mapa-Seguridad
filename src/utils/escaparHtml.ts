const ENTIDADES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Copia de los datos con todos los textos escapados, para poder
 * insertarlos en el HTML que se manda a imprimir.
 */
export function escaparHtml<T>(valor: T): T {
  if (typeof valor === 'string') {
    return valor.replace(/[&<>"']/g, (c) => ENTIDADES[c] ?? c) as T;
  }
  if (Array.isArray(valor)) return valor.map((v) => escaparHtml(v)) as T;
  if (valor && typeof valor === 'object' && !(valor instanceof Date)) {
    return Object.fromEntries(
      Object.entries(valor).map(([k, v]) => [k, escaparHtml(v)]),
    ) as T;
  }
  return valor;
}
