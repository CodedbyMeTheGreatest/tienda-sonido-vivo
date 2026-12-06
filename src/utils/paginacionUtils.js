export function paginarLista(items = [], paginaActual = 1, porPagina = 5) {
  const lista = Array.isArray(items) ? items : [];
  const totalPaginas = Math.max(1, Math.ceil(lista.length / porPagina));
  const paginaSegura = Math.min(Math.max(1, paginaActual), totalPaginas);
  const inicio = (paginaSegura - 1) * porPagina;
  const itemsPagina = lista.slice(inicio, inicio + porPagina);

  return {
    itemsPagina,
    totalPaginas,
    paginaSegura,
  };
}

export function obtenerRangoPaginas(paginaActual = 1, totalPaginas = 1) {
  if (totalPaginas <= 5) {
    return Array.from({ length: totalPaginas }, (_, i) => i + 1);
  }

  if (paginaActual <= 3) {
    return [1, 2, 3, 4, "...", totalPaginas];
  }

  if (paginaActual >= totalPaginas - 2) {
    return [1, "...", totalPaginas - 3, totalPaginas - 2, totalPaginas - 1, totalPaginas];
  }

  return [1, "...", paginaActual - 1, paginaActual, paginaActual + 1, "...", totalPaginas];
}