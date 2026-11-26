import { Link, useParams } from 'react-router-dom'
import { useGatos } from '../hooks/useGatos'

function DetalleGato() {
  const { id } = useParams()

  const catalogo = useGatos()

  if (catalogo.estado === 'cargando') return <p role="status">Cargando ficha…</p>
  if (catalogo.estado === 'error') {
    return <p role="alert">No se pudo cargar la ficha. Intenta recargar la página.</p>
  }

  const gato = catalogo.gatos.find((gato) => gato.id === Number(id))

  if (!gato) {
    return (
      <section>
        <h1>Gatito no encontrado</h1>

        <Link to="/adopciones" className="btn btn-secondary">
          Volver al catálogo
        </Link>
      </section>
    )
  }

  return (
    <section className="text-center">
      <img
        src={import.meta.env.BASE_URL + gato.imagen}
        alt={`Foto de ${gato.nombre}`}
        className="img-fluid rounded mb-4"
        style={{ maxHeight: '350px', objectFit: 'cover' }}
      />

      <h1>{gato.nombre}</h1>

      <p>{gato.descripcion}</p>

      <p>
        <strong>Edad:</strong> {gato.edad}
      </p>

      <p>
        <strong>Sexo:</strong> {gato.sexo}
      </p>

      <Link to="/adopciones" className="btn btn-secondary">
        Volver al catálogo
      </Link>
    </section>
  )
}

export default DetalleGato
