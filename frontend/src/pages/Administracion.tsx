import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Gato } from '../data/gatos'
import { useGatos } from '../hooks/useGatos'

const fotos = ['luna.jfif', 'simon.jfif', 'mila.jfif', 'tomas.jpeg', 'nube.jfif']

export default function Administracion() {
  const [revision, setRevision] = useState(0)
  const catalogo = useGatos(revision)
  const [formulario, setFormulario] = useState<{ gato?: Gato } | null>(null)
  const [pendiente, setPendiente] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  async function cambiar(id: number | undefined, method: string, datos?: Omit<Gato, 'id'>) {
    setPendiente(true)
    setError('')
    setMensaje('')
    try {
      const respuesta = await fetch('/api/gatos' + (id ? '/' + id : ''), {
        method,
        ...(datos && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) }),
      })
      if (respuesta.status === 401) throw new Error('La sesión venció. Vuelve a iniciar sesión.')
      if (respuesta.status === 403) throw new Error('Esta acción requiere el rol administrador.')
      if (!respuesta.ok) throw new Error('No se pudo guardar el cambio. Revisa los datos o recarga la página.')
      setFormulario(null)
      setRevision(anterior => anterior + 1)
      setMensaje(method === 'DELETE' ? 'Ficha eliminada.' : 'Ficha guardada.')
    } catch (e) {
      setError(e instanceof TypeError ? 'No se pudo conectar con el servidor.' : (e as Error).message)
    } finally {
      setPendiente(false)
    }
  }

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const campos = new FormData(evento.currentTarget)
    const id = formulario?.gato?.id
    const datos = {
      nombre: String(campos.get('nombre') ?? '').trim(),
      descripcion: String(campos.get('descripcion') ?? '').trim(),
      edad: String(campos.get('edad') ?? '').trim(),
      sexo: campos.get('sexo') === 'Macho' ? 'Macho' as const : 'Hembra' as const,
      imagen: String(campos.get('imagen') ?? ''),
    }
    if (!datos.nombre || !datos.descripcion || !datos.edad) {
      setError('Completa el nombre, la descripción y la edad.')
      return
    }
    void cambiar(id, id ? 'PUT' : 'POST', datos)
  }

  const gato = formulario?.gato
  return (
    <section aria-labelledby="admin-titulo">
      <h1 id="admin-titulo">Administración del catálogo</h1>
      {mensaje && <p className="alert alert-success" role="status">{mensaje}</p>}
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {formulario ? (
        <form key={gato?.id ?? 'nueva'} className="card card-body mb-4" onSubmit={guardar}>
          <h2 className="h4">{gato ? 'Editar ficha' : 'Nueva ficha'}</h2>
          <fieldset disabled={pendiente}>
            <div className="row g-3">
              <label className="col-sm-8">Nombre
                <input className="form-control" name="nombre" maxLength={80} required defaultValue={gato?.nombre} />
              </label>
              <label className="col-sm-4">Edad
                <input className="form-control" name="edad" maxLength={40} required defaultValue={gato?.edad} placeholder="Ej. 6 meses" />
              </label>
              <label className="col-sm-6">Sexo
                <select className="form-select" name="sexo" defaultValue={gato?.sexo ?? 'Hembra'}>
                  <option>Hembra</option><option>Macho</option>
                </select>
              </label>
              <label className="col-sm-6">Fotografía
                <select className="form-select" name="imagen" defaultValue={gato?.imagen ?? 'img/nube.jfif'}>
                  {fotos.map(foto => <option key={foto} value={'img/' + foto}>{foto}</option>)}
                </select>
              </label>
              <label className="col-12">Descripción
                <textarea className="form-control" name="descripcion" rows={3} maxLength={1000} required defaultValue={gato?.descripcion} />
              </label>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button className="btn btn-primary" type="submit">{pendiente ? 'Guardando…' : 'Guardar ficha'}</button>
              <button className="btn btn-outline-secondary" type="button" onClick={() => { setFormulario(null); setError('') }}>Cancelar</button>
            </div>
          </fieldset>
        </form>
      ) : (
        <button className="btn btn-primary mb-3" disabled={pendiente} onClick={() => { setFormulario({}); setError(''); setMensaje('') }}>Nueva ficha</button>
      )}
      {catalogo.estado === 'cargando' && <p role="status">Cargando catálogo…</p>}
      {catalogo.estado === 'error' && <p role="alert">No se pudo cargar el catálogo. Recarga la página.</p>}
      {catalogo.estado === 'listo' && (
        <div className="table-responsive">
          <table className="table align-middle">
            <caption className="visually-hidden">Fichas del catálogo</caption>
            <thead><tr><th scope="col">Nombre</th><th scope="col">Edad</th><th scope="col">Acciones</th></tr></thead>
            <tbody>
              {catalogo.gatos.map(ficha => (
                <tr key={ficha.id}>
                  <th scope="row">{ficha.nombre}</th>
                  <td>{ficha.edad}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <button className="btn btn-sm btn-outline-primary" disabled={pendiente}
                        onClick={() => { setFormulario({ gato: ficha }); setError(''); setMensaje('') }}>Editar</button>
                      <button className="btn btn-sm btn-outline-danger" disabled={pendiente}
                        onClick={() => {
                          if (window.confirm('¿Eliminar la ficha de ' + ficha.nombre + '?')) {
                            void cambiar(ficha.id, 'DELETE')
                          }
                        }}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {catalogo.gatos.length === 0 && <p>No hay fichas registradas.</p>}
        </div>
      )}
    </section>
  )
}
