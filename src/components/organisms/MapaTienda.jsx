import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

const icono = L.icon({
  iconUrl, iconRetinaUrl, shadowUrl,
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const CENTRO_VINA = [-33.0245, -71.5518];

function urlComoLlegar(p) {
  return `https://www.google.com/maps/dir/?api=1&destination=${p.latitud},${p.longitud}`;
}

function AjustarVista({ puntos, seleccionado }) {
  const map = useMap();

  useEffect(() => {
    if (puntos.length === 0) return;
    if (puntos.length === 1) {
      map.setView([puntos[0].latitud, puntos[0].longitud], 15);
    } else {
      map.fitBounds(puntos.map((p) => [p.latitud, p.longitud]), { padding: [40, 40] });
    }
  }, [puntos, map]);

  useEffect(() => {
    if (seleccionado) map.flyTo([seleccionado.latitud, seleccionado.longitud], 16);
  }, [seleccionado, map]);

  return null;
}

function MapaTienda({ puntos, compacto = false }) {
  const [seleccionado, setSeleccionado] = useState(null);

  return (
    <div className={compacto ? "mapa-tienda mapa-compacto" : "mapa-tienda"}>
      <div className="mapa-contenedor">
        <MapContainer center={CENTRO_VINA} zoom={13} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {puntos.map((p) => (
            <Marker key={p.id} position={[p.latitud, p.longitud]} icon={icono}>
              <Popup>
                <strong>{p.nombre}</strong><br />
                {p.direccion}<br />
                {p.horario && <>{p.horario}<br /></>}
                <a href={urlComoLlegar(p)} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
              </Popup>
            </Marker>
          ))}
          <AjustarVista puntos={puntos} seleccionado={seleccionado} />
        </MapContainer>
      </div>

      {!compacto && (    
      <ul className="mapa-lista">
        {puntos.map((p) => (
          <li key={p.id} className="mapa-punto">
            <h3>{p.nombre}{p.esTienda && <span className="mapa-etiqueta">Tienda</span>}</h3>
            <p>{p.direccion}</p>
            {p.horario && <p>Horario: {p.horario}</p>}
            {p.telefono && <p>Teléfono: {p.telefono}</p>}
            <div className="mapa-acciones">
              <button type="button" className="boton-carrito boton-carrito-chico" onClick={() => setSeleccionado(p)}>
                Ver en el mapa
              </button>
              <a className="boton-carrito boton-carrito-primario boton-carrito-chico" href={urlComoLlegar(p)} target="_blank" rel="noopener noreferrer">
                Cómo llegar
              </a>
            </div>
          </li>
        ))}
      </ul>
      )}
    </div>
  );
}

export default MapaTienda;