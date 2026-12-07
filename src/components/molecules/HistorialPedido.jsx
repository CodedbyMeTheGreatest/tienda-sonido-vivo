function HistorialPedido({ historial }) {
    if (!historial || historial.length === 0) return null;

    return (
        <section className="historial-pedido" aria-label="Historial de estados">
            <h4>Historial del pedido</h4>
            <ol className="historial-lista">
                {historial.map((h, i) => (
                    <li key={`${h.estado}-${i}`}>
                        <strong>{h.estado}</strong>
                        <span> · {new Date(h.fecha).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" })}</span>
                        <span className="historial-por"> · {h.por}</span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

export default HistorialPedido;