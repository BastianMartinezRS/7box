import React, { useEffect, useState } from 'react';
import {
  changeUserRoleRequest,
  deleteAdminUsuarioRequest,
  getAdminUsuariosRequest,
  importTmdbBatchRequest,
  importTmdbMovieRequest,
  searchTmdbMoviesRequest,
} from '../services/api';
import { handlePosterError } from '../utils/movieHelpers';

export default function AdminPanel({
  usuarioActual,
  peliculas,
  onNuevaPelicula,
  onSolicitarEdicion,
  onEliminarPelicula,
  onAbrirDetalles,
  onRecargarPeliculas,
  onNotify,
}) {
  const [tab, setTab] = useState('peliculas');
  const [busqueda, setBusqueda] = useState('');
  const [confirmandoId, setConfirmandoId] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);
  const [error, setError] = useState('');

  const [tmdbQuery, setTmdbQuery] = useState('');
  const [tmdbResultados, setTmdbResultados] = useState([]);
  const [buscandoTmdb, setBuscandoTmdb] = useState(false);
  const [importandoTmdbId, setImportandoTmdbId] = useState(null);
  const [importandoLote, setImportandoLote] = useState(false);

  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);
  const [confirmandoUsuarioId, setConfirmandoUsuarioId] = useState(null);

  useEffect(() => {
    if (tab !== 'usuarios') return;
    let activo = true;
    getAdminUsuariosRequest()
      .then((data) => {
        if (activo) {
          setUsuarios(Array.isArray(data) ? data : []);
          setCargandoUsuarios(false);
        }
      })
      .catch((err) => {
        if (activo) {
          setError(err.message || 'No se pudieron cargar los usuarios.');
          setCargandoUsuarios(false);
        }
      });
    return () => {
      activo = false;
    };
  }, [tab]);

  const peliculasFiltradas = peliculas.filter((p) =>
    p.titulo.toLowerCase().includes(busqueda.toLowerCase())
  );

  const handleConfirmarEliminar = async (id) => {
    setError('');
    setEliminandoId(id);
    try {
      await onEliminarPelicula(id);
      setConfirmandoId(null);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar la película.');
    } finally {
      setEliminandoId(null);
    }
  };

  const handleCambiarRol = async (usuario) => {
    setError('');
    const nuevoRol = usuario.esAdmin ? 'ROLE_USER' : 'ROLE_ADMIN';
    try {
      const actualizado = await changeUserRoleRequest(usuario.id, nuevoRol);
      setUsuarios((prev) => prev.map((u) => (u.id === usuario.id ? actualizado : u)));
      onNotify?.(`Rol de "${usuario.username}" actualizado a ${actualizado.esAdmin ? 'ADMIN' : 'USER'}.`);
    } catch (err) {
      setError(err.message || 'No se pudo cambiar el rol.');
    }
  };

  const handleEliminarUsuario = async (usuario) => {
    setError('');
    try {
      await deleteAdminUsuarioRequest(usuario.id);
      setUsuarios((prev) => prev.filter((u) => u.id !== usuario.id));
      setConfirmandoUsuarioId(null);
      onNotify?.(`Usuario "${usuario.username}" eliminado.`);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el usuario.');
    }
  };

  const handleBuscarTmdb = async (e) => {
    e.preventDefault();
    const q = tmdbQuery.trim();
    if (!q) return;
    setError('');
    setBuscandoTmdb(true);
    try {
      const results = await searchTmdbMoviesRequest(q);
      setTmdbResultados(Array.isArray(results) ? results : []);
    } catch (err) {
      setError(err.message || 'No se pudo buscar en TMDB.');
    } finally {
      setBuscandoTmdb(false);
    }
  };

  const handleImportarTmdb = async (item) => {
    setError('');
    setImportandoTmdbId(item.tmdbId);
    try {
      const creada = await importTmdbMovieRequest(item.tmdbId);
      setTmdbResultados((prev) =>
        prev.map((r) => (r.tmdbId === item.tmdbId ? { ...r, yaEnCatalogo: true } : r))
      );
      await onRecargarPeliculas?.();
      onNotify?.(`"${creada.titulo}" importada desde TMDB.`);
    } catch (err) {
      setError(err.message || 'No se pudo importar la película desde TMDB.');
    } finally {
      setImportandoTmdbId(null);
    }
  };

  const handleImportarLoteTmdb = async () => {
    setError('');
    setImportandoLote(true);
    try {
      const res = await importTmdbBatchRequest(2);
      await onRecargarPeliculas?.();
      onNotify?.(`TMDB: ${res.importadas} películas importadas (total catálogo: ${res.totalCatalogo}).`);
    } catch (err) {
      setError(err.message || 'No se pudo importar el catálogo desde TMDB.');
    } finally {
      setImportandoLote(false);
    }
  };

  return (
    <div className="container-fluid py-4 px-2 px-sm-3 px-md-4 mb-5">
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4 border-bottom border-secondary pb-3">
        <div>
          <span className="badge bg-success text-dark fw-bold mb-1">SOLO ADMINISTRADOR</span>
          <h3 className="fw-bold mb-0">
            <i className="bi bi-shield-lock-fill text-primary me-2"></i>
            Panel de Administración
          </h3>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className={`btn btn-sm ${tab === 'peliculas' ? 'btn-success text-dark fw-bold' : 'btn-outline-light'}`}
            onClick={() => { setTab('peliculas'); setError(''); }}
          >
            <i className="bi bi-film me-1"></i> Catálogo ({peliculas.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'usuarios' ? 'btn-success text-dark fw-bold' : 'btn-outline-light'}`}
            onClick={() => { setTab('usuarios'); setError(''); setCargandoUsuarios(true); }}
          >
            <i className="bi bi-people-fill me-1"></i> Usuarios
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-7box-error py-2 px-3 small mb-3 d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-circle-fill"></i>
          <span>{error}</span>
        </div>
      )}

      {tab === 'peliculas' ? (
        <>
          <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center justify-content-between gap-2 mb-3">
            <input
              type="text"
              className="form-control form-control-sm bg-dark text-white border-secondary"
              style={{ maxWidth: '280px' }}
              placeholder="Filtrar película por título..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-info fw-bold d-flex align-items-center justify-content-center gap-1"
                disabled={importandoLote}
                onClick={handleImportarLoteTmdb}
              >
                <i className="bi bi-cloud-download-fill"></i>
                {importandoLote ? 'Importando TMDB...' : 'Importar populares TMDB'}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-success fw-bold d-flex align-items-center justify-content-center gap-1"
                onClick={onNuevaPelicula}
              >
                <i className="bi bi-plus-lg"></i> Nueva Película
              </button>
            </div>
          </div>

          <div className="p-3 rounded-3 border border-secondary bg-dark mb-3">
            <form className="d-flex flex-column flex-sm-row gap-2 align-items-stretch align-items-sm-center" onSubmit={handleBuscarTmdb}>
              <span className="small fw-bold text-info text-nowrap">
                <i className="bi bi-film me-1"></i>Buscar en TMDB:
              </span>
              <input
                type="text"
                className="form-control form-control-sm bg-black text-white border-secondary"
                placeholder="Ej: Interstellar, Matrix, El Padrino..."
                value={tmdbQuery}
                onChange={(e) => setTmdbQuery(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-sm btn-info text-dark fw-bold text-nowrap"
                disabled={buscandoTmdb || !tmdbQuery.trim()}
              >
                {buscandoTmdb ? 'Buscando...' : 'Buscar en TMDB'}
              </button>
              {tmdbResultados.length > 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary text-nowrap"
                  onClick={() => setTmdbResultados([])}
                >
                  Ocultar
                </button>
              )}
            </form>

            {tmdbResultados.length > 0 && (
              <div className="row g-2 mt-2">
                {tmdbResultados.map((item) => (
                  <div key={item.tmdbId} className="col-12 col-md-6 col-xl-4">
                    <div className="d-flex gap-2 p-2 rounded border border-secondary bg-black align-items-center h-100">
                      <img
                        src={item.imagen}
                        alt={item.titulo}
                        className="rounded"
                        style={{ width: '48px', height: '72px', objectFit: 'cover' }}
                        onError={handlePosterError}
                      />
                      <div className="flex-grow-1 overflow-hidden">
                        <div className="fw-bold small text-truncate" title={item.titulo}>
                          {item.titulo}
                        </div>
                        <div className="extra-small text-muted">
                          {item.fecha || 'Sin fecha'} · ★ {item.nota ?? 'N/A'}
                        </div>
                        <div className="extra-small text-secondary text-truncate">
                          {item.sinopsis || 'Sin sinopsis'}
                        </div>
                      </div>
                      {item.yaEnCatalogo ? (
                        <span className="badge bg-success text-dark">En catálogo</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success text-nowrap"
                          disabled={importandoTmdbId === item.tmdbId}
                          onClick={() => handleImportarTmdb(item)}
                        >
                          {importandoTmdbId === item.tmdbId ? '...' : 'Agregar'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="table-responsive rounded-3 border border-secondary bg-dark">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead>
                <tr className="text-secondary small">
                  <th>Póster</th>
                  <th>Título</th>
                  <th className="d-none d-md-table-cell">Director</th>
                  <th>Nota</th>
                  <th className="d-none d-lg-table-cell">Duración</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {peliculasFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No se encontraron películas en el catálogo.
                    </td>
                  </tr>
                ) : (
                  peliculasFiltradas.map((peli) => (
                    <tr key={peli.id}>
                      <td>
                        <img
                          src={peli.imagen}
                          alt={peli.titulo}
                          className="rounded cursor-pointer"
                          style={{ width: '42px', height: '60px', objectFit: 'cover' }}
                          onError={handlePosterError}
                          onClick={() => onAbrirDetalles(peli.id)}
                        />
                      </td>
                      <td className="fw-semibold">{peli.titulo}</td>
                      <td className="text-muted small d-none d-md-table-cell">{peli.director || 'Desconocido'}</td>
                      <td>
                        <span className="badge bg-warning text-dark">
                          <i className="bi bi-star-fill me-1"></i>
                          {peli.nota ?? peli.rating ?? 'N/A'}
                        </span>
                      </td>
                      <td className="text-muted small d-none d-lg-table-cell">{peli.duracion || 'N/A'}</td>
                      <td className="text-end">
                        <div className="d-inline-flex flex-wrap justify-content-end gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-info"
                            onClick={() => onSolicitarEdicion(peli)}
                          >
                            <i className="bi bi-pencil-square"></i> <span className="d-none d-sm-inline">Editar</span>
                          </button>

                          {confirmandoId === peli.id ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-danger fw-bold"
                                disabled={eliminandoId === peli.id}
                                onClick={() => handleConfirmarEliminar(peli.id)}
                              >
                                {eliminandoId === peli.id ? '...' : 'Confirmar'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => setConfirmandoId(null)}
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => setConfirmandoId(peli.id)}
                            >
                              <i className="bi bi-trash-fill"></i> <span className="d-none d-sm-inline">Eliminar</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="table-responsive rounded-3 border border-secondary bg-dark">
          <table className="table table-dark table-hover align-middle mb-0">
            <thead>
              <tr className="text-secondary small">
                <th className="d-none d-sm-table-cell">ID</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargandoUsuarios ? (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-4">
                    Cargando usuarios...
                  </td>
                </tr>
              ) : usuarios.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-4">
                    No hay usuarios registrados.
                  </td>
                </tr>
              ) : (
                usuarios.map((u) => {
                  const esProtegido =
                    u.username.toLowerCase() === 'admin' ||
                    u.username.toLowerCase() === (usuarioActual?.nombre || '').toLowerCase();

                  return (
                    <tr key={u.id}>
                      <td className="text-muted small d-none d-sm-table-cell">#{u.id}</td>
                      <td className="fw-semibold">
                        {u.username}
                        {u.username.toLowerCase() === (usuarioActual?.nombre || '').toLowerCase() && (
                          <span className="badge bg-secondary ms-2 extra-small">Tú</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${u.esAdmin ? 'bg-success text-dark' : 'bg-info text-dark'}`}>
                          {u.esAdmin ? 'ADMIN' : 'USER'}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex flex-wrap justify-content-end gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning"
                            disabled={esProtegido}
                            onClick={() => handleCambiarRol(u)}
                          >
                            {u.esAdmin ? 'Pasar a USER' : 'Hacer ADMIN'}
                          </button>

                          {confirmandoUsuarioId === u.id ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-danger fw-bold"
                                onClick={() => handleEliminarUsuario(u)}
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => setConfirmandoUsuarioId(null)}
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              disabled={esProtegido}
                              onClick={() => setConfirmandoUsuarioId(u.id)}
                            >
                              <i className="bi bi-trash-fill"></i> <span className="d-none d-sm-inline">Eliminar</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
