# Nombre del Equipo
Jelico

## Integrantes
- Jean Lefiman (je.lefiman@duocuc.cl)
- Felix Rojas (fn.rojas@duocuc.cl)
- Corina Urrutia (cor.urrutia@duocuc.cl)

## Caso
Tienda Sonido Vivo

## Descripción del caso
Sonido Vivo es una tienda especializada en instrumentos musicales, equipos de sonido y accesorios para músicos, ubicada en Viña del Mar, Región de Valparaíso. Tiene 11 años de funcionamiento y es atendida por el dueño y dos vendedores.

El catálogo incluye guitarras, bajos, baterías, teclados, amplificadores, micrófonos, pedales de efectos y accesorios, además de servicio de reparación de instrumentos de cuerda. Esta aplicación web (SPA en React) centraliza la venta online para clientes remotos y locales, y entrega un panel operativo y analítico para vendedores y administradores.

## Repositorios y documentación relacionados
- **Backend (API REST):** (https://github.com/nicolastapiarojas55-commits/Sonido-vivo-Backend/tree/main) [https://github.com/nicolastapiarojas55-commits/Sonido-vivo-Backend/tree/main]
- **Documentación de la API (Swagger):** `http://[IP_BACKEND]:3000/api-docs` o `http://[IP_ELASTICA/api-docs]`
- **Documentación del proyecto:** [https://drive.google.com/drive/folders/1yBC232qOvIjry0WJZZulEDMttQJMAu9i?usp=drive_link](https://drive.google.com/drive/folders/1yBC232qOvIjry0WJZZulEDMttQJMAu9i?usp=drive_link)
- **Video de presentación EFT:** [https://drive.google.com/file/d/12pYXp14rw5dFQWaNT_yoyV2yLRLMVK9-/view?usp=drive_link](https://drive.google.com/file/d/12pYXp14rw5dFQWaNT_yoyV2yLRLMVK9-/view?usp=drive_link)
  
Este repositorio contiene **solo el frontend**. Para funcionar requiere el backend en ejecución junto con PostgreSQL y Redis.

## Cómo funciona
 
```
Página  →  Contexto  →  Servicio de API  →  DTO  →  Axios (withCredentials) → API REST → PostgreSQL / Redis
```
 
* **Páginas y componentes (Atomic Design):** Organizados en átomos, moléculas, organismos, plantillas y páginas, desacoplados de Axios.
* **Contextos:** Gestionan el estado global compartido (`SesionContext`, `ProductContext`, `PedidosContext`, `UsuarioContext`, `CarritoContext`).
* **Servicios de API (`*ApiService.js`) y DTOs:** Encapsulan las llamadas HTTP y transforman las estructuras entre formularios y API (`nombres` ↔ `nombre`, `correo` ↔ `email`, `rol` ↔ `tipo`).
* **Autenticación segura con Cookies `HttpOnly`:** `api.js` envía `withCredentials: true` en todas las peticiones. Al recargar la página, `SesionContext` consulta `GET /auth/me` y, si el `access_token` (15 min) expiró, un interceptor de Axios renueva silenciosamente la sesión contra `POST /auth/refresh` usando el `refresh_token` rotativo almacenado en Redis.
* **Carrito:** Persiste en `localStorage` durante la navegación; al confirmar en el checkout, el backend valida existencias y descuenta el stock en una transacción atómica.

## Funcionalidades por rol
 
| Rol | Qué puede hacer |
| --- | --- |
| **Visitante** | Explorar el catálogo, filtrar por categoría, buscar productos, ver detalle, consultar mapa de tienda y puntos de retiro, usar el carrito, registrarse e iniciar sesión |
| **Cliente** | Todo lo anterior, confirmar pedidos (despacho a domicilio o retiro en tienda), consultar su historial y detalle de compras, y ver/editar su perfil y contraseña |
| **Vendedor** | Acceder al panel operativo (`/admin`), revisar alertas de stock crítico en tiempo real, actualizar stock de productos y gestionar el estado de los pedidos |
| **Administrador** | Acceso total: tablero de resumen operativo, CRUD completo de productos, auditoría de categorías, gestión de pedidos, gestión de usuarios/roles y dashboard de reportes con gráficos |
 
## Rutas
 
| Tipo | Rutas |
| --- | --- |
| Públicas | `/`, `/catalogo`, `/categoria/:nombre`, `/buscar/:texto`, `/producto/:codigo`, `/carrito`, `/ubicacion`, `/blog`, `/blog/:id`, `/login`, `/registro` |
| Exigen sesión | `/perfil`, `/checkout`, `/compra-exitosa/:id`, `/compra-fallida`, `/mis-pedidos` |
| Administrador y Vendedor | `/admin`, `/admin/productos`, `/admin/pedidos` |
| Solo Administrador | `/admin/categorias`, `/admin/usuarios`, `/admin/reportes` |


## Configuración y ejecución (Desarrollo Local)

1. Clonar el repositorio e instalar dependencias:
```bash
npm install

```

2. Configurar `.env` (en desarrollo local usar ruta relativa para el proxy de cookies):
```env
VITE_API_URL=/api/v1
VITE_PROXY_TARGET=http://localhost:3000

```

3. Levantar el servidor de desarrollo:
```bash
npm run dev

```

Disponible en: `http://localhost:5173/tienda-sonido-vivo/`

## Pruebas y cobertura

```bash
# Ejecutar suite de pruebas unitarias y de componentes
npm run test:run

# Generar reporte de cobertura
npm run test:cov

```

## Despliegue en Producción (AWS EC2 + Nginx)

1. Configurar .env apuntando únicamente a la ruta relativa de la API:

```bash
VITE_API_URL=/api/v1
```

2. Compilar el proyecto y copiar los archivos estáticos a Nginx:

```bash
npm run build
sudo mkdir -p /var/www/html/tienda-sonido-vivo
sudo cp -r dist/* /var/www/html/tienda-sonido-vivo/
```

3. Configurar /etc/nginx/sites-available/default (reemplazando 172.31.X.X por la IP privada del backend) y reiniciar Nginx.

```bash
server {
    listen 80;
    server_name _;

    root /var/www/html;
    index index.html;

    # 1. Redirige http://[ELASTIC-IP]/ directo a la tienda
    location = / {
        return 301 /tienda-sonido-vivo/;
    }

    # 2. Sirve el build de React y evita 404 al recargar con F5
    location /tienda-sonido-vivo/ {
        try_files $uri $uri/ /tienda-sonido-vivo/index.html;
    }

    # 3. Conecta /api/v1/ con el Backend usando su IP privada
    location /api/v1/ {
        proxy_pass http://172.31.X.X:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 4. Permite abrir Swagger desde http://[ELASTIC-IP]/api-docs
    location /api-docs {
        proxy_pass http://172.31.X.X:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

```bash
sudo nginx -t && sudo systemctl restart nginx
```

Disponible en:` http://[ELASTIC_IP]/tienda-sonido-vivo/`

## Estructura del proyecto
```
tienda-sonido-vivo/
├── src/
│   ├── assets/
│   │   ├── carrito.png
│   │   ├── hero.png
│   │   ├── logo.png
│   │   └── placeholder.png
│   ├── components/
│   │   ├── atoms/
│   │   │   ├── Boton.jsx
│   │   │   ├── BotonHamburguesa.jsx
│   │   │   ├── EnlaceNav.jsx
│   │   │   ├── Imagen.jsx
│   │   │   ├── InputLabel.jsx
│   │   │   ├── Insignia.jsx
│   │   │   ├── InsigniaStock.jsx
│   │   │   ├── Label.jsx
│   │   │   ├── Precio.jsx
│   │   │   └── SelectLabel.jsx
│   │   ├── molecules/
│   │   │   ├── AnimacionExito.jsx
│   │   │   ├── AvisoInicioSesion.jsx
│   │   │   ├── BotonAvanzarEstado.jsx
│   │   │   ├── CampoContacto.jsx
│   │   │   ├── CampoFormulario.jsx
│   │   │   ├── ControlCantidad.jsx
│   │   │   ├── EnlaceCarrito.jsx
│   │   │   ├── EstadoPedido.jsx
│   │   │   ├── FichaCodigoStock.jsx
│   │   │   ├── ItemCarrito.jsx
│   │   │   ├── LogoMarca.jsx
│   │   │   ├── MigasDePan.jsx
│   │   │   ├── Paginacion.jsx
│   │   │   ├── ResumenCarrito.jsx
│   │   │   ├── SeccionArticulo.jsx
│   │   │   ├── SubNavAdmin.jsx
│   │   │   ├── TarjetaAccesoAdmin.jsx
│   │   │   ├── TarjetaBlog.jsx
│   │   │   ├── TarjetaKpi.jsx
│   │   │   ├── TarjetaPedido.jsx
│   │   │   └── TarjetaProducto.jsx
│   │   ├── organisms/
│   │   │   ├── ArticuloBlog.jsx
│   │   │   ├── ArticuloBlog.test.jsx
│   │   │   ├── CatalogoProducto.jsx
│   │   │   ├── DetalleCategoriaProductos.jsx
│   │   │   ├── DetalleProducto.jsx
│   │   │   ├── FiltroReporteVentas.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── FormularioCambioPassword.jsx
│   │   │   ├── FormularioCheckout.jsx
│   │   │   ├── FormularioContacto.jsx
│   │   │   ├── FormularioContacto.test.jsx
│   │   │   ├── FormularioLogin.jsx
│   │   │   ├── FormularioPerfil.jsx
│   │   │   ├── FormularioProducto.jsx
│   │   │   ├── FormularioRegistro.jsx
│   │   │   ├── FormularioUsuario.jsx
│   │   │   ├── FormularioUsuario.test.jsx
│   │   │   ├── GraficoPedidosEstado.jsx
│   │   │   ├── GraficoVentasDia.jsx
│   │   │   ├── ListaBlog.jsx
│   │   │   ├── ListaCarrito.jsx
│   │   │   ├── ListaPedidos.jsx
│   │   │   ├── MapaTienda.jsx
│   │   │   ├── ModalConfirmacion.jsx
│   │   │   ├── ModalFormularioProducto.jsx
│   │   │   ├── ModalFormularioUsuario.jsx
│   │   │   ├── ModalFormularioUsuario.test.jsx
│   │   │   ├── ModalStockProducto.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Navbar.test.jsx
│   │   │   ├── ResumenCompra.jsx
│   │   │   ├── ResumenPedidosActivos.jsx
│   │   │   ├── TablaCategoriasAdmin.jsx
│   │   │   ├── TablaPedidos.jsx
│   │   │   ├── TablaProductos.jsx
│   │   │   ├── TablaStockCritico.jsx
│   │   │   ├── TablaTopProductos.jsx
│   │   │   └── TablaUsuarios.jsx
│   │   └── templates/
│   │       ├── PlantillaAdmin.jsx
│   │       └── PlantillaPublica.jsx
│   ├── context/
│   │   ├── CarritoContext.jsx
│   │   ├── PedidoContext.jsx
│   │   ├── ProductContext.jsx
│   │   ├── SesionContext.jsx
│   │   └── UsuarioContext.jsx
│   ├── data/
│   │   └── Blogs.json
│   ├── dto/
│   │   ├── auth.dto.js
│   │   ├── pedido.dto.js
│   │   ├── producto.dto.js
│   │   ├── puntoRetiro.dto.js
│   │   └── usuario.dto.js
│   ├── hooks/
│   │   ├── useCheckout.js
│   │   ├── useLogin.js
│   │   ├── usePerfil.js
│   │   ├── usePuntoRetiro.js
│   │   ├── useRegistro.js
│   │   ├── useScroll.js
│   │   ├── useTituloPagina.js
│   │   └── useUbicaciones.js
│   ├── pages/
│   │   ├── AdminCategorias.jsx
│   │   ├── AdminPedidos.jsx
│   │   ├── AdminProductos.jsx
│   │   ├── AdminReportes.jsx
│   │   ├── AdminUsuarios.jsx
│   │   ├── Blog.jsx
│   │   ├── Carrito.jsx
│   │   ├── Catalogo.jsx
│   │   ├── Checkout.jsx
│   │   ├── CompraExitosa.jsx
│   │   ├── CompraFallida.jsx
│   │   ├── DetalleBlog.jsx
│   │   ├── Inicio.jsx
│   │   ├── InicioAdmin.jsx
│   │   ├── Login.jsx
│   │   ├── MisPedidos.jsx
│   │   ├── NoEncontrado.jsx
│   │   ├── Perfil.jsx
│   │   ├── Producto.jsx
│   │   ├── Registro.jsx
│   │   └── Ubicacion.jsx
│   ├── routes/
│   │   └── RutasProtegidas.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── pedidoApiService.js
│   │   ├── pedidoService.test.js
│   │   ├── productoApiService.js
│   │   ├── productoService.test.js
│   │   ├── puntoRetiroApiService.js
│   │   ├── reporteApiService.js
│   │   ├── ubicacionApiService.js
│   │   ├── usuarioApiService.js
│   │   └── usuarioService.test.js
│   ├── utils/
│   │   ├── adminFiltrosUtils.js
│   │   ├── adminResumenUtils.js
│   │   ├── categorias.js
│   │   ├── filtrarProductos.js
│   │   ├── paginacionUtils.js
│   │   ├── pedidos.js
│   │   ├── pedidos.test.js
│   │   ├── productoFiltroUtils.js
│   │   ├── reporteUtils.js
│   │   ├── validaciones.js
│   │   └── validaciones.test.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   └── setupTests.js
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

## Tecnologías y sus versiones
* **React + Vite** (`^19.2.8` / `^8.3.0`)
* **React Bootstrap** (`^2.10.10`)
* **React Router** (`^7.18.4`)
* **Axios** (`^1.21.1`)
* **Recharts** (gráficos ejecutivos de ventas y estados en panel administrativo)
* **Leaflet** (mapa interactivo de tienda física y puntos de retiro)
* **Vitest + Testing Library + jsdom** (`^5.0.5` / `^7.0.1` / `^30.1.3`)
