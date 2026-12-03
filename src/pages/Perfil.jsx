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
        <h1>Mi perfil</h1>
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {exito && <p className="mensaje-exito" role="status">{exito}</p>}
        {(cargando || !cargadas) && <p>Cargando perfil...</p>}
        {perfil && cargadas && (
          <>
            <FormularioPerfil
              key={perfil.id}
              perfil={perfil}
              regiones={regiones}
              comunas={comunas}
              guardando={guardando}
              onSubmit={guardar}
            />
            <FormularioCambioPassword guardando={guardando} onSubmit={cambiarPassword} />
          </>
        )}
      </section>
    </PlantillaPublica>
  )
}