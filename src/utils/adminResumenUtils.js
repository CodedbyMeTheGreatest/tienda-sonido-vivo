export function resumirPedidosOperativos(pedidos = []) {
  const lista = Array.isArray(pedidos) ? pedidos : [];
  const enPreparacion = lista.filter((p) => p.estado === "En preparación");
  const despachados = lista.filter((p) => p.estado === "Despachado");
  const pendientesGestion = [...enPreparacion, ...despachados];

  return {
    totalPedidos: lista.length,
    cantidadEnPreparacion: enPreparacion.length,
    cantidadDespachados: despachados.length,
    pendientesGestion,
  };
}

export function obtenerModulosAdmin(esAdmin) {
  const modulos = [
    {
      titulo: "Gestión de Productos",
      descripcion: esAdmin
        ? "Administra el catálogo completo, precios y existencias en bodega."
        : "Consulta el catálogo y actualiza el stock disponible en tienda.",
      textoBoton: esAdmin ? "Gestionar Productos" : "Actualizar Stock",
      ruta: "/admin/productos",
      soloAdmin: false,
    },
    {
      titulo: "Gestión de Pedidos",
      descripcion: "Revisa órdenes de clientes y actualiza estados de despacho o retiro.",
      textoBoton: "Gestionar Pedidos",
      ruta: "/admin/pedidos",
      soloAdmin: false,
    },
    {
      titulo: "Categorías del Catálogo",
      descripcion: "Audita las familias de instrumentos y el inventario agrupado por categoría.",
      textoBoton: "Ver Categorías",
      ruta: "/admin/categorias",
      soloAdmin: true,
    },
    {
      titulo: "Gestión de Usuarios",
      descripcion: "Crea cuentas internas, asigna roles y controla el acceso al sistema.",
      textoBoton: "Gestionar Usuarios",
      ruta: "/admin/usuarios",
      soloAdmin: true,
    },
    {
      titulo: "Reportes de Ventas",
      descripcion: "Analiza ingresos por período, ticket promedio y productos más vendidos.",
      textoBoton: "Ver Reportes",
      ruta: "/admin/reportes",
      soloAdmin: true,
    },
  ];

  return modulos.filter((m) => !m.soloAdmin || esAdmin);
}