import { useEffect, useState } from 'react';

import {
    History,
    CalendarDays,
    Clock3,
    UserRound,
    FileText,
    CheckCircle2,
    XCircle,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    ClipboardList,
    Search
} from 'lucide-react';

import { obtenerCitas } from '../../services/citaService';
import { obtenerAtenciones } from '../../services/atencionService';

import PanelProfesional from '../../components/profesional/PanelProfesional';

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

const formatearFecha = (fecha) => {
    if (!fecha) return 'Fecha no disponible';

    const [anio, mes, dia] = String(fecha).slice(0, 10).split('-');

    return `${dia}/${mes}/${anio}`;
};

const formatearHora = (hora) => {
    if (!hora) return 'Hora no disponible';

    return String(hora).slice(0, 5);
};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

function HistorialProfesional() {

    const [atenciones, setAtenciones] = useState([]);
    const [citas, setCitas] = useState([]);

    const [busqueda, setBusqueda] = useState('');
    const [filtroAsistencia, setFiltroAsistencia] = useState('todas');

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // ==========================================
    // CARGAR HISTORIAL
    // ==========================================

    const cargarHistorial = async () => {

        try {

            setCargando(true);
            setError('');

            const [respuestaCitas, respuestaAtenciones] =
                await Promise.all([
                    obtenerCitas(),
                    obtenerAtenciones()
                ]);

            const listaCitas = Array.isArray(respuestaCitas)
                ? respuestaCitas
                : respuestaCitas?.citas || [];

            const listaAtenciones = Array.isArray(respuestaAtenciones)
                ? respuestaAtenciones
                : respuestaAtenciones?.atenciones || [];

            setCitas(listaCitas);
            setAtenciones(listaAtenciones);

        } catch (error) {

            console.error('Error al cargar el historial:', error);

            setError(
                error.message || 'No fue posible cargar el historial de atenciones.'
            );

        } finally {

            setCargando(false);

        }
    };

    useEffect(() => {
        cargarHistorial();
    }, []);

    // ==========================================
    // RELACIONAR ATENCIONES CON SUS CITAS
    // ==========================================

    const historialCompleto = atenciones.map((atencion) => {

        const cita = citas.find(
            (item) =>
                Number(item.id_cita) === Number(atencion.id_cita)
        );

        return {
            ...atencion,
            nombre_estudiante: cita?.nombre_estudiante || 'Estudiante no disponible',
            fecha: cita?.fecha || null,
            hora_inicio: cita?.hora_inicio || null,
            motivo_consulta: cita?.motivo_consulta || ''
        };

    });

    // ==========================================
    // FILTRAR HISTORIAL
    // ==========================================

    const historialFiltrado = historialCompleto.filter((atencion) => {

        const textoBusqueda = busqueda.toLowerCase().trim();

        const coincideBusqueda =
            atencion.nombre_estudiante?.toLowerCase().includes(textoBusqueda) ||
            atencion.diagnostico?.toLowerCase().includes(textoBusqueda) ||
            atencion.notas_evolucion?.toLowerCase().includes(textoBusqueda);

        const coincideAsistencia =
            filtroAsistencia === 'todas' ||
            atencion.asistencia === filtroAsistencia;

        return coincideBusqueda && coincideAsistencia;

    });

    // ==========================================
    // INTERFAZ
    // ==========================================

    return (

        <PanelProfesional titulo="Historial de atenciones">

            <main className="w-full px-[38px] pt-[34px] pb-[45px] text-[#092C4C] max-md:px-[22px] max-md:pt-[27px] max-md:pb-[35px] max-sm:px-[15px] max-sm:pt-[22px] max-sm:pb-[30px]">

                {/* ENCABEZADO */}

                <section className="relative mb-7 flex items-center justify-between gap-6 overflow-hidden rounded-[20px] border border-[#075B70]/30 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-md:items-start max-sm:flex-col max-sm:gap-[17px] max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-[#A8D94F]/35 bg-white/10 px-3 py-1 text-[10px] font-extrabold tracking-[1.7px] text-[#EEF7F3] uppercase">
                            <span className="h-2 w-2 rounded-full bg-[#A8D94F]" />
                            REGISTROS DE ATENCIÓN
                        </span>

                        <h1 className="m-0 text-[29px] leading-tight font-bold tracking-tight text-white max-sm:text-[24px]">
                            Historial de atenciones
                        </h1>

                        <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.65] text-[#F3F9FC]/90">
                            Consulta las atenciones realizadas y revisa
                            la información registrada en cada una.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-[9px] rounded-[11px] border border-[#A8D94F]/50 bg-[#092C4C]/75 px-[18px] py-[11px] text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition-all duration-200 hover:bg-[#087F65] disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full"
                        onClick={cargarHistorial}
                        disabled={cargando}
                    >
                        <RefreshCw size={16} className="text-[#A8D94F]" />
                        Actualizar
                    </button>

                </section>

                {/* CONTADOR + BUSCADOR + FILTRO */}

                <section className="mb-[26px] flex flex-wrap items-center gap-3.5 rounded-[16px] border border-[#DCE8EF] bg-gradient-to-r from-[#F3F9FC] via-white to-[#E3F4EE]/55 p-4 shadow-[0_6px_18px_rgba(9,44,76,0.04)] max-sm:flex-col max-sm:items-stretch">

                    <div className="flex items-center gap-3 rounded-[12px] border border-[#087F65]/25 bg-white px-4 py-2.5 shadow-2xs">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#087F65] to-[#075B70] text-[#A8D94F]">
                            <ClipboardList size={20} />
                        </div>
                        <div>
                            <span className="block text-[11px] font-semibold text-[#075B70]">
                                Total registradas
                            </span>
                            <strong className="text-[21px] leading-tight font-extrabold text-[#087F65]">
                                {atenciones.length}
                            </strong>
                        </div>
                    </div>

                    <div className="flex min-w-[240px] flex-1 items-center gap-[11px] rounded-[12px] border border-[#DCE8EF] bg-white px-[15px] text-[#075B70] transition-all duration-200 focus-within:border-[#087F65] focus-within:ring-3 focus-within:ring-[#64C9E8]/25 max-sm:min-w-0">

                        <Search size={18} className="shrink-0 text-[#087F65]" />

                        <input
                            type="text"
                            placeholder="Buscar por estudiante o información..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="h-[44px] w-full border-0 bg-transparent text-[13px] text-[#092C4C] outline-none placeholder:text-[#075B70]/55"
                        />

                    </div>

                    <select
                        value={filtroAsistencia}
                        onChange={(e) => setFiltroAsistencia(e.target.value)}
                        className="h-[46px] min-w-[195px] cursor-pointer rounded-[12px] border border-[#DCE8EF] bg-white px-[13px] text-[13px] font-semibold text-[#092C4C] outline-none transition-all duration-200 focus:border-[#075B70] focus:ring-3 focus:ring-[#64C9E8]/25 max-sm:w-full"
                    >
                        <option value="todas">
                            Todas las asistencias
                        </option>

                        <option value="asistida">
                            Asistió
                        </option>

                        <option value="no_asistida">
                            No asistió
                        </option>

                    </select>

                </section>

                {/* ERROR */}

                {error && (

                    <div className="mb-[22px] flex items-center gap-[11px] rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-[17px] py-[15px] text-[13px] text-[#B91C1C]">

                        <AlertCircle size={19} className="shrink-0" />

                        <span className="flex-1">{error}</span>

                        <button
                            type="button"
                            onClick={cargarHistorial}
                            className="cursor-pointer rounded-[8px] border border-[#FECACA] bg-white px-3 py-[7px] font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2]"
                        >
                            Reintentar
                        </button>

                    </div>

                )}

                {/* CARGANDO */}

                {cargando ? (

                    <div className="flex min-h-[240px] flex-col items-center justify-center gap-[14px] rounded-[16px] border border-[#DCE8EF] bg-white text-[#092C4C] shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <LoaderCircle size={32} className="animate-spin text-[#087F65]" />

                        <p className="text-[13px] text-[#075B70]">
                            Cargando historial de atenciones...
                        </p>

                    </div>

                ) : (

                    <>

                        {/* LISTADO */}

                        <section className="overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-white shadow-[0_8px_24px_rgba(9,44,76,0.06)]">

                            <div className="flex items-center justify-between gap-[15px] border-b border-[#DCE8EF] bg-gradient-to-r from-[#E2F3F8]/70 via-[#F3F9FC] to-[#E3F4EE]/50 px-6 py-[20px] max-sm:p-[17px]">

                                <div className="flex items-center gap-[11px] text-[#092C4C]">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#092C4C] text-[#A8D94F] shadow-2xs">
                                        <History size={18} />
                                    </span>

                                    <h2 className="m-0 text-[16px] font-bold text-[#092C4C] max-sm:text-[14px]">
                                        Registros anteriores
                                    </h2>
                                </div>

                                <span className="rounded-full bg-[#087F65] px-3 py-1 text-[12px] font-bold text-white shadow-2xs">
                                    {historialFiltrado.length} registros
                                </span>

                            </div>

                            {historialFiltrado.length === 0 ? (

                                <div className="flex min-h-[270px] flex-col items-center justify-center p-[30px] text-center">

                                    <div className="mb-[17px] flex h-[65px] w-[65px] items-center justify-center rounded-full bg-[#E3F4EE] text-[#087F65]">
                                        <FileText size={30} />
                                    </div>

                                    <h3 className="m-0 mb-2 text-[15px] font-bold text-[#092C4C]">
                                        No se encontraron atenciones
                                    </h3>

                                    <p className="m-0 max-w-[380px] text-[12px] leading-[1.6] text-[#075B70]">
                                        {atenciones.length === 0
                                            ? 'Cuando registres una atención, aparecerá aquí.'
                                            : 'Intenta cambiar el texto de búsqueda o el filtro seleccionado.'
                                        }
                                    </p>

                                </div>

                            ) : (

                                <div className="flex flex-col">

                                    {historialFiltrado.map((atencion) => (

                                        <article
                                            className="group border-b border-[#DCE8EF] border-l-4 border-l-transparent px-[25px] py-[23px] transition-all duration-200 last:border-b-0 hover:border-l-[#087F65] hover:bg-[#F3F9FC]/55 max-sm:px-4 max-sm:py-[19px]"
                                            key={atencion.id_atencion}
                                        >

                                            {/* INFORMACIÓN PRINCIPAL */}

                                            <div className="mb-[18px] flex items-center justify-between gap-[15px] max-sm:items-start">

                                                <div className="flex items-center gap-[13px]">

                                                    <div className="flex h-[43px] w-[43px] shrink-0 items-center justify-center rounded-full bg-[#E2F3F8] text-[#075B70] ring-1 ring-[#64C9E8]/40">
                                                        <UserRound size={21} />
                                                    </div>

                                                    <div>

                                                        <h3 className="m-0 mb-1 text-[14px] font-bold text-[#092C4C]">
                                                            {atencion.nombre_estudiante}
                                                        </h3>

                                                        <span className="text-[11px] font-semibold text-[#087F65]">
                                                            Atención #{atencion.id_atencion}
                                                        </span>

                                                    </div>

                                                </div>

                                                <span
                                                    className={`inline-flex items-center gap-[6px] rounded-[20px] px-[12px] py-[7px] text-[11px] font-bold whitespace-nowrap ${
                                                        atencion.asistencia === 'asistida'
                                                            ? 'bg-[#E3F4EE] text-[#087F65] ring-1 ring-[#087F65]/30'
                                                            : 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]'
                                                    }`}
                                                >

                                                    {atencion.asistencia === 'asistida'
                                                        ? <CheckCircle2 size={15} />
                                                        : <XCircle size={15} />
                                                    }

                                                    {atencion.asistencia === 'asistida'
                                                        ? 'Asistió'
                                                        : 'No asistió'
                                                    }

                                                </span>

                                            </div>

                                            {/* FECHA Y HORA */}

                                            <div className="mb-[18px] flex flex-wrap gap-[22px] rounded-[11px] border border-[#DCE8EF] bg-[#F3F9FC] px-[15px] py-3 max-sm:flex-col max-sm:gap-3">

                                                <div className="flex items-center gap-2 text-[#087F65]">
                                                    <CalendarDays size={17} />

                                                    <span className="text-[12px] font-semibold text-[#092C4C]">
                                                        {formatearFecha(atencion.fecha)}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2 text-[#075B70]">
                                                    <Clock3 size={17} />

                                                    <span className="text-[12px] font-semibold text-[#092C4C]">
                                                        {formatearHora(atencion.hora_inicio)}
                                                    </span>
                                                </div>

                                            </div>

                                            {/* MOTIVO */}

                                            {atencion.motivo_consulta && (

                                                <div className="mt-[14px]">

                                                    <strong className="mb-1 block text-[12px] font-bold text-[#092C4C]">
                                                        Motivo de consulta
                                                    </strong>

                                                    <p className="m-0 text-[13px] leading-[1.65] break-words whitespace-pre-wrap text-[#075B70]">
                                                        {atencion.motivo_consulta}
                                                    </p>

                                                </div>

                                            )}

                                            {/* DIAGNÓSTICO */}

                                            {atencion.diagnostico && (

                                                <div className="mt-[14px]">

                                                    <strong className="mb-1 block text-[12px] font-bold text-[#087F65]">
                                                        Diagnóstico
                                                    </strong>

                                                    <p className="m-0 text-[13px] leading-[1.65] break-words whitespace-pre-wrap text-[#092C4C]">
                                                        {atencion.diagnostico}
                                                    </p>

                                                </div>

                                            )}

                                            {/* NOTAS DE EVOLUCIÓN */}

                                            {atencion.notas_evolucion && (

                                                <div className="mt-[14px]">

                                                    <strong className="mb-1 block text-[12px] font-bold text-[#075B70]">
                                                        Notas de evolución
                                                    </strong>

                                                    <p className="m-0 text-[13px] leading-[1.65] break-words whitespace-pre-wrap text-[#092C4C]">
                                                        {atencion.notas_evolucion}
                                                    </p>

                                                </div>

                                            )}

                                            {/* FECHA DE REGISTRO */}

                                            <div className="mt-[19px] flex items-center gap-2 border-t border-[#DCE8EF] pt-[13px] text-[#075B70]">

                                                <FileText size={15} className="text-[#087F65]" />

                                                <span className="text-[11px]">
                                                    Registro realizado: {' '}
                                                    {atencion.fecha_registro
                                                        ? new Date(atencion.fecha_registro).toLocaleString('es-CO')
                                                        : 'No disponible'
                                                    }
                                                </span>

                                            </div>

                                        </article>

                                    ))}

                                </div>

                            )}

                        </section>

                    </>

                )}

            </main>

        </PanelProfesional>

    );

}

export default HistorialProfesional;