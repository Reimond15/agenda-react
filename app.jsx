const { useState, useEffect } = React;

const URL = "http://www.raydelto.org/agenda.php";


function ContactList({ contactos, cargando }) {
    if (cargando) {
        return <p className="estado">Cargando contactos...</p>;
    }

    if (contactos.length === 0) {
        return <p className="estado">No hay contactos guardados todavía.</p>;
    }

    return (
        <table>
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Apellido</th>
                    <th>Teléfono</th>
                </tr>
            </thead>
            <tbody>
                {contactos.map((contacto, indice) => (
                    <tr key={indice}>
                        <td>{contacto.nombre}</td>
                        <td>{contacto.apellido}</td>
                        <td>{contacto.telefono}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}


function ContactForm({ onAgregar }) {
    const [nombre, setNombre] = useState("");
    const [apellido, setApellido] = useState("");
    const [telefono, setTelefono] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");

    async function manejarEnvio(e) {
        e.preventDefault();
        setError("");

        if (!nombre.trim() || !apellido.trim() || !telefono.trim()) {
            setError("Todos los campos son obligatorios.");
            return;
        }

        setEnviando(true);
        try {
            await onAgregar({ nombre, apellido, telefono });
            
            setNombre("");
            setApellido("");
            setTelefono("");
        } catch (err) {
            setError("No se pudo guardar el contacto. Intente de nuevo.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form onSubmit={manejarEnvio}>
            <input
                type="text"
                placeholder="Nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
            />
            <input
                type="text"
                placeholder="Apellido"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
            />
            <input
                type="text"
                placeholder="Teléfono"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
            />
            <button type="submit" disabled={enviando}>
                {enviando ? "Guardando..." : "Guardar"}
            </button>
            {error && <p className="error">{error}</p>}
        </form>
    );
}


function App() {
    const [contactos, setContactos] = useState([]);
    const [cargando, setCargando] = useState(true);

    async function cargarContactos() {
        setCargando(true);
        try {
            const respuesta = await fetch(URL);
            const datos = await respuesta.json();
            setContactos(datos);
        } catch (err) {
            console.error("Error al cargar contactos:", err);
        } finally {
            setCargando(false);
        }
    }

    async function agregarContacto(contacto) {
        await fetch(URL, {
            method: "POST",
            body: JSON.stringify(contacto)
        });
        await cargarContactos();
    }

    useEffect(() => {
        cargarContactos();
    }, []);

    return (
        <div>
            <div className="card">
                <ContactForm onAgregar={agregarContacto} />
            </div>
            <ContactList contactos={contactos} cargando={cargando} />
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
