import { Link, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import Navbar from './components/organisms/Navbar'
import Adopciones from './pages/Adopciones'
import Administracion from './pages/Administracion'
import Contacto from './pages/Contacto'
import DetalleGato from './pages/DetalleGato'
import Servicios from './pages/Servicios'
import IniciarSesion from './pages/IniciarSesion'
import { useSesion } from './hooks/useSesion'

function App() {
  const { usuario, cargando, ingresar, salir } = useSesion()

  return (
    <>
      <header><Navbar usuario={usuario} cargando={cargando} salir={salir} /></header>

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <section className="hero-inicio">
                <div className="hero-contenido container">
                  <p className="hero-etiqueta">Adopción responsable</p>

                  <h1>PawCats</h1>

                  <p className="hero-texto">
                    Encontramos hogares llenos de cariño para gatitos
                    rescatados.
                  </p>

                  <Link to="/adopciones" className="btn btn-primary btn-lg">
                    Conocer gatitos
                  </Link>
                </div>
              </section>
            }
          />

          <Route
            path="/adopciones"
            element={
              <div className="container py-5">
                <Adopciones />
              </div>
            }
          />

          <Route
            path="/adopciones/:id"
            element={
              <div className="container py-5">
                <DetalleGato />
              </div>
            }
          />

          <Route
            path="/servicios"
            element={
              <div className="container py-5">
                <Servicios />
              </div>
            }
          />

          <Route
            path="/iniciar-sesion"
            element={
              <div className="container py-5">
                <IniciarSesion usuario={usuario} cargando={cargando} ingresar={ingresar} />
              </div>
            }
          />

          <Route
            path="/administracion"
            element={
              <div className="container py-5">
                {cargando ? <p role="status">Comprobando sesión…</p>
                  : !usuario ? <Navigate to="/iniciar-sesion" replace />
                  : usuario.role === 'admin' ? <Administracion />
                  : <p role="alert">El panel requiere una cuenta de administrador.</p>}
              </div>
            }
          />
          <Route
            path="/contacto"
            element={
              <div className="container py-5">
                <Contacto />
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="border-top py-4">
        <div className="container d-flex flex-wrap justify-content-between gap-2">
          <span>PawCats · Adopción responsable</span>
          <Link to="/contacto">Contacto</Link>
        </div>
      </footer>
    </>
  )
}

export default App