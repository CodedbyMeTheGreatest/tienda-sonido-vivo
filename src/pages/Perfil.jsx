import { usePerfil } from "../hooks/usePerfil";
import useUbicaciones from "../hooks/useUbicaciones";
import { useTituloPagina } from "../hooks/useTituloPagina";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import FormularioPerfil from "../components/organisms/FormularioPerfil";
import FormularioCambioPassword from "../components/organisms/FormularioCambioPassword";

export default function Perfil() {
  useTituloPagina("Mi perfil");
  const { perfil, cargando, guardando, error, exito, guardar, cambiarPassword } = usePerfil();
  const { regiones, comunas, cargadas } = useUbicaciones();

  return (
    <PlantillaPublica>
        <section className="perfil">
            <div className="perfil-contenido">
                <h2>Mi perfil</h2>
                {error && <p className="mensaje-error-global" role="alert">{error}</p>}
                {exito && <p className="mensaje-exito-global" role="status">{exito}</p>}
                {(cargando || !cargadas) && <p>Cargando perfil...</p>}
                {perfil && cargadas && (
                    <>
                        <section className="perfil-seccion">
                            <FormularioPerfil key={perfil.id} perfil={perfil} regiones={regiones}
                                comunas={comunas} guardando={guardando} onSubmit={guardar} />
                        </section>
                        <section className="perfil-seccion">
                            <FormularioCambioPassword guardando={guardando} onSubmit={cambiarPassword} />
                        </section>
                    </>
                )}
            </div>
        </section>
    </PlantillaPublica>
  )
}