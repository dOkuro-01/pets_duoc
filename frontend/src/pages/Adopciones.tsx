import TarjetaGato from '../components/molecules/TarjetaGato'
import { useGatos } from '../hooks/useGatos'

function Adopciones() {
  const catalogo = useGatos()
  return (
    <section>
      <h1>Gatitos en adopción</h1>

      <p>Conoce a nuestros gatitos y encuentra a tu próximo compañero.</p>

      {catalogo.estado === 'cargando' && <p role="status">Cargando gatitos…</p>}
      {catalogo.estado === 'error' && <p role="alert">No se pudo cargar el catálogo. Intenta recargar la página.</p>}
      {catalogo.estado === 'listo' && catalogo.gatos.length === 0 && <p>No hay gatitos en adopción.</p>}

      <div className="row g-4">
        {catalogo.estado === 'listo' && catalogo.gatos.map((gato) => (
          <div className="col-12 col-md-6" key={gato.id}>
            <TarjetaGato
              id={gato.id}
              nombre={gato.nombre}
              descripcion={gato.descripcion}
              imagen={import.meta.env.BASE_URL + gato.imagen}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

export default Adopciones
