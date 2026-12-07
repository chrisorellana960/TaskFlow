
import { useEffect, useState } from 'react'
import './App.css'

const CLAVE = 'taskflow_tareas'

function cargarTareas() {
  try {
    const guardadas = localStorage.getItem(CLAVE)
    const datos = guardadas ? JSON.parse(guardadas) : []
    return Array.isArray(datos) ? datos : []
  } catch {
    return []
  }
}

function App() {
  const [tareas, setTareas] = useState(cargarTareas)
  const [pantalla, setPantalla] = useState('inicio')
  const [filtro, setFiltro] = useState('Todas')
  const [seleccionada, setSeleccionada] = useState(null)
  const [formulario, setFormulario] = useState({
    titulo: '',
    descripcion: '',
    tipo: 'Trabajo'
  })

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(tareas))
  }, [tareas])

  const pendientes = tareas.filter(tarea => !tarea.completada).length
  const completadas = tareas.filter(tarea => tarea.completada).length

  const tareasFiltradas = tareas.filter(tarea => {
    if (filtro === 'Pendientes') return !tarea.completada
    if (filtro === 'Completadas') return tarea.completada
    return true
  })

  function agregarTarea(evento) {
    evento.preventDefault()

    const titulo = formulario.titulo.trim()
    const descripcion = formulario.descripcion.trim()

    if (!titulo || !descripcion) return

    const nuevaTarea = {
      id: crypto.randomUUID(),
      titulo,
      descripcion,
      tipo: formulario.tipo,
      completada: false,
      fecha: new Date().toLocaleDateString('es-GT')
    }

    setTareas(actuales => [nuevaTarea, ...actuales])
    setFormulario({
      titulo: '',
      descripcion: '',
      tipo: 'Trabajo'
    })
    setPantalla('inicio')
    setFiltro('Todas')
  }

  function cambiarEstado(id) {
    setTareas(actuales =>
      actuales.map(tarea =>
        tarea.id === id
          ? { ...tarea, completada: !tarea.completada }
          : tarea
      )
    )
  }

  function eliminarTarea(id) {
    if (!window.confirm('¿Deseas eliminar esta tarea?')) return

    setTareas(actuales => actuales.filter(tarea => tarea.id !== id))
    setSeleccionada(null)
  }

  function verDetalle(tarea) {
    setSeleccionada(tarea.id)
    setPantalla('detalle')
  }

  const detalle = tareas.find(tarea => tarea.id === seleccionada)

  return (
    <div className="aplicacion">
      <header className="encabezado">
        <div className="marca">
          <span className="marca-icono">✓</span>
          <div>
            <h1>TaskFlow</h1>
            <p>Organiza tus actividades</p>
          </div>
        </div>
        <span className="etiqueta-proyecto">Mis tareas</span>
      </header>

      <main className="contenido">
        {pantalla === 'inicio' && (
          <>
            <section className="bienvenida">
              <p className="subtitulo">MI ORGANIZADOR PERSONAL</p>
              <h2>Mis tareas</h2>
              <p>Organiza tus pendientes de una manera sencilla.</p>
            </section>

            <section className="resumen">
              <article className="resumen-tarjeta">
                <span className="resumen-icono pendiente">◷</span>
                <strong>{pendientes}</strong>
                <p>Pendientes</p>
              </article>

              <article className="resumen-tarjeta">
                <span className="resumen-icono terminada">✓</span>
                <strong>{completadas}</strong>
                <p>Completadas</p>
              </article>
            </section>

            <div className="seccion-titulo">
              <div>
                <h3>Mis actividades</h3>
                <p>{tareas.length} tareas registradas</p>
              </div>

              <button
                className="boton-principal"
                onClick={() => setPantalla('agregar')}
              >
                + Agregar tarea
              </button>
            </div>

            <div className="filtros">
              {['Todas', 'Pendientes', 'Completadas'].map(opcion => (
                <button
                  key={opcion}
                  className={filtro === opcion ? 'filtro activo' : 'filtro'}
                  onClick={() => setFiltro(opcion)}
                >
                  {opcion}
                </button>
              ))}
            </div>

            {tareasFiltradas.length === 0 ? (
              <div className="estado-vacio">
                <span>☑</span>
                <h3>No hay tareas para mostrar</h3>
                <p>
                  {tareas.length === 0
                    ? 'Agrega tu primera tarea para comenzar.'
                    : 'No hay tareas en esta sección.'}
                </p>
              </div>
            ) : (
              <div className="lista-tareas">
                {tareasFiltradas.map(tarea => (
                  <article className="tarea" key={tarea.id}>
                    <button
                      className={
                        tarea.completada
                          ? 'boton-estado completado'
                          : 'boton-estado'
                      }
                      onClick={() => cambiarEstado(tarea.id)}
                      aria-label={
                        tarea.completada
                          ? 'Marcar como pendiente'
                          : 'Marcar como completada'
                      }
                    >
                      {tarea.completada ? '✓' : ''}
                    </button>

                    <button
                      className="tarea-contenido"
                      onClick={() => verDetalle(tarea)}
                    >
                      <strong className={tarea.completada ? 'tachado' : ''}>
                        {tarea.titulo}
                      </strong>
                      <span>{tarea.descripcion}</span>
                      <small className={`categoria ${tarea.tipo.toLowerCase()}`}>
                        {tarea.tipo}
                      </small>
                    </button>

                    <button
                      className="boton-eliminar"
                      onClick={() => eliminarTarea(tarea.id)}
                      aria-label={`Eliminar ${tarea.titulo}`}
                      title="Eliminar tarea"
                    >
                      ✕
                    </button>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {pantalla === 'agregar' && (
          <section className="panel">
            <button
              className="boton-volver"
              onClick={() => setPantalla('inicio')}
            >
              ← Volver al inicio
            </button>

            <h2>Agregar tarea</h2>
            <p>Completa los datos de tu nueva actividad.</p>

            <form onSubmit={agregarTarea} className="formulario">
              <label htmlFor="titulo">Nombre de la tarea</label>
              <input
                id="titulo"
                type="text"
                placeholder="Ej. Terminar mi proyecto"
                maxLength={80}
                value={formulario.titulo}
                onChange={e =>
                  setFormulario({
                    ...formulario,
                    titulo: e.target.value
                  })
                }
                required
              />

              <label htmlFor="descripcion">Descripción</label>
              <textarea
                id="descripcion"
                placeholder="Escribe lo que necesitas hacer..."
                rows={5}
                maxLength={500}
                value={formulario.descripcion}
                onChange={e =>
                  setFormulario({
                    ...formulario,
                    descripcion: e.target.value
                  })
                }
                required
              />

              <label htmlFor="tipo">Tipo de tarea</label>
              <select
                id="tipo"
                value={formulario.tipo}
                onChange={e =>
                  setFormulario({
                    ...formulario,
                    tipo: e.target.value
                  })
                }
              >
                <option>Trabajo</option>
                <option>Casa</option>
                <option>Negocios</option>
              </select>

              <button className="boton-principal guardar" type="submit">
                Guardar tarea
              </button>
            </form>
          </section>
        )}

        {pantalla === 'detalle' && detalle && (
          <section className="panel">
            <button
              className="boton-volver"
              onClick={() => setPantalla('inicio')}
            >
              ← Volver al inicio
            </button>

            <h2>Detalle de tarea</h2>
            <p>Información de la actividad seleccionada.</p>

            <div className="detalle-caja">
              <span className={`categoria ${detalle.tipo.toLowerCase()}`}>
                {detalle.tipo}
              </span>

              <h3>{detalle.titulo}</h3>
              <p className="descripcion-detalle">{detalle.descripcion}</p>

              <div className="detalle-fila">
                <span>Estado</span>
                <strong>
                  {detalle.completada ? 'Completada' : 'Pendiente'}
                </strong>
              </div>

              <div className="detalle-fila">
                <span>Fecha de registro</span>
                <strong>{detalle.fecha}</strong>
              </div>

              <button
                className="boton-principal guardar"
                onClick={() => cambiarEstado(detalle.id)}
              >
                {detalle.completada
                  ? 'Marcar como pendiente'
                  : 'Marcar como completada'}
              </button>

              <button
                className="boton-peligro"
                onClick={() => eliminarTarea(detalle.id)}
              >
                Eliminar tarea
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="pie">
        TaskFlow · Desarrollo de Aplicaciones Móviles
      </footer>
    </div>
  )
}

export default App
