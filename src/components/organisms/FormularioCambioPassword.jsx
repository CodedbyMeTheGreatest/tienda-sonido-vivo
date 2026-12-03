import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { esTextoValido, coincidenContrasenias } from "../../utils/validaciones";

const VACIO = { passwordActual: "", passwordNueva: "", confirmar: "" };

function validarCampo(nombre, valor, valores) {
  if (nombre === "passwordActual") return valor ? "" : "Ingrese su contraseña actual.";
  if (nombre === "passwordNueva")
    return esTextoValido(valor, 4, 64) ? "" : "La contraseña debe tener entre 4 y 64 caracteres.";
  if (nombre === "confirmar")
    return coincidenContrasenias(valor, valores.passwordNueva) ? "" : "Las contraseñas no coinciden.";
  return "";
}

function FormularioCambioPassword({ guardando, onSubmit }) {
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState({});

  function alCambiar(e) {
    const nombre = e.target.name || e.target.id;
    const valor = e.target.value;
    const nuevos = { ...valores, [nombre]: valor };
    setValores(nuevos);
    setErrores((prev) => ({ ...prev, [nombre]: validarCampo(nombre, valor, nuevos) }));
  }

  async function alEnviar(e) {
    e.preventDefault();
    const nuevos = {};
    Object.keys(valores).forEach((c) => { nuevos[c] = validarCampo(c, valores[c], valores); });
    setErrores(nuevos);
    if (Object.values(nuevos).some(Boolean)) return;
    const ok = await onSubmit(valores.passwordActual, valores.passwordNueva);
    if (ok) { setValores(VACIO); setErrores({}); }
  }

  const campo = (id) => ({
    id, valor: valores[id], alCambiar, requerido: true,
    esInvalido: Boolean(errores[id]), mensajeError: errores[id],
  });

  return (
    <form className="admin-form" onSubmit={alEnviar} noValidate>
      <h2>Cambiar contraseña</h2>
      <CampoFormulario etiqueta="Contraseña actual" tipo="password" {...campo("passwordActual")} />
      <CampoFormulario etiqueta="Nueva contraseña" tipo="password" {...campo("passwordNueva")} />
      <CampoFormulario etiqueta="Confirmar nueva contraseña" tipo="password" {...campo("confirmar")} />
      <Boton tipo="submit" texto={guardando ? "Guardando..." : "Cambiar contraseña"} />
    </form>
  );
}

export default FormularioCambioPassword;