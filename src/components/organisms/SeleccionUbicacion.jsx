import { Link } from "react-router-dom";
import MapaTienda from "./MapaTienda";
import usePuntoRetiro from "../../hooks/usePuntoRetiro";

export default function SeccionUbicacion() {
  const { puntos, cargando, error } = usePuntoRetiro();
  const tienda = puntos.find((p) => p.esTienda);

  return (
    <section className="seccion-ubicacion" aria-labelledby="titulo-ubicacion">
      <h2 id="titulo-ubicacion">Dónde encontrarnos</h2>
      {cargando && <p>Cargando mapa...</p>}
      {error && <p className="mensaje-error">No pudimos cargar el mapa por ahora.</p>}
      {puntos.length > 0 && (
        <>
          {tienda && (
            <p>
              {tienda.direccion}
              {tienda.horario && <> · {tienda.horario}</>}
            </p>
          )}
          <MapaTienda puntos={puntos} compacto />
          <Link to="/ubicacion" className="boton-carrito boton-carrito-primario">
            Ver puntos de retiro y cómo llegar
          </Link>
        </>
      )}
    </section>
  );
}