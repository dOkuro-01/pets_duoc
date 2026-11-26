import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const claves = { admin: randomBytes(18).toString('hex'), adoptante: randomBytes(18).toString('hex') }
const backend = fileURLToPath(new URL('../backend/', import.meta.url))
const perfil = {
  nombre: 'Ficha de prueba',
  descripcion: 'Perfil temporal para comprobar las operaciones del catálogo.',
  edad: '6 meses',
  sexo: 'Hembra',
  imagen: 'img/nube.jfif',
}
const contacto = {
  nombre: 'Persona de prueba',
  telefono: '+56 9 0000 0000',
  correo: 'contacto@petsduoc.test',
  vivienda: 'casa',
}

async function iniciarApi() {
  const api = spawn('java', [
    '-jar', 'target/pets-duoc-api-1.5.2.jar', '--spring.profiles.active=local', '--server.port=0',
  ], {
    cwd: backend,
    windowsHide: true,
    env: {
      ...process.env,
      PETS_DEMO_ADMIN_PASSWORD: claves.admin,
      PETS_DEMO_ADOPTER_PASSWORD: claves.adoptante,
    },
  })
  let salida = ''
  let puerto
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('La API no inició.\n' + salida)), 20_000)
      api.once('error', error => { clearTimeout(timer); reject(error) })
      api.once('exit', code => {
        clearTimeout(timer)
        reject(new Error('La API terminó con código ' + code + '.\n' + salida))
      })
      api.stderr.on('data', chunk => { salida += chunk })
      api.stdout.on('data', chunk => {
        salida += chunk
        puerto ??= salida.match(/Tomcat started on port (\d+)/)?.[1]
        if (puerto) {
          clearTimeout(timer)
          resolve()
        }
      })
    })
    return { api, origen: 'http://127.0.0.1:' + puerto }
  } catch (error) {
    api.kill()
    throw error
  }
}

test('catálogo, CRUD, roles, sesión y solicitudes de pets_duoc', async t => {
  const { api, origen } = await iniciarApi()
  t.after(async () => {
    if (api.exitCode !== null || api.signalCode !== null) return
    const cerrado = once(api, 'exit')
    api.kill()
    await cerrado
  })

  async function llamar(ruta, codigo, { method = 'GET', body, cookie, desde = origen } = {}) {
    const respuesta = await fetch(origen + '/api' + ruta, {
      method,
      headers: {
        ...(method !== 'GET' && { Origin: desde }),
        ...(body && { 'Content-Type': 'application/json' }),
        ...(cookie && { Cookie: cookie }),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    const raw = await respuesta.text()
    assert.equal(respuesta.status, codigo, method + ' ' + ruta + ' ' + raw)
    return { datos: raw ? JSON.parse(raw) : null, cookie: respuesta.headers.get('set-cookie') }
  }

  async function ingresar(correo, clave, rol) {
    const sesion = await llamar('/auth/login', 200, { method: 'POST', body: { correo, clave } })
    assert.equal(sesion.datos.role, rol)
    assert.match(sesion.cookie, /HttpOnly/i)
    assert.match(sesion.cookie, /SameSite=Lax/i)
    const cookie = sesion.cookie.split(';')[0]
    assert.equal(cookie.split('.').length, 3)
    return cookie
  }

  const inicial = await llamar('/gatos', 200)
  assert.deepEqual(inicial.datos.map(gato => gato.nombre), ['Luna', 'Simón', 'Mila', 'Tomás'])
  await llamar('/auth/me', 401)
  await llamar('/gatos', 401, { method: 'POST', body: perfil })
  await llamar('/auth/login', 401, { method: 'POST', body: { correo: 'admin@duoc.cl', clave: 'incorrecta' } })

  const adoptante = await ingresar('adoptante@petsduoc.test', claves.adoptante, 'adopter')
  await llamar('/gatos', 403, { method: 'POST', body: perfil, cookie: adoptante })

  const admin = await ingresar('admin@duoc.cl', claves.admin, 'admin')
  assert.equal((await llamar('/auth/me', 200, { cookie: admin })).datos.role, 'admin')
  await llamar('/auth/me', 401, { cookie: admin.replace(/\.[^.]+\./, '.e30.') })
  await llamar('/gatos', 403, { method: 'POST', body: perfil, cookie: admin, desde: 'https://example.invalid' })
  await llamar('/gatos', 400, { method: 'POST', body: { ...perfil, sexo: 'incorrecto' }, cookie: admin })

  const { datos: ficha } = await llamar('/gatos', 201, { method: 'POST', body: perfil, cookie: admin })
  const ruta = '/gatos/' + ficha.id
  await llamar(ruta, 403, { method: 'PUT', body: perfil, cookie: adoptante })
  await llamar(ruta, 403, { method: 'DELETE', cookie: adoptante })
  await llamar(ruta, 200, { method: 'PUT', body: { ...perfil, edad: '7 meses' }, cookie: admin })
  const editada = (await llamar('/gatos', 200)).datos.find(gato => gato.id === ficha.id)
  assert.equal(editada.edad, '7 meses')
  await llamar(ruta, 204, { method: 'DELETE', cookie: admin })
  await llamar(ruta, 404, { method: 'DELETE', cookie: admin })
  assert.equal((await llamar('/gatos', 200)).datos.some(gato => gato.id === ficha.id), false)

  const invalida = await llamar('/solicitudes', 400, { method: 'POST', body: { ...contacto, correo: 'incorrecto' } })
  assert.ok(invalida.datos.detail)
  const comprobante = await llamar('/solicitudes', 201, { method: 'POST', body: contacto })
  assert.ok(Number.isInteger(comprobante.datos.id) && comprobante.datos.id > 0)

  await llamar('/auth/logout', 204, { method: 'POST', cookie: admin })
  await llamar('/auth/me', 401, { cookie: admin })
})
