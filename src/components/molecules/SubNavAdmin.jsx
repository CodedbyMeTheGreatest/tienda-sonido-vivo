import { NavLink } from "react-router-dom";
import { Container } from "react-bootstrap";
import { useSesion } from "../../context/SesionContext";

const ENLACES_ADMIN = [
  { to: "/admin/", texto: "Resumen", soloAdmin: false, end: true },
  { to: "/admin/productos", texto: "Productos", soloAdmin: false },
  { to: "/admin/pedidos", texto: "Pedidos", soloAdmin: false },
  { to: "/admin/categorias", texto: "Categorías", soloAdmin: true },
  { to: "/admin/usuarios", texto: "Usuarios", soloAdmin: true },
  { to: "/admin/reportes", texto: "Reportes", soloAdmin: true },
];

function SubNavAdmin() {
  const { usuario } = useSesion();
  const esAdmin = usuario?.rol === "Administrador";

  const enlacesVisibles = ENLACES_ADMIN.filter((item) => !item.soloAdmin || esAdmin);

  return (
    <nav className="subnav-admin" aria-label="Navegación del panel de administración">
      <Container className="subnav-admin-contenedor">
        {enlacesVisibles.map((enlace) => (
          <NavLink
            key={enlace.to}
            to={enlace.to}
            end={enlace.end}
            className={({ isActive }) =>
              isActive ? "subnav-admin-enlace activo" : "subnav-admin-enlace"
            }
          >
            {enlace.texto}
          </NavLink>
        ))}
      </Container>
    </nav>
  );
}

export default SubNavAdmin;