function SelectLabel(props) {
  return (
    <select
      id={props.id}
      value={props.valor}
      onChange={props.alCambiar}
      required={props.requerido}
      disabled={props.deshabilitado}
      aria-invalid={props.esInvalido}
      className={props.esInvalido ? "campo-error" : ""}
    >
      <option value="">{props.placeholder || "Seleccione..."}</option>
     {props.opciones.map((o) => {
        const esObjeto = typeof o === "object" && o !== null;
        const clave = esObjeto ? (o.id ?? o.nombre) : o;
        const valor = esObjeto ? (o.id ?? o.nombre) : o;
        const etiqueta = esObjeto ? o.nombre : o;

        return (
          <option key={clave} value={valor}>
            {etiqueta}
          </option>
        );
      })}
    </select>
  );
}

export default SelectLabel;