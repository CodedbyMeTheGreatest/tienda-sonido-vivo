import { Col, Row } from "react-bootstrap";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import { useProductos } from "../context/ProductContext";
import { useCart } from "../context/CarritoContext";
import TarjetaProducto from "../components/molecules/TarjetaProducto";
import FormularioContacto from "../components/organisms/FormularioContacto";
import imagen from "../assets/placeholder.png"
import { useTituloPagina } from "../hooks/useTituloPagina"
import { useState } from "react";
import { useScroll } from "../hooks/useScroll";
import SeccionUbicacion from "../components/organisms/SeleccionUbicacion";


function Inicio() {
    const { productos } = useProductos();
    const { añadir } = useCart();

    const [semilla] = useState(() => Math.random());

    const maxIndex = Math.max(0, productos.length - 3);
    const randomIndex = Math.floor(semilla * (maxIndex + 1));
    const destacados = productos.slice(randomIndex, randomIndex + 3);

    useTituloPagina('Inicio')
    useScroll()


    return (
        <PlantillaPublica>
            <Row>
                <Col xs={12}>
                    <section className="banner-principal">
                        <h1>Bienvenido a Sonido Vivo</h1>
                        <p>Encuentra los mejores instrumentos musicales</p>
                    </section>
                </Col>
            </Row>

            <Row>
                <Col xs={12}>
                    <section className="destacados">
                        <h2>Productos Destacados</h2>
                        <div className="grilla-productos">
                            {destacados.map((p) => (
                                <TarjetaProducto
                                    key={p.codigo}
                                    producto={p}
                                    to={`/producto/${p.codigo}`}
                                    href={`${import.meta.env.BASE_URL}producto/${p.codigo}`}
                                    productoImagenRuta={imagen}
                                    productoTextAlt={`Imagen de ${p.nombre} ${p.marca} ${p.modelo}`}
                                    productoNombreCompleto={`${p.nombre} ${p.marca} ${p.modelo}`}
                                    onAdd={añadir}
                                />
                            ))}
                        </div>
                    </section>
                </Col>
            </Row>

            <Row>
                <Col xs={12}>
                    <section id="nosotros" className="nosotros">
                        <h2>Nosotros</h2>
                        <p>
                            En Sonido Vivo llevamos años ayudando a músicos de todos los niveles
                            a encontrar el instrumento ideal para su sonido.
                        </p>
                    </section>
                </Col>
            </Row>

            <Row>
                <Col xs={12}>
                    <SeccionUbicacion />
                </Col>
            </Row>

            <Row>
                <Col xs={12}>
                    <section id="contactanos" className="contacto">
                        <h2>Contáctanos</h2>
                        <FormularioContacto />
                    </section>
                </Col>
            </Row>
        </PlantillaPublica>
    );
}

export default Inicio;