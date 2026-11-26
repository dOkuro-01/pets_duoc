import { useEffect, useState } from 'react'

export interface Usuario {
  id: string
  name: string
  email: string
  role: 'admin' | 'adopter'
}

export function useSesion() {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const peticion = new AbortController()

    async function restaurar() {
      try {
        const respuesta = await fetch('/api/auth/me', { signal: peticion.signal })
        if (respuesta.ok) setUsuario(await respuesta.json())
      } catch {
        if (!peticion.signal.aborted) setUsuario(null)
      } finally {
        if (!peticion.signal.aborted) setCargando(false)
      }
    }

    void restaurar()
    return () => peticion.abort()
  }, [])

  async function ingresar(correo: string, clave: string) {
    const respuesta = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, clave }),
    })
    if (respuesta.status === 401) throw new Error('Correo o contraseña incorrectos.')
    if (!respuesta.ok) throw new Error('No se pudo iniciar sesión. Intenta nuevamente.')
    setUsuario(await respuesta.json())
  }

  async function salir() {
    const respuesta = await fetch('/api/auth/logout', { method: 'POST' })
    if (!respuesta.ok) throw new Error('No se pudo cerrar la sesión.')
    setUsuario(null)
  }

  return { usuario, cargando, ingresar, salir }
}
