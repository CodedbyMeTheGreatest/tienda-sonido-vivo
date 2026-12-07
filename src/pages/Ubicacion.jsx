import PlantillaPublica from "../components/templates/PlantillaPublica";
import MapaTienda from "../components/organisms/MapaTienda";
import usePuntosRetiro from "../hooks/usePuntoRetiro";
import { useTituloPagina } from "../hooks/useTituloPagina";

export default function Ubicacion() {
  useTituloPagina("Dónde encontrarnos");
  const { puntos, cargando, error } = usePuntosRetiro();

  return (
    <PlantillaPublica>
      <section className="ubicacion">
        <h2>Dónde encontrarnos</h2>
        <p>Visítanos en la tienda de Viña del Mar o retira tu pedido en uno de nuestros puntos de retiro.</p>
        {cargando && <p>Cargando mapa...</p>}
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {!cargando && !error && puntos.length === 0 && <p>No hay puntos disponibles por ahora.</p>}
        {puntos.length > 0 && <MapaTienda puntos={puntos} />}
      </section>
    </PlantillaPublica>
  );
}