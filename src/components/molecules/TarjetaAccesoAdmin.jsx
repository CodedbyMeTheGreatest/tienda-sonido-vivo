import Boton from "../atoms/Boton";

function TarjetaAccesoAdmin(props) {
  const titulo = props.titulo;
  const descripcion = props.descripcion;
  const textoBoton = props.textoBoton;
  const alHacerClick = props.alHacerClick;

  return (
    <div className="col-12 col-md-6 col-xl-4">
      <article className="panel-card h-100 d-flex flex-column justify-content-between">
        <div className="mb-3">
          <h3 className="panel-card-titulo mb-2">{titulo}</h3>
          <p className="text-muted mb-0" style={{ fontSize: "14px" }}>
            {descripcion}
          </p>
        </div>
        <Boton
          className="btn-enlace"
          texto={textoBoton}
          alHacerClick={alHacerClick}
        />
      </article>
    </div>
  );
}

export default TarjetaAccesoAdmin;