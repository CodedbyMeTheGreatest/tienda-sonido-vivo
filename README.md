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

El catálogo incluye guitarras, bajos, baterías, teclados, amplificadores, micrófonos, pedales de efectos y accesorios. También ofrece reparación de instrumentos de cuerda. El catálogo actual tiene 340 referencias distintas.

Nuestro equipo de desarrollo se encargará de la transformación digital integral de la tienda. El propósito es ofrecer una experiencia renovada y de alto impacto, tanto para la clientela habitual como para los nuevos prospectos. Esto se ejecutará mediante la implementación de tecnologías de desarrollo web avanzadas, resultando en una plataforma robusta que centralizará la información comercial, agilizará el ciclo de ventas y proporcionará herramientas eficientes para la gestión interna."

## Repositorios y documentación relacionados
- **Backend (API REST):** [URL del repositorio del backend]
- **Documentación de la API (Swagger):** `http://[IP_BACKEND]:3000/api-docs`
- **Material complementario** (ERS y otros documentos del semestre): [https://drive.google.com/drive/folders/1yBC232qOvIjry0WJZZulEDMttQJMAu9i?usp=drive_link](https://drive.google.com/drive/folders/1yBC232qOvIjry0WJZZulEDMttQJMAu9i?usp=drive_link)
  
Este repositorio contiene **solo el frontend**. Para que funcione necesita el backend en ejecución.

## Cómo funciona
 
```
Página  →  Contexto  →  Servicio de API  →  DTO  →  Axios (api.js)  →  API REST  →  PostgreSQL
```
 
- **Páginas y componentes** (Atomic Design) muestran la interfaz y no conocen Axios.
- **Contextos** guardan el estado compartido (sesión, productos, pedidos, usuarios, carrito).
- **Servicios de API** (`*ApiService.js`) tienen una función por operación y devuelven los datos.
- **DTO** traducen entre el formato de los formularios y el de la API (por ejemplo, `nombres` ↔ `nombre`, `correo` ↔ `email`, `rol` ↔ `tipo`).
- **`api.js`** crea la instancia de Axios: agrega el token JWT a cada petición y cierra la sesión si el servidor responde 401 fuera de las rutas de autenticación.
- **Sesión:** el token y los datos del usuario se guardan en `localStorage` (`sv_token` y `sv_sesion`), por lo que la sesión persiste al recargar. El token vence a las 2 horas.
- **Carrito:** se guarda en `localStorage`. El stock real lo valida y descuenta el servidor al confirmar el pedido.

## Funcionalidades por rol
 
| Rol | Qué puede hacer |
|---|---|
| Visitante | Ver el catálogo y el detalle, buscar y filtrar por categoría, usar el carrito, registrarse e iniciar sesión |
| Cliente | Confirmar pedidos (despacho o retiro en tienda) y ver sus pedidos con su estado |
| Vendedor | Actualizar el stock de los productos, ver todos los pedidos y cambiar su estado |
| Administrador | Todo lo anterior, más crear, editar y eliminar productos, y crear, editar, desactivar y reactivar usuarios y asignarles rol |
 
## Rutas
 
| Tipo | Rutas |
|---|---|
| Públicas | `/`, `/catalogo`, `/categoria/:nombre`, `/buscar/:texto`, `/producto/:codigo`, `/carrito`, `/blog`, `/blog/:id`, `/login`, `/registro` |
| Exigen sesión | `/checkout`, `/compra-exitosa/:id`, `/compra-fallida`, `/mis-pedidos` |
| Administrador y Vendedor | `/admin`, `/admin/productos`, `/admin/pedidos` |
| Solo Administrador | `/admin/usuarios` |
 
Una ruta protegida sin sesión redirige al inicio de sesión, y con un rol sin permiso redirige al inicio. Esta restricción es solo de interfaz: la seguridad real la aplica el backend (401 y 403).



## Estructura del proyecto
```
src
 ┣ assets
 ┃ ┣ carrito.png
 ┃ ┣ hero.png
 ┃ ┣ logo.png
 ┃ ┗ placeholder.png
 ┣ components
 ┃ ┣ atoms
 ┃ ┃ ┣ Boton.jsx
 ┃ ┃ ┣ BotonHamburguesa.jsx
 ┃ ┃ ┣ EnlaceNav.jsx
 ┃ ┃ ┣ Imagen.jsx
 ┃ ┃ ┣ InputLabel.jsx
 ┃ ┃ ┣ Insignia.jsx
 ┃ ┃ ┣ Label.jsx
 ┃ ┃ ┣ Precio.jsx
 ┃ ┃ ┗ SelectLabel.jsx
 ┃ ┣ molecules
 ┃ ┃ ┣ AnimacionExito.jsx
 ┃ ┃ ┣ AvisoInicioSesion.jsx
 ┃ ┃ ┣ CampoContacto.jsx
 ┃ ┃ ┣ CampoFormulario.jsx
 ┃ ┃ ┣ ControlCantidad.jsx
 ┃ ┃ ┣ EnlaceCarrito.jsx
 ┃ ┃ ┣ EstadoPedido.jsx
 ┃ ┃ ┣ FichaCodigoStock.jsx
 ┃ ┃ ┣ ItemCarrito.jsx
 ┃ ┃ ┣ LogoMarca.jsx
 ┃ ┃ ┣ MigasDePan.jsx
 ┃ ┃ ┣ ResumenCarrito.jsx
 ┃ ┃ ┣ SeccionArticulo.jsx
 ┃ ┃ ┣ TarjetaBlog.jsx
 ┃ ┃ ┣ TarjetaPedido.jsx
 ┃ ┃ ┗ TarjetaProducto.jsx
 ┃ ┣ organisms
 ┃ ┃ ┣ ArticuloBlog.jsx
 ┃ ┃ ┣ ArticuloBlog.test.jsx
 ┃ ┃ ┣ CatalogoProducto.jsx
 ┃ ┃ ┣ DetalleProducto.jsx
 ┃ ┃ ┣ Footer.jsx
 ┃ ┃ ┣ FormularioCheckout.jsx
 ┃ ┃ ┣ FormularioContacto.jsx
 ┃ ┃ ┣ FormularioContacto.test.jsx
 ┃ ┃ ┣ FormularioLogin.jsx
 ┃ ┃ ┣ FormularioProducto.jsx
 ┃ ┃ ┣ FormularioRegistro.jsx
 ┃ ┃ ┣ FormularioUsuario.jsx
 ┃ ┃ ┣ FormularioUsuario.test.jsx
 ┃ ┃ ┣ ListaBlog.jsx
 ┃ ┃ ┣ ListaCarrito.jsx
 ┃ ┃ ┣ ListaPedidos.jsx
 ┃ ┃ ┣ ModalConfirmacion.jsx
 ┃ ┃ ┣ ModalConfirmacionUsuario.jsx
 ┃ ┃ ┣ ModalFormularioProducto.jsx
 ┃ ┃ ┣ ModalFormularioUsuario.jsx
 ┃ ┃ ┣ ModalFormularioUsuario.test.jsx
 ┃ ┃ ┣ ModalStockProducto.jsx
 ┃ ┃ ┣ Navbar.jsx
 ┃ ┃ ┣ Navbar.test.jsx
 ┃ ┃ ┣ ResumenCompra.jsx
 ┃ ┃ ┣ TablaProductos.jsx
 ┃ ┃ ┗ TablaUsuarios.jsx
 ┃ ┗ templates
 ┃ ┃ ┣ PlantillaAdmin.jsx
 ┃ ┃ ┗ PlantillaPublica.jsx
 ┣ context
 ┃ ┣ CarritoContext.jsx
 ┃ ┣ PedidoContext.jsx
 ┃ ┣ ProductContext.jsx
 ┃ ┣ SesionContext.jsx
 ┃ ┗ UsuarioContext.jsx
 ┣ data
 ┃ ┗ Blogs.json
 ┣ dto
 ┃ ┣ auth.dto.js
 ┃ ┣ pedido.dto.js
 ┃ ┣ producto.dto.js
 ┃ ┗ usuario.dto.js
 ┣ hooks
 ┃ ┣ useCheckout.js
 ┃ ┣ useLogin.js
 ┃ ┣ useRegistro.js
 ┃ ┣ useScroll.js
 ┃ ┗ useTituloPagina.js
 ┣ pages
 ┃ ┣ AdminPedidos.jsx
 ┃ ┣ AdminProductos.jsx
 ┃ ┣ AdminUsuarios.jsx
 ┃ ┣ Blog.jsx
 ┃ ┣ Carrito.jsx
 ┃ ┣ Catalogo.jsx
 ┃ ┣ Checkout.jsx
 ┃ ┣ CompraExitosa.jsx
 ┃ ┣ CompraFallida.jsx
 ┃ ┣ DetalleBlog.jsx
 ┃ ┣ Inicio.jsx
 ┃ ┣ InicioAdmin.jsx
 ┃ ┣ Login.jsx
 ┃ ┣ MisPedidos.jsx
 ┃ ┣ NoEncontrado.jsx
 ┃ ┣ Producto.jsx
 ┃ ┗ Registro.jsx
 ┣ routes
 ┃ ┗ RutasProtegidas.jsx
 ┣ services
 ┃ ┣ api.js
 ┃ ┣ authService.js
 ┃ ┣ pedidoApiService.js
 ┃ ┣ pedidoService.test.js
 ┃ ┣ productoApiService.js
 ┃ ┣ productoService.test.js
 ┃ ┣ ubicacionApiService.js
 ┃ ┣ usuarioApiService.js
 ┃ ┗ usuarioService.test.js
 ┣ utils
 ┃ ┣ categorias.js
 ┃ ┣ filtrarProductos.js
 ┃ ┣ pedidos.js
 ┃ ┣ pedidos.test.js
 ┃ ┣ validaciones.js
 ┃ ┗ validaciones.test.js
 ┣ App.css
 ┣ App.jsx
 ┣ index.css
 ┣ main.jsx
 ┗ setupTests.js
```

## Tecnologías y sus versiones
- React + Vite       -> ^19.2.8 y ^8.3.0
- React Bootstrap    -> ^2.10.10
- React Router       -> ^7.18.4
- Axios              -> "^1.21.1"
- Vitest             -> ^5.0.5
- Testing Library    -> ^7.0.1
- jsdom              -> ^30.1.3
- BrowserRouter      -> ^7.18.4

## Configuración
Copiar `.env.example` a `.env` y definir la dirección de la API:
 
```
VITE_API_URL=[IP-BACKEND]:3000/api/v1
```


## Cómo ejecutar el proyecto
Para ejecutar el proyecto, primero se debe clonar el repositorio o descargar el archivo ZIP del proyecto y descomprimirlo.

Una vez se tenga acceso a las carpetas del proyecto, se deben realizar los siguientes comandos

```
npm install
npm run dev
```

Al ejecutar el proyecto se debería poder acceder a la página con la siguiente ruta

- http://localhost:5173/tienda-sonido-vivo/
  
## Cómo ejecutar las pruebas del proyecto
Para ejecutar las pruebas del proyecto se pueden utilizar los siguientes comandos

```
# Ejecuta todas las pruebas una vez y termina
npm run test:run
#Ejecuta las pruebas una vez y entrega el reporte de cobertura
npm run test:cov
```

## Despliegue
El frontend y el backend se despliegan en instancias EC2 de AWS Academy, y la base de datos PostgreSQL en Amazon RDS.
 
- Dirección del frontend desplegado: `http://[IP_FRONTEND]:[PUERTO]/tienda-sonido-vivo/`
- Forma de despliegue: [completar: build servido desde EC2 o servidor de desarrollo con `--host`]
- Las direcciones IP públicas cambian al reiniciar el laboratorio: actualizar `VITE_API_URL` y volver a generar el frontend, y actualizar `CORS_ORIGINS` en el backend.
