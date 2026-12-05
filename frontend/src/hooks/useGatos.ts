import { useEffect, useState } from 'react'
import type { Gato } from '../data/gatos'

type EstadoCatalogo =
  | { estado: 'cargando' }
  | { estado: 'listo'; gatos: Gato[] }
  | { estado: 'error' }

export function useGatos(revision = 0): EstadoCatalogo {
  const [catalogo, setCatalogo] = useState<EstadoCatalogo>({ estado: 'cargando' })

  useEffect(() => {
    const peticion = new AbortController()

    async function cargar() {
      try {
        const respuesta = await fetch('/api/gatos', { signal: peticion.signal })
        if (!respuesta.ok) throw new Error('No se pudo cargar el catálogo.')
        const gatos: Gato[] = await respuesta.json()
        setCatalogo({ estado: 'listo', gatos })
      } catch {
        if (!peticion.signal.aborted) setCatalogo({ estado: 'error' })
      }
    }

    void cargar()
    return () => peticion.abort()
  }, [revision])

  return catalogo
}
