import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import type { Usuario } from '../hooks/useSesion'

interface Props {
  usuario: Usuario | null
  cargando: boolean
  ingresar: (correo: string, clave: string) => Promise<void>
}

export default function IniciarSesion({ usuario, cargando, ingresar }: Props) {
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navigate = useNavigate()

  if (cargando) return <p role="status">Comprobando la sesión…</p>
  if (usuario) return <Navigate to="/adopciones" replace />

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    setError('')
    setEnviando(true)
    try {
      await ingresar(String(datos.get('correo')), String(datos.get('clave')))
      navigate('/adopciones', { replace: true })
    } catch (error) {
      setError(error instanceof TypeError ? 'No se pudo conectar con el servidor.' : (error as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="mx-auto" style={{ maxWidth: '28rem' }}>
      <h1 className="mb-4">Iniciar sesión</h1>
      <form onSubmit={enviar}>
        <div className="mb-3">
          <label htmlFor="correo-sesion" className="form-label">Correo electrónico</label>
          <input id="correo-sesion" name="correo" type="email" autoComplete="username"
            className="form-control" maxLength={254} required />
        </div>
        <div className="mb-3">
          <label htmlFor="clave-sesion" className="form-label">Contraseña</label>
          <input id="clave-sesion" name="clave" type="password" autoComplete="current-password"
            className="form-control" required />
        </div>
        {error && <p className="text-danger" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Entrar'}
        </button>
      </form>
    </section>
  )
}
