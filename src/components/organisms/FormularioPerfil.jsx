import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import Label from "../atoms/Label";
import Boton from "../atoms/Boton";
import { esTextoValido, esCorreoValido, esTelefonoValido } from "../../utils/validaciones";

function validarCampo(nombre, valor) {
  switch (nombre) {
    case "nombres":
    case "apellidos":
      return esTextoValido(valor, 2, 50) ? "" : "Ingrese un valor válido (2 a 50 caracteres).";
    case "correo":
      return esCorreoValido(valor) ? "" : "Correo inválido. Solo se aceptan @duoc.cl, @profesor.duoc.cl o @gmail.com.";
    case "telefono":
      return !valor || esTelefonoValido(valor) ? "" : "Teléfono inválido (8 a 12 dígitos, con + opcional).";
    case "direccion":
      return !valor || esTextoValido(valor, 1, 100) ? "" : "Máximo 100 caracteres.";
    default:
      return "";
  }
}

function ubicacionInicial(perfil, regiones, comunas) {
  const comuna = comunas.find((c) => String(c.id) === String(perfil.comunaId));
  const region = comuna && regiones.find((r) => r.id === comuna.region_id);
  return { region: region?.nombre ?? "", comuna: comuna?.nombre ?? "" };
}

function FormularioPerfil({ perfil, regiones, comunas, guardando, onSubmit }) {
  const esCliente = perfil.rol === "Cliente";
  const [valores, setValores] = useState({
    nombres: perfil.nombres,
    apellidos: perfil.apellidos,
    correo: perfil.correo,
    fechaNacimiento: perfil.fechaNacimiento,
    direccion: perfil.direccion,
    telefono: perfil.telefono,
    ...ubicacionInicial(perfil, regiones, comunas),
  });
  const [errores, setErrores] = useState({});

  const regionSeleccionada = regiones.find((r) => r.nombre === valores.region);
  const comunasDeRegion = regionSeleccionada
    ? comunas.filter((c) => c.region_id === regionSeleccionada.id)
    : [];

  function alCambiar(e) {
    const nombre = e.target.name || e.target.id;
    const valor = e.target.value;
    setValores((prev) => ({
      ...prev,
      [nombre]: valor,
      ...(nombre === "region" ? { comuna: "" } : {}),
    }));
    setErrores((prev) => ({ ...prev, [nombre]: validarCampo(nombre, valor) }));
  }

  function alEnviar(e) {
    e.preventDefault();
    const campos = esCliente
      ? ["nombres", "apellidos", "correo", "telefono", "direccion"]
      : ["nombres", "apellidos", "correo"];
    const nuevos = {};
    campos.forEach((c) => { nuevos[c] = validarCampo(c, valores[c]); });
    if (esCliente && valores.region && !valores.comuna) nuevos.comuna = "Seleccione una comuna.";
    setErrores(nuevos);
    if (Object.values(nuevos).some(Boolean)) return;

    const comuna = comunasDeRegion.find((c) => c.nombre === valores.comuna);
    onSubmit({ ...valores, comunaId: comuna ? comuna.id : null });
  }

  const campo = (id, requerido = false) => ({
    id, valor: valores[id], alCambiar, requerido,
    esInvalido: Boolean(errores[id]), mensajeError: errores[id],
  });

  return (
    <form className="admin-form" onSubmit={alEnviar} noValidate>
      <h2>Mis datos</h2>
      <div className="campo-contenedor">
        <Label paraId="run" texto="RUN" />
        <p className="campo campo-solo-lectura">{perfil.run}</p>
      </div>
      <div className="campo-contenedor">
        <Label paraId="rol" texto="Rol" />
        <p className="campo campo-solo-lectura">{perfil.rol}</p>
      </div>
      <CampoFormulario etiqueta="Nombres" tipo="text" {...campo("nombres", true)} />
      <CampoFormulario etiqueta="Apellidos" tipo="text" {...campo("apellidos", true)} />
      <CampoFormulario etiqueta="Correo" tipo="email" {...campo("correo", true)} />
      <CampoFormulario etiqueta="Fecha de nacimiento" tipo="date" {...campo("fechaNacimiento")} />
      {esCliente && (
        <>
          <CampoFormulario etiqueta="Teléfono" tipo="text" {...campo("telefono")} />
          <CampoFormulario etiqueta="Región" opciones={regiones.map((r) => r.nombre)} {...campo("region")} />
          <CampoFormulario
            etiqueta="Comuna"
            opciones={comunasDeRegion.map((c) => c.nombre)}
            deshabilitado={!valores.region}
            {...campo("comuna")}
          />
          <CampoFormulario etiqueta="Dirección" tipo="text" {...campo("direccion")} />
        </>
      )}
      <Boton tipo="submit" texto={guardando ? "Guardando..." : "Guardar cambios"} />
    </form>
  );
}

export default FormularioPerfil;