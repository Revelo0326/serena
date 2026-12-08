import { useEffect, useState } from 'react';

import {
    ClipboardList,
    CalendarDays,
    Clock3,
    UserRound,
    FileText,
    CheckCircle2,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    Save,
    X,
    Stethoscope,
    ClipboardCheck,
    Download,
    Sparkles
} from 'lucide-react';

import { obtenerCitas } from '../../services/citaService';
import {
    obtenerAtenciones,
    registrarAtencion
} from '../../services/atencionService';
import { descargarAtencionPDF } from '../../services/atencionPdfService';
import PanelProfesional from '../../components/profesional/PanelProfesional';

// ==========================================
// FORMATEAR FECHA
// ==========================================

const formatearFecha = (fecha) => {

    if (!fecha) return 'Fecha no disponible';

    const [anio, mes, dia] = fecha.split('T')[0].split('-');

    const fechaLocal = new Date(
        Number(anio),
        Number(mes) - 1,
        Number(dia)
    );

    return fechaLocal.toLocaleDateString('es-CO', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

};

// ==========================================
// FORMATEAR HORA
// ==========================================

const formatearHora = (hora) => {

    if (!hora) return 'Hora no disponible';

    return hora.slice(0, 5);

};

// ==========================================
// COMPROBAR SI LA CITA YA TERMINÓ
// ==========================================

const citaYaTermino = (cita) => {

    if (!cita.fecha || !cita.hora_inicio || !cita.duracion_minutos) {
        return false;
    }

    const fechaHoraInicio = new Date(
        `${cita.fecha.split('T')[0]}T${cita.hora_inicio.slice(0, 5)}:00`
    );

    const fechaHoraFin = new Date(
        fechaHoraInicio.getTime() +
        Number(cita.duracion_minutos) * 60000
    );

    return fechaHoraFin <= new Date();

};

// ==========================================
// ORDENAR CITAS
// ==========================================

const ordenarCitas = (citas) => {

    return [...citas].sort((a, b) => {

        const fechaA = `${a.fecha}T${a.hora_inicio}`;
        const fechaB = `${b.fecha}T${b.hora_inicio}`;

        return fechaA.localeCompare(fechaB);

    });

};

// ==========================================
// COMPONENTE ATENCIONES PROFESIONAL
// ==========================================

function AtencionesProfesional() {

    const [citas, setCitas] = useState([]);

    const [atenciones, setAtenciones] = useState([]);

    const [cargando, setCargando] = useState(true);

    const [guardando, setGuardando] = useState(false);

    const [error, setError] = useState('');

    const [mensaje, setMensaje] = useState('');

    const [citaSeleccionada, setCitaSeleccionada] = useState(null);

    const [asistencia, setAsistencia] = useState('asistida');

    const [diagnostico, setDiagnostico] = useState('');

    const [notasEvolucion, setNotasEvolucion] = useState('');

    // ==========================================
    // CONSULTAR CITAS Y ATENCIONES
    // ==========================================

    const cargarDatos = async () => {

        try {

            setCargando(true);
            setError('');

            const [resultadoCitas, resultadoAtenciones] = await Promise.all([
                obtenerCitas(),
                obtenerAtenciones()
            ]);

            const listaCitas = Array.isArray(resultadoCitas)
                ? resultadoCitas
                : [];

            const listaAtenciones = Array.isArray(resultadoAtenciones)
                ? resultadoAtenciones
                : Array.isArray(resultadoAtenciones?.atenciones)
                    ? resultadoAtenciones.atenciones
                    : [];

            setCitas(ordenarCitas(listaCitas));

            setAtenciones(listaAtenciones);

        } catch (error) {

            setError(
                error.message || 'No fue posible consultar las atenciones.'
            );

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {

        cargarDatos();

    }, []);

    // ==========================================
    // IDENTIFICAR CITAS PENDIENTES
    // ==========================================

    const citasPendientes = citas.filter((cita) => {

        return (
            cita.estado === 'programada' &&
            citaYaTermino(cita)
        );

    });

    // ==========================================
    // IDENTIFICAR CITAS QUE AÚN NO TERMINAN
    // ==========================================

    const citasEnCurso = citas.filter((cita) => {

        return (
            cita.estado === 'programada' &&
            !citaYaTermino(cita)
        );

    });

    // ==========================================
    // ABRIR FORMULARIO
    // ==========================================

    const abrirFormulario = (cita) => {

        setCitaSeleccionada(cita);

        setAsistencia('asistida');

        setDiagnostico('');

        setNotasEvolucion('');

        setMensaje('');

        setError('');

    };

    // ==========================================
    // CERRAR FORMULARIO
    // ==========================================

    const cerrarFormulario = () => {

        if (guardando) return;

        setCitaSeleccionada(null);

        setAsistencia('asistida');

        setDiagnostico('');

        setNotasEvolucion('');

        setError('');

    };

    // ==========================================
    // REGISTRAR ATENCIÓN
    // ==========================================

    const guardarAtencion = async (e) => {

        e.preventDefault();

        if (!citaSeleccionada || guardando) return;

        try {

            setGuardando(true);

            setError('');

            setMensaje('');

            await registrarAtencion({

                id_cita: Number(citaSeleccionada.id_cita),

                asistencia,

                diagnostico: diagnostico.trim(),

                notas_evolucion: notasEvolucion.trim()

            });

            setMensaje(
                'La atención se registró correctamente y la cita fue finalizada.'
            );

            setCitaSeleccionada(null);

            setAsistencia('asistida');

            setDiagnostico('');

            setNotasEvolucion('');

            await cargarDatos();

        } catch (error) {

            setError(
                error.message || 'No fue posible registrar la atención.'
            );

        } finally {

            setGuardando(false);

        }

    };

    // ==========================================
    // RELACIONAR ATENCIONES CON SUS CITAS
    // ==========================================

    const atencionesConCita = atenciones.map((atencion) => {

        const cita = citas.find(
            (item) => Number(item.id_cita) === Number(atencion.id_cita)
        );

        return {
            ...atencion,
            cita
        };

    });

    return (

        <PanelProfesional titulo="Atenciones">

            <main className="w-full px-[38px] pt-[34px] pb-[45px] text-[#092C4C] max-md:px-6 max-md:pt-7 max-md:pb-[35px] max-sm:px-4 max-sm:pt-6 max-sm:pb-[30px]">

                {/* ENCABEZADO CON CONTRASTE */}
                <section className="relative mb-8 flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/35 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-extrabold tracking-[1.7px] text-[#EEF7F3] uppercase backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            SEGUIMIENTO PROFESIONAL
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Registro de atenciones
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Registra la asistencia, el diagnóstico y
                            las notas de evolución de las citas que
                            tienes asignadas.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/12 px-4 py-[10px] text-[12px] font-bold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:self-start"
                        onClick={cargarDatos}
                        disabled={cargando}
                    >
                        <RefreshCw size={16} className="text-[#A8D94F]" />
                        Actualizar
                    </button>

                </section>

                {/* RESUMEN CON COLORES DIFERENCIADOS */}
                {!cargando && !error && (

                    <section className="mb-8 grid grid-cols-3 gap-4 max-md:gap-3 max-sm:grid-cols-1">

                        <div className="flex flex-col gap-1.5 rounded-[16px] border border-[#087F65]/30 bg-gradient-to-br from-[#E3F4EE] to-white px-[23px] py-[21px] shadow-[0_6px_18px_rgba(8,127,101,0.08)] max-sm:px-[19px] max-sm:py-[17px]">
                            <span className="text-[28px] leading-none font-extrabold text-[#087F65]">
                                {citasPendientes.length}
                            </span>
                            <span className="text-[12px] font-bold text-[#092C4C]">
                                Pendientes de registro
                            </span>
                        </div>

                        <div className="flex flex-col gap-1.5 rounded-[16px] border border-[#075B70]/30 bg-gradient-to-br from-[#E2F3F8] to-white px-[23px] py-[21px] shadow-[0_6px_18px_rgba(7,91,112,0.08)] max-sm:px-[19px] max-sm:py-[17px]">
                            <span className="text-[28px] leading-none font-extrabold text-[#075B70]">
                                {atenciones.length}
                            </span>
                            <span className="text-[12px] font-bold text-[#092C4C]">
                                Atenciones registradas
                            </span>
                        </div>

                        <div className="flex flex-col gap-1.5 rounded-[16px] border border-[#A8D94F]/50 bg-gradient-to-br from-[#EEF8E8] to-white px-[23px] py-[21px] shadow-[0_6px_18px_rgba(9,44,76,0.06)] max-sm:px-[19px] max-sm:py-[17px]">
                            <span className="text-[28px] leading-none font-extrabold text-[#092C4C]">
                                {citasEnCurso.length}
                            </span>
                            <span className="text-[12px] font-bold text-[#075B70]">
                                Citas por finalizar
                            </span>
                        </div>

                    </section>

                )}

                {/* MENSAJE DE ÉXITO */}
                {mensaje && (

                    <div className="mb-[22px] flex items-start gap-[10px] rounded-[11px] border border-[#087F65]/30 bg-[#E3F4EE] px-4 py-[14px] text-[12px] leading-[1.5] font-semibold text-[#092C4C]">

                        <CheckCircle2 size={19} className="shrink-0 text-[#087F65]" />

                        <span>{mensaje}</span>

                        <button
                            type="button"
                            onClick={() => setMensaje('')}
                            aria-label="Cerrar mensaje"
                            className="ml-auto flex cursor-pointer items-center justify-center border-0 bg-transparent text-[#075B70] hover:text-[#092C4C]"
                        >
                            <X size={17} />
                        </button>

                    </div>

                )}

                {/* ERROR GENERAL */}
                {!cargando && error && !citaSeleccionada && (

                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-8 text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <AlertCircle size={35} className="mb-[15px] text-[#B91C1C]" />

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            No fue posible consultar la información
                        </h3>

                        <p className="max-w-[430px] text-[12px] leading-[1.7] text-[#075B70]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={cargarDatos}
                            className="mt-[18px] inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC] px-[16px] py-[10px] text-[12px] font-bold text-[#092C4C] transition-colors duration-200 hover:border-[#075B70] hover:bg-white"
                        >
                            <RefreshCw size={16} className="text-[#087F65]" />
                            Intentar nuevamente
                        </button>

                    </div>

                )}

                {/* CARGANDO */}
                {cargando && (

                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-8 text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <LoaderCircle
                            size={34}
                            className="mb-[15px] animate-spin text-[#087F65]"
                        />

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            Consultando atenciones
                        </h3>

                        <p className="max-w-[430px] text-[12px] leading-[1.7] text-[#075B70]">
                            Estamos organizando las citas y los registros
                            de atención de tu perfil.
                        </p>

                    </div>

                )}

                {!cargando && !error && (

                    <>

                        {/* CITAS PENDIENTES */}
                        <section className="mb-[35px] w-full">

                            <div className="mb-[19px] flex items-center justify-between gap-[15px] max-sm:flex-col max-sm:items-start">

                                <div>

                                    <span className="mb-1.5 inline-block text-[10px] font-extrabold tracking-[1.5px] text-[#087F65] uppercase">
                                        REGISTRO
                                    </span>

                                    <h2 className="mb-1 text-[19px] font-bold text-[#092C4C]">
                                        Citas pendientes de atención
                                    </h2>

                                    <p className="text-[12px] leading-[1.6] text-[#075B70]">
                                        Selecciona una cita finalizada para
                                        registrar su atención.
                                    </p>

                                </div>

                                <span className="rounded-full bg-[#087F65] px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-white shadow-2xs">
                                    {citasPendientes.length} disponibles
                                </span>

                            </div>

                            {citasPendientes.length === 0 ? (

                                <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-8 text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                                    <ClipboardCheck size={34} className="mb-[15px] text-[#087F65]" />

                                    <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                                        No tienes atenciones pendientes
                                    </h3>

                                    <p className="max-w-[430px] text-[12px] leading-[1.7] text-[#075B70]">
                                        Las citas aparecerán aquí cuando
                                        termine su duración programada.
                                    </p>

                                </div>

                            ) : (

                                <div className="flex flex-col gap-[13px]">

                                    {citasPendientes.map((cita) => (

                                        <article
                                            className="flex items-center gap-[17px] rounded-[15px] border border-[#DCE8EF] border-l-4 border-l-[#087F65] bg-white px-[21px] py-[19px] shadow-[0_6px_18px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(9,44,76,0.09)] max-md:flex-wrap max-sm:items-start max-sm:p-4"
                                            key={cita.id_cita}
                                        >

                                            <div className="flex h-[47px] w-[47px] shrink-0 items-center justify-center rounded-[13px] bg-[#E3F4EE] text-[#087F65]">
                                                <CalendarDays size={22} />
                                            </div>

                                            <div className="min-w-0 flex-1 max-sm:w-[calc(100%-65px)]">

                                                <h3 className="mb-[9px] text-[14px] font-bold text-[#092C4C]">
                                                    {cita.nombre_estudiante || 'Miembro de la universidad'}
                                                </h3>

                                                <div className="flex flex-wrap gap-[15px] max-sm:flex-col max-sm:gap-[9px]">

                                                    <span className="inline-flex items-center gap-1.5 text-[12px] text-[#075B70]">
                                                        <CalendarDays size={15} className="text-[#087F65]" />
                                                        {formatearFecha(cita.fecha)}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5 text-[12px] text-[#075B70]">
                                                        <Clock3 size={15} className="text-[#075B70]" />
                                                        {formatearHora(cita.hora_inicio)}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5 text-[12px] text-[#075B70]">
                                                        <UserRound size={15} className="text-[#092C4C]" />
                                                        {cita.duracion_minutos} minutos
                                                    </span>

                                                </div>

                                                <p className="mt-[9px] text-[12px] leading-[1.6] text-[#075B70]">
                                                    {cita.motivo_consulta || 'Motivo no especificado'}
                                                </p>

                                            </div>

                                            <button
                                                type="button"
                                                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#087F65] px-[16px] py-[11px] text-[12px] font-bold text-white shadow-xs transition-colors duration-200 hover:bg-[#092C4C] max-md:ml-16 max-sm:ml-0 max-sm:w-full"
                                                onClick={() => abrirFormulario(cita)}
                                            >
                                                <ClipboardList size={16} />
                                                Registrar atención
                                            </button>

                                        </article>

                                    ))}

                                </div>

                            )}

                        </section>

                        {/* CITAS EN CURSO O FUTURAS */}
                        {citasEnCurso.length > 0 && (

                            <section className="mb-[35px] w-full">

                                <div className="mb-[19px] flex items-center justify-between gap-[15px] max-sm:flex-col max-sm:items-start">

                                    <div>

                                        <span className="mb-1.5 inline-block text-[10px] font-extrabold tracking-[1.5px] text-[#075B70] uppercase">
                                            AGENDA
                                        </span>

                                        <h2 className="mb-1 text-[19px] font-bold text-[#092C4C]">
                                            Citas por finalizar
                                        </h2>

                                        <p className="text-[12px] leading-[1.6] text-[#075B70]">
                                            Estas citas todavía no cumplen
                                            su duración programada.
                                        </p>

                                    </div>

                                    <span className="rounded-full bg-[#E2F3F8] px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-[#075B70] ring-1 ring-[#64C9E8]/50">
                                        {citasEnCurso.length} citas
                                    </span>

                                </div>

                                <div className="flex flex-col gap-[13px]">

                                    {citasEnCurso.map((cita) => (

                                        <article
                                            className="flex items-center gap-[17px] rounded-[15px] border border-[#64C9E8]/40 border-l-4 border-l-[#64C9E8] bg-[#F3F9FC] px-[21px] py-[19px] shadow-[0_4px_14px_rgba(9,44,76,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(9,44,76,0.08)] max-md:flex-wrap max-sm:items-start max-sm:p-4"
                                            key={cita.id_cita}
                                        >

                                            <div className="flex h-[47px] w-[47px] shrink-0 items-center justify-center rounded-[13px] bg-white text-[#075B70] ring-1 ring-[#DCE8EF]">
                                                <Clock3 size={22} />
                                            </div>

                                            <div className="min-w-0 flex-1 max-sm:w-[calc(100%-65px)]">

                                                <h3 className="mb-[9px] text-[14px] font-bold text-[#092C4C]">
                                                    {cita.nombre_estudiante || 'Miembro de la universidad'}
                                                </h3>

                                                <div className="flex flex-wrap gap-[15px] max-sm:flex-col max-sm:gap-[9px]">

                                                    <span className="inline-flex items-center gap-1.5 text-[12px] text-[#075B70]">
                                                        <CalendarDays size={15} className="text-[#087F65]" />
                                                        {formatearFecha(cita.fecha)}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5 text-[12px] text-[#075B70]">
                                                        <Clock3 size={15} className="text-[#075B70]" />
                                                        {formatearHora(cita.hora_inicio)}
                                                    </span>

                                                </div>

                                                <p className="mt-[9px] text-[12px] leading-[1.6] text-[#075B70]">
                                                    {cita.motivo_consulta || 'Motivo no especificado'}
                                                </p>

                                            </div>

                                            <span className="rounded-full bg-[#092C4C] px-3 py-1.5 text-[11px] font-bold whitespace-nowrap text-[#A8D94F] max-sm:ml-16">
                                                Pendiente
                                            </span>

                                        </article>

                                    ))}

                                </div>

                            </section>

                        )}

                        {/* HISTORIAL DE ATENCIONES */}
                        <section className="mb-[35px] w-full">

                            <div className="mb-[19px] flex items-center justify-between gap-[15px] max-sm:flex-col max-sm:items-start">

                                <div>

                                    <span className="mb-1.5 inline-block text-[10px] font-extrabold tracking-[1.5px] text-[#092C4C] uppercase">
                                        HISTORIAL
                                    </span>

                                    <h2 className="mb-1 text-[19px] font-bold text-[#092C4C]">
                                        Atenciones registradas
                                    </h2>

                                    <p className="text-[12px] leading-[1.6] text-[#075B70]">
                                        Consulta los registros de atención
                                        realizados anteriormente.
                                    </p>

                                </div>

                                <span className="rounded-full bg-[#092C4C] px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-white shadow-2xs">
                                    {atenciones.length} registros
                                </span>

                            </div>

                            {atencionesConCita.length === 0 ? (

                                <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-8 text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                                    <FileText size={34} className="mb-[15px] text-[#075B70]" />

                                    <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                                        Aún no tienes atenciones registradas
                                    </h3>

                                    <p className="max-w-[430px] text-[12px] leading-[1.7] text-[#075B70]">
                                        Los registros realizados aparecerán
                                        en esta sección.
                                    </p>

                                </div>

                            ) : (

                                <div className="flex flex-col gap-[13px]">

                                    {atencionesConCita.map((atencion) => (

                                        <article
                                            className="flex items-start gap-4 rounded-[15px] border border-[#DCE8EF] border-l-4 border-l-[#075B70] bg-white px-[21px] py-5 shadow-[0_6px_18px_rgba(9,44,76,0.05)] transition-all duration-200 hover:shadow-[0_12px_26px_rgba(9,44,76,0.09)] max-sm:flex-wrap max-sm:p-4"
                                            key={atencion.id_atencion}
                                        >

                                            <div className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[12px] bg-[#E2F3F8] text-[#075B70]">
                                                <Stethoscope size={21} />
                                            </div>

                                            <div className="min-w-0 flex-1 max-sm:w-[calc(100%-60px)]">

                                                <h3 className="mb-[9px] text-[14px] font-bold text-[#092C4C]">
                                                    {atencion.cita?.nombre_estudiante || 'Miembro de la universidad'}
                                                </h3>

                                                <div className="mb-2.5 flex flex-wrap gap-[13px]">

                                                    {atencion.cita && (
                                                        <>
                                                            <span className="inline-flex items-center gap-[5px] text-[11px] text-[#075B70]">
                                                                <CalendarDays size={14} className="text-[#087F65]" />
                                                                {formatearFecha(atencion.cita.fecha)}
                                                            </span>

                                                            <span className="inline-flex items-center gap-[5px] text-[11px] text-[#075B70]">
                                                                <Clock3 size={14} className="text-[#075B70]" />
                                                                {formatearHora(atencion.cita.hora_inicio)}
                                                            </span>
                                                        </>
                                                    )}

                                                    <span className="inline-flex items-center gap-[5px] text-[11px] font-semibold text-[#087F65]">
                                                        <CheckCircle2 size={14} className="text-[#087F65]" />
                                                        {atencion.asistencia === 'asistida'
                                                            ? 'Asistió'
                                                            : 'No asistió'}
                                                    </span>

                                                </div>

                                                {atencion.diagnostico && (

                                                    <p className="mt-2 text-[12px] leading-[1.6] break-words text-[#075B70]">
                                                        <strong className="text-[#092C4C]">Diagnóstico:</strong>{' '}
                                                        {atencion.diagnostico}
                                                    </p>

                                                )}

                                                {atencion.notas_evolucion && (

                                                    <p className="mt-2 text-[12px] leading-[1.6] break-words text-[#075B70]">
                                                        <strong className="text-[#092C4C]">Notas de evolución:</strong>{' '}
                                                        {atencion.notas_evolucion}
                                                    </p>

                                                )}

                                            </div>

                                            <div className="flex shrink-0 items-center justify-end gap-2.5 max-md:ml-[60px] max-md:flex-wrap max-md:justify-start max-sm:ml-[60px] max-sm:w-full max-sm:justify-start">
                                                <span className="rounded-full bg-[#E3F4EE] px-3 py-1.5 text-[11px] font-bold whitespace-nowrap text-[#087F65] ring-1 ring-[#087F65]/25">
                                                    Finalizada
                                                </span>

                                                <button
                                                    type="button"
                                                    className="inline-flex min-h-[35px] cursor-pointer items-center justify-center gap-[7px] rounded-[9px] border border-[#DCE8EF] bg-[#F3F9FC] px-3 py-2 text-[11px] font-bold text-[#092C4C] transition-all duration-200 hover:border-[#092C4C] hover:bg-[#092C4C] hover:text-white active:scale-[0.97] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#64C9E8]/40 max-sm:min-h-[38px]"
                                                    onClick={() => descargarAtencionPDF(atencion)}
                                                    title="Descargar registro de atención"
                                                >
                                                    <Download size={15} />
                                                    Descargar PDF
                                                </button>
                                            </div>

                                        </article>

                                    ))}

                                </div>

                            )}

                        </section>

                    </>

                )}

                {/* FORMULARIO DE REGISTRO */}
                {citaSeleccionada && (

                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C4C]/55 p-5 backdrop-blur-[3px]">

                        <section
                            className="max-h-[90vh] w-full max-w-[590px] overflow-y-auto rounded-[18px] border border-[#DCE8EF] bg-white p-[27px] shadow-[0_20px_50px_rgba(9,44,76,0.25)] max-sm:max-h-[94vh] max-sm:px-[17px] max-sm:py-[21px]"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="professional-attention-modal-title"
                        >

                            <div className="mb-[22px] flex items-start justify-between gap-[15px]">

                                <div>

                                    <span className="mb-1.5 inline-block text-[10px] font-extrabold tracking-[1.6px] text-[#087F65] uppercase">
                                        NUEVO REGISTRO
                                    </span>

                                    <h2
                                        id="professional-attention-modal-title"
                                        className="mb-[7px] text-[21px] font-extrabold text-[#092C4C] max-sm:text-[19px]"
                                    >
                                        Registrar atención
                                    </h2>

                                    <p className="text-[12px] leading-[1.6] text-[#075B70]">
                                        Completa la información correspondiente
                                        a la cita seleccionada.
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    onClick={cerrarFormulario}
                                    disabled={guardando}
                                    aria-label="Cerrar formulario"
                                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[9px] border border-[#DCE8EF] bg-[#F3F9FC] text-[#075B70] transition-colors duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <X size={21} />
                                </button>

                            </div>

                            {/* INFORMACIÓN DE LA CITA */}
                            <div className="mb-6 flex flex-col gap-[11px] rounded-[12px] border border-[#DCE8EF] bg-[#F3F9FC] p-4">

                                <div className="flex items-center gap-[9px] text-[12px] font-semibold text-[#092C4C]">
                                    <UserRound size={17} className="shrink-0 text-[#087F65]" />
                                    <span>
                                        {citaSeleccionada.nombre_estudiante || 'Miembro de la universidad'}
                                    </span>
                                </div>

                                <div className="flex items-center gap-[9px] text-[12px] font-semibold text-[#092C4C]">
                                    <CalendarDays size={17} className="shrink-0 text-[#075B70]" />
                                    <span>
                                        {formatearFecha(citaSeleccionada.fecha)}
                                    </span>
                                </div>

                                <div className="flex items-center gap-[9px] text-[12px] font-semibold text-[#092C4C]">
                                    <Clock3 size={17} className="shrink-0 text-[#092C4C]" />
                                    <span>
                                        {formatearHora(citaSeleccionada.hora_inicio)}
                                    </span>
                                </div>

                            </div>

                            <form
                                className="flex flex-col gap-[18px]"
                                onSubmit={guardarAtencion}
                            >

                                {/* ASISTENCIA */}
                                <div className="flex flex-col gap-[9px]">

                                    <label
                                        htmlFor="asistencia"
                                        className="flex items-center gap-[9px] text-[12px] font-bold text-[#092C4C]"
                                    >
                                        Registro de asistencia
                                    </label>

                                    <select
                                        id="asistencia"
                                        value={asistencia}
                                        onChange={(e) => setAsistencia(e.target.value)}
                                        className="min-h-[44px] w-full rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC]/60 px-[13px] py-[11px] text-[13px] text-[#092C4C] outline-none transition-all duration-200 focus:border-[#075B70] focus:bg-white focus:shadow-[0_0_0_3px_rgba(100,201,232,0.25)]"
                                        required
                                    >
                                        <option value="asistida">
                                            Asistió a la cita
                                        </option>

                                        <option value="no_asistida">
                                            No asistió a la cita
                                        </option>

                                    </select>

                                </div>

                                {/* DIAGNÓSTICO */}
                                <div className="flex flex-col gap-[9px]">

                                    <label
                                        htmlFor="diagnostico"
                                        className="flex items-center gap-[9px] text-[12px] font-bold text-[#092C4C]"
                                    >
                                        Diagnóstico
                                        <span className="text-[10px] font-medium text-[#075B70]">
                                            Opcional
                                        </span>
                                    </label>

                                    <textarea
                                        id="diagnostico"
                                        value={diagnostico}
                                        onChange={(e) => setDiagnostico(e.target.value)}
                                        className="min-h-[90px] w-full resize-y rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC]/60 px-[13px] py-[11px] text-[13px] leading-[1.6] text-[#092C4C] outline-none transition-all duration-200 placeholder:text-[#075B70]/50 focus:border-[#075B70] focus:bg-white focus:shadow-[0_0_0_3px_rgba(100,201,232,0.25)]"
                                        placeholder="Escribe el diagnóstico correspondiente..."
                                        rows={3}
                                    />

                                </div>

                                {/* NOTAS DE EVOLUCIÓN */}
                                <div className="flex flex-col gap-[9px]">

                                    <label
                                        htmlFor="notas-evolucion"
                                        className="flex items-center gap-[9px] text-[12px] font-bold text-[#092C4C]"
                                    >
                                        Notas de evolución
                                        <span className="text-[10px] font-medium text-[#075B70]">
                                            Opcional
                                        </span>
                                    </label>

                                    <textarea
                                        id="notas-evolucion"
                                        value={notasEvolucion}
                                        onChange={(e) => setNotasEvolucion(e.target.value)}
                                        className="min-h-[90px] w-full resize-y rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC]/60 px-[13px] py-[11px] text-[13px] leading-[1.6] text-[#092C4C] outline-none transition-all duration-200 placeholder:text-[#075B70]/50 focus:border-[#075B70] focus:bg-white focus:shadow-[0_0_0_3px_rgba(100,201,232,0.25)]"
                                        placeholder="Agrega las observaciones y notas de evolución..."
                                        rows={4}
                                    />

                                </div>

                                {/* ERROR DEL FORMULARIO */}
                                {error && (

                                    <div className="flex items-start gap-[10px] rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-[14px] text-[12px] leading-[1.5] font-semibold text-[#B91C1C]">

                                        <AlertCircle size={18} className="shrink-0" />

                                        <span>{error}</span>

                                    </div>

                                )}

                                {/* ACCIONES */}
                                <div className="mt-[7px] flex justify-end gap-[11px] border-t border-[#DCE8EF] pt-[19px] max-sm:flex-col-reverse">

                                    <button
                                        type="button"
                                        className="inline-flex min-h-[43px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#DCE8EF] bg-white px-4 py-[10px] text-[12px] font-bold text-[#075B70] transition-colors duration-200 hover:bg-[#F3F9FC] hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full"
                                        onClick={cerrarFormulario}
                                        disabled={guardando}
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        className="inline-flex min-h-[43px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#087F65] px-4 py-[10px] text-[12px] font-bold text-white shadow-xs transition-colors duration-200 hover:bg-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full"
                                        disabled={guardando}
                                    >
                                        {guardando ? (
                                            <>
                                                <LoaderCircle
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                                Guardando...
                                            </>
                                        ) : (
                                            <>
                                                <Save size={17} />
                                                Guardar atención
                                            </>
                                        )}
                                    </button>

                                </div>

                            </form>

                        </section>

                    </div>

                )}

            </main>

        </PanelProfesional>

    );

}

export default AtencionesProfesional;