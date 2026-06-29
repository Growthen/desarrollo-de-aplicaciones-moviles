import { useCallback, useEffect, useMemo, useState } from "react";
import { ObtenerHijos, type StudentResponse } from "../services/Student.service";
import {ObtenerIncixEstudiante,ObtenerIconxTitulo,type IncidentResponse,type IconIncidencia,} from "../services/Incident.service";

export type EstadoFiltro = "TODAS" | "NO_LEIDA" | "LEIDA";
export type TipoFiltro = "TODOS" | IconIncidencia;

export type FiltrosIncidencia = {
  estado: EstadoFiltro;
  tipo: TipoFiltro;
  profesor: string | null;
  clase: string | null;
  mes: string | null; // formato "YYYY-MM"
};

const FILTROS_INICIALES: FiltrosIncidencia = {
  estado: "TODAS",
  tipo: "TODOS",
  profesor: null,
  clase: null,
  mes: null,
};

export function useHijosScreen() {
  const [hijos, setHijos] = useState<StudentResponse[]>([]);
  const [cargandoHijos, setCargandoHijos] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [hijoSeleccionado, setHijoSeleccionado] = useState<StudentResponse | null>(null);

  const [incidencias, setIncidencias] = useState<IncidentResponse[]>([]);
  const [cargandoIncidencias, setCargandoIncidencias] = useState(false);

  const [filtros, setFiltros] = useState<FiltrosIncidencia>(FILTROS_INICIALES);
  const [busquedaHijo, setBusquedaHijo] = useState("");

  // ─── Carga inicial de hijos ───────────────────────────────────────────────
  useEffect(() => {
    ObtenerHijos()
      .then(setHijos)
      .finally(() => setCargandoHijos(false));
  }, []);

  // ─── Carga de incidencias al cambiar hijo ─────────────────────────────────
  useEffect(() => {
    if (!hijoSeleccionado) return;
    setCargandoIncidencias(true);
    setIncidencias([]);
    ObtenerIncixEstudiante(hijoSeleccionado.id)
      .then(setIncidencias)
      .finally(() => setCargandoIncidencias(false));
  }, [hijoSeleccionado]);

  const selectHijo = useCallback((hijo: StudentResponse) => {
    setHijoSeleccionado(hijo);
    setModalVisible(false);
    setBusquedaHijo("");
    setFiltros(FILTROS_INICIALES);
  }, []);

  // ─── Opciones únicas para los filtros (derivan de los datos reales) ────────
  const profesoresDisponibles = useMemo(
    () => [...new Set(incidencias.map((i) => i.teacherName))].sort(),
    [incidencias]
  );

  const clasesDisponibles = useMemo(
    () => [...new Set(incidencias.map((i) => i.className))].sort(),
    [incidencias]
  );

  // Meses presentes en las incidencias, ordenados de más reciente a más antiguo
  const mesesDisponibles = useMemo(() => {
    const set = new Set(
      incidencias.map((i) => i.incidentDate.substring(0, 7)) // "YYYY-MM"
    );
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [incidencias]);

  // ─── Filtrado (todo en cliente) ───────────────────────────────────────────
  const incidenciasFiltradas = useMemo(() => {
    return incidencias.filter((i) => {
      if (filtros.estado !== "TODAS" && i.status !== filtros.estado) return false;
      if (filtros.profesor && i.teacherName !== filtros.profesor) return false;
      if (filtros.clase && i.className !== filtros.clase) return false;
      if (filtros.mes && !i.incidentDate.startsWith(filtros.mes)) return false;
      if (filtros.tipo !== "TODOS" && ObtenerIconxTitulo(i.title).icon !== filtros.tipo)
        return false;
      return true;
    });
  }, [incidencias, filtros]);

  // ─── Contadores ───────────────────────────────────────────────────────────
  const contadores = useMemo(
    () => ({
      total: incidencias.length,
      leidas: incidencias.filter((i) => i.status === "LEIDA").length,
      noLeidas: incidencias.filter((i) => i.status === "NO_LEIDA").length,
    }),
    [incidencias]
  );

  // ─── Hijos filtrados para el buscador del modal ───────────────────────────
  const hijosFiltrados = useMemo(() => {
    if (!busquedaHijo.trim()) return hijos;
    const q = busquedaHijo.toLowerCase();
    return hijos.filter(
      (h) =>
        `${h.firstName} ${h.lastName}`.toLowerCase().includes(q) ||
        h.dni.includes(q)
    );
  }, [hijos, busquedaHijo]);

  const resetFiltros = useCallback(() => setFiltros(FILTROS_INICIALES), []);

  const hayFiltrosActivos = useMemo(
    () =>
      filtros.estado !== "TODAS" ||
      filtros.tipo !== "TODOS" ||
      filtros.profesor !== null ||
      filtros.clase !== null ||
      filtros.mes !== null,
    [filtros]
  );

  return {
    // Modal hijos
    hijos: hijosFiltrados,
    cargandoHijos,
    modalVisible,
    setModalVisible,
    busquedaHijo,
    setBusquedaHijo,
    hijoSeleccionado,
    selectHijo,
    // Incidencias
    incidenciasFiltradas,
    cargandoIncidencias,
    contadores,
    // Filtros
    filtros,
    setFiltros,
    resetFiltros,
    hayFiltrosActivos,
    profesoresDisponibles,
    clasesDisponibles,
    mesesDisponibles,
  };
}