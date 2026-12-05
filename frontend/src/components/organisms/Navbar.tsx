import { useState } from 'react'
import type { Usuario } from '../../hooks/useSesion'
import { NavLink } from 'react-router-dom'

interface Props {
  usuario: Usuario | null
  cargando: boolean
  salir: () => Promise<void>
}

function Navbar({ usuario, cargando, salir }: Props) {
  const [error, setError] = useState('')
  const [cerrando, setCerrando] = useState(false)

  async function cerrarSesion() {
    setError('')
    setCerrando(true)
    try {
      await salir()
    } catch {
      setError('No se pudo cerrar la sesión. Intenta nuevamente.')
    } finally {
      setCerrando(false)
    }
  }

  return (
    <nav className="navbar bg-body-tertiary">
      <div className="container d-flex flex-wrap gap-3">
        <NavLink to="/" className="navbar-brand">
          PawCats
        </NavLink>

        <div className="d-flex flex-wrap align-items-center gap-3">
          <NavLink to="/" end className="nav-link">
            Inicio
          </NavLink>

          <NavLink to="/adopciones" className="nav-link">
            Adopciones
          </NavLink>

          <NavLink to="/servicios" className="nav-link">
            Servicios
          </NavLink>

          <NavLink to="/contacto" className="nav-link">
            Contacto
          </NavLink>

          {!cargando && (usuario ? (
            <div className="d-flex flex-wrap align-items-center gap-2 text-white">
              {usuario.role === 'admin' && <NavLink to="/administracion" className="nav-link">Gestionar fichas</NavLink>}
              <span>{usuario.name} · {usuario.role === 'admin' ? 'Administrador' : 'Adoptante'}</span>
              <button type="button" className="btn btn-outline-light btn-sm" disabled={cerrando}
                onClick={cerrarSesion}>Cerrar sesión</button>
            </div>
          ) : (
            <NavLink to="/iniciar-sesion" className="nav-link">Iniciar sesión</NavLink>
          ))}
        </div>
        {error && <p className="w-100 text-white mb-0" role="alert">{error}</p>}
      </div>
    </nav>
  )
}

export default Navbar