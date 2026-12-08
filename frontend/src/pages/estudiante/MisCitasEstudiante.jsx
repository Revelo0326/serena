import { useEffect, useState } from 'react';

import {
    CalendarDays,
    Clock3,
    UserRound,
    FileText,
    CalendarCheck,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    X,
    Ban,
    CheckCircle2,
    Sparkles
} from 'lucide-react';

import {
    obtenerCitas,
    cancelarCita
} from '../../services/citaService';

import PanelEstudiante from '../../components/estudiante/PanelEstudiante';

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
// OBTENER INFORMACIÓN DEL ESTADO
// ==========================================

const obtenerEstado = (estado) => {

    const estados = {
        programada: {
            texto: 'Programada',
            badge: 'bg-[#E3F4EE] text-[#087F65] ring-1 ring-[#087F65]/30',
            bordeIzquierdo: 'border-l-[#087F65]'
        },
        cancelada: {
            texto: 'Cancelada',
            badge: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]',
            bordeIzquierdo: 'border-l-[#EF4444]'
        },
        finalizada: {
            texto: 'Finalizada',
            badge: 'bg-[#E2F3F8] text-[#075B70] ring-1 ring-[#075B70]/30',
            bordeIzquierdo: 'border-l-[#075B70]'
        }
    };

    return (
        estados[estado] || {
            texto: estado,
            badge: 'bg-[#F3F9FC] text-[#092C4C] ring-1 ring-[#DCE8EF]',
            bordeIzquierdo: 'border-l-[#092C4C]'
        }
    );

};

// ==========================================
// VERIFICAR SI LA CITA TODAVÍA NO HA PASADO
// ==========================================

const citaEsFutura = (cita) => {

    if (!cita.fecha || !cita.hora_inicio) {
        return false;
    }

    const fechaHoraCita = new Date(
        `${cita.fecha.split('T')[0]}T${cita.hora_inicio}`
    );

    return fechaHoraCita.getTime() > Date.now();

};

// ==========================================
// COMPONENTE MIS CITAS
// ==========================================

function MisCitasEstudiante() {

    const [citas, setCitas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const [citaSeleccionada, setCitaSeleccionada] = useState(null);
    const [cancelando, setCancelando] = useState(false);

    const [mensajeExito, setMensajeExito] = useState('');
    const [errorAccion, setErrorAccion] = useState('');

    // ==========================================
    // CONSULTAR CITAS
    // ==========================================

    const cargarCitas = async () => {

        try {

            setCargando(true);
            setError('');

            const resultado = await obtenerCitas();

            setCitas(Array.isArray(resultado) ? resultado : []);

        } catch (error) {

            setError(
                error.message || 'No fue posible consultar tus citas.'
            );

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {
        cargarCitas();
    }, []);

    // ==========================================
    // ABRIR CONFIRMACIÓN DE CANCELACIÓN
    // ==========================================

    const abrirConfirmacion = (cita) => {

        setCitaSeleccionada(cita);
        setErrorAccion('');
        setMensajeExito('');

    };

    // ==========================================
    // CERRAR CONFIRMACIÓN
    // ==========================================

    const cerrarConfirmacion = () => {

        if (cancelando) return;

        setCitaSeleccionada(null);
        setErrorAccion('');

    };

    // ==========================================
    // CANCELAR CITA
    // ==========================================

    const manejarCancelacion = async () => {

        if (!citaSeleccionada || cancelando) return;

        try {

            setCancelando(true);
            setErrorAccion('');
            setMensajeExito('');

            await cancelarCita(citaSeleccionada.id_cita);

            setCitas((citasActuales) =>
                citasActuales.map((cita) =>
                    cita.id_cita === citaSeleccionada.id_cita
                        ? { ...cita, estado: 'cancelada' }
                        : cita
                )
            );

            setMensajeExito('La cita fue cancelada correctamente.');

            setCitaSeleccionada(null);

        } catch (error) {

            setErrorAccion(
                error.message || 'No fue posible cancelar la cita.'
            );

        } finally {

            setCancelando(false);

        }

    };

    // ==========================================
    // CONTADORES
    // ==========================================

    const totalProgramadas = citas.filter(
        (cita) => cita.estado === 'programada'
    ).length;

    const totalFinalizadas = citas.filter(
        (cita) => cita.estado === 'finalizada'
    ).length;

    const totalCanceladas = citas.filter(
        (cita) => cita.estado === 'cancelada'
    ).length;

    return (

        <PanelEstudiante titulo="Mis citas">

            <div className="w-full text-[#092C4C]">

                {/* ENCABEZADO */}

                <section className="relative mb-8 flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/35 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#EEF7F3] backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            Organiza tu bienestar
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Mis citas
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Consulta el estado y los detalles de tus
                            citas con los profesionales de Bienestar
                            Universitario.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/12 px-4 py-[10px] text-[12px] font-bold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:self-start"
                        onClick={cargarCitas}
                        disabled={cargando}
                    >
                        <RefreshCw
                            size={16}
                            className={`text-[#A8D94F] ${cargando ? 'animate-spin' : ''}`}
                        />
                        Actualizar
                    </button>

                </section>

                {/* RESUMEN */}

                {!cargando && !error && (

                    <section className="mb-8 grid grid-cols-3 gap-4 max-md:gap-3 max-sm:grid-cols-1">

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#E3F4EE]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#087F65] to-[#A8D94F]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-bold text-[#075B70]">
                                    Programadas
                                </span>
                                <CalendarCheck size={18} className="text-[#087F65]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#087F65]">
                                {totalProgramadas}
                            </span>
                        </div>

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#E2F3F8]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#075B70] to-[#64C9E8]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-bold text-[#075B70]">
                                    Finalizadas
                                </span>
                                <CheckCircle2 size={18} className="text-[#075B70]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#075B70]">
                                {totalFinalizadas}
                            </span>
                        </div>

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#FEF2F2]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                            <div className="absolute inset-x-0 top-0 h-1 bg-[#EF4444]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-bold text-[#075B70]">
                                    Canceladas
                                </span>
                                <Ban size={18} className="text-[#B91C1C]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#B91C1C]">
                                {totalCanceladas}
                            </span>
                        </div>

                    </section>

                )}

                {/* MENSAJE DE ÉXITO */}

                {mensajeExito && (

                    <div className="mb-[22px] flex items-start gap-[10px] rounded-[11px] border border-[#087F65]/30 bg-[#E3F4EE] px-4 py-[14px] text-[12px] leading-[1.5] font-semibold text-[#092C4C]">

                        <CheckCircle2 size={19} className="shrink-0 text-[#087F65]" />

                        <span>{mensajeExito}</span>

                        <button
                            type="button"
                            onClick={() => setMensajeExito('')}
                            aria-label="Cerrar mensaje"
                            className="ml-auto flex cursor-pointer items-center justify-center border-0 bg-transparent text-[#075B70] hover:text-[#092C4C]"
                        >
                            <X size={17} />
                        </button>

                    </div>

                )}

                {/* CONTENIDO */}

                <section className="w-full">

                    {/* CARGANDO */}

                    {cargando && (

                        <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[18px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_10px_26px_rgba(9,44,76,0.06)]">

                            <LoaderCircle
                                size={34}
                                className="mb-4 animate-spin text-[#087F65]"
                            />

                            <h3 className="mb-[9px] text-[17px] font-bold text-[#092C4C]">
                                Consultando tus citas
                            </h3>

                            <p className="max-w-[430px] text-[13px] leading-[1.7] text-[#075B70]">
                                Estamos buscando la información de tus citas.
                            </p>

                        </div>

                    )}

                    {/* ERROR */}

                    {!cargando && error && (

                        <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[18px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_10px_26px_rgba(9,44,76,0.06)]">

                            <AlertCircle size={36} className="mb-4 text-[#B91C1C]" />

                            <h3 className="mb-[9px] text-[17px] font-bold text-[#092C4C]">
                                No pudimos cargar tus citas
                            </h3>

                            <p className="max-w-[430px] text-[13px] leading-[1.7] text-[#075B70]">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={cargarCitas}
                                className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#087F65] px-[18px] py-[11px] text-[12px] font-bold text-white shadow-sm transition-colors duration-200 hover:bg-[#092C4C]"
                            >
                                <RefreshCw size={16} />
                                Intentar nuevamente
                            </button>

                        </div>

                    )}

                    {/* SIN CITAS */}

                    {!cargando && !error && citas.length === 0 && (

                        <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[18px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_10px_26px_rgba(9,44,76,0.06)]">

                            <div className="mb-[18px] flex h-[67px] w-[67px] items-center justify-center rounded-[20px] border border-[#DCE8EF] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65] shadow-xs">
                                <CalendarDays size={34} />
                            </div>

                            <h3 className="mb-[9px] text-[17px] font-bold text-[#092C4C]">
                                Aún no tienes citas registradas
                            </h3>

                            <p className="max-w-[430px] text-[13px] leading-[1.7] text-[#075B70]">
                                Cuando solicites una cita con un
                                profesional, podrás consultar aquí
                                todos sus detalles.
                            </p>

                        </div>

                    )}

                    {/* LISTADO */}

                    {!cargando && !error && citas.length > 0 && (

                        <div className="flex flex-col gap-[18px]">

                            {citas.map((cita) => {

                                const estadoInfo = obtenerEstado(cita.estado);

                                return (

                                    <article
                                        className={`rounded-[18px] border border-[#DCE8EF] border-l-4 ${estadoInfo.bordeIzquierdo} bg-gradient-to-b from-white to-[#F3F9FC]/45 px-[25px] py-[23px] shadow-[0_8px_24px_rgba(9,44,76,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(9,44,76,0.11)] max-sm:px-4 max-sm:py-[19px]`}
                                        key={cita.id_cita}
                                    >

                                        {/* FECHA Y ESTADO */}

                                        <div className="flex items-center justify-between gap-[15px] border-b border-[#DCE8EF] pb-[18px] max-sm:items-start">

                                            <div className="flex items-center gap-[11px] text-[14px] font-bold text-[#092C4C] capitalize max-sm:text-[13px]">

                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#092C4C] to-[#075B70] text-[#A8D94F] shadow-2xs">
                                                    <CalendarDays size={17} />
                                                </span>

                                                <span>{formatearFecha(cita.fecha)}</span>

                                            </div>

                                            <span
                                                className={`inline-flex items-center rounded-[20px] px-3.5 py-[7px] text-[11px] font-bold whitespace-nowrap shadow-2xs max-sm:px-[10px] max-sm:py-[6px] ${estadoInfo.badge}`}
                                            >
                                                {estadoInfo.texto}
                                            </span>

                                        </div>

                                        {/* INFORMACIÓN */}

                                        <div className="grid grid-cols-2 gap-6 pt-[21px] max-md:gap-5 max-sm:grid-cols-1 max-sm:gap-[14px]">

                                            <div className="flex min-w-0 items-center gap-[13px] rounded-xl bg-[#F3F9FC]/60 p-2.5 ring-1 ring-[#DCE8EF]/70">

                                                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65] shadow-2xs">
                                                    <UserRound size={19} />
                                                </div>

                                                <div className="flex min-w-0 flex-col gap-[3px]">
                                                    <span className="text-[11px] font-semibold text-[#075B70]">
                                                        Profesional
                                                    </span>
                                                    <strong className="text-[13px] leading-[1.5] font-bold break-words text-[#092C4C]">
                                                        {cita.nombre_profesional}
                                                    </strong>
                                                </div>

                                            </div>

                                            <div className="flex min-w-0 items-center gap-[13px] rounded-xl bg-[#F3F9FC]/60 p-2.5 ring-1 ring-[#DCE8EF]/70">

                                                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#E2F3F8] to-[#CBE6DC]/50 text-[#075B70] shadow-2xs">
                                                    <Clock3 size={19} />
                                                </div>

                                                <div className="flex min-w-0 flex-col gap-[3px]">
                                                    <span className="text-[11px] font-semibold text-[#075B70]">
                                                        Horario
                                                    </span>
                                                    <strong className="text-[13px] leading-[1.5] font-bold break-words text-[#092C4C]">
                                                        {formatearHora(cita.hora_inicio)}
                                                    </strong>
                                                </div>

                                            </div>

                                            <div className="flex min-w-0 items-center gap-[13px] rounded-xl bg-[#F3F9FC]/60 p-2.5 ring-1 ring-[#DCE8EF]/70">

                                                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-white to-[#DCE8EF] text-[#092C4C] shadow-2xs ring-1 ring-[#DCE8EF]">
                                                    <FileText size={19} />
                                                </div>

                                                <div className="flex min-w-0 flex-col gap-[3px]">
                                                    <span className="text-[11px] font-semibold text-[#075B70]">
                                                        Motivo de consulta
                                                    </span>
                                                    <strong className="text-[13px] leading-[1.5] font-bold break-words text-[#092C4C]">
                                                        {cita.motivo_consulta || 'No especificado'}
                                                    </strong>
                                                </div>

                                            </div>

                                            <div className="flex min-w-0 items-center gap-[13px] rounded-xl bg-[#F3F9FC]/60 p-2.5 ring-1 ring-[#DCE8EF]/70">

                                                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#EEF8E8] to-[#E3F4EE] text-[#087F65] shadow-2xs">
                                                    <CalendarDays size={19} />
                                                </div>

                                                <div className="flex min-w-0 flex-col gap-[3px]">
                                                    <span className="text-[11px] font-semibold text-[#075B70]">
                                                        Duración
                                                    </span>
                                                    <strong className="text-[13px] leading-[1.5] font-bold break-words text-[#092C4C]">
                                                        {cita.duracion_minutos
                                                            ? `${cita.duracion_minutos} minutos`
                                                            : 'No especificada'}
                                                    </strong>
                                                </div>

                                            </div>

                                        </div>

                                        {/* ACCIÓN DE CANCELACIÓN */}

                                        {cita.estado === 'programada' && citaEsFutura(cita) && (

                                            <div className="mt-[22px] flex justify-end border-t border-[#DCE8EF] pt-[17px]">

                                                <button
                                                    type="button"
                                                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-[15px] py-[10px] text-[12px] font-bold text-[#B91C1C] transition-all duration-200 hover:bg-[#B91C1C] hover:text-white max-sm:w-full"
                                                    onClick={() => abrirConfirmacion(cita)}
                                                >
                                                    <Ban size={16} />
                                                    Cancelar cita
                                                </button>

                                            </div>

                                        )}

                                    </article>

                                );

                            })}

                        </div>

                    )}

                </section>

            </div>

            {/* ==================================
                VENTANA DE CONFIRMACIÓN
            ================================== */}

            {citaSeleccionada && (

                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C4C]/55 p-5 backdrop-blur-[3px]"
                    onClick={cerrarConfirmacion}
                >

                    <section
                        className="relative w-full max-w-[460px] rounded-[18px] border border-[#DCE8EF] bg-white p-[27px] shadow-[0_20px_50px_rgba(9,44,76,0.25)] max-sm:px-5 max-sm:py-[25px]"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="appointment-modal-title"
                        onClick={(evento) => evento.stopPropagation()}
                    >

                        <button
                            type="button"
                            className="absolute top-[17px] right-[17px] flex h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border border-[#DCE8EF] bg-[#F3F9FC] text-[#075B70] transition-colors duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-50"
                            onClick={cerrarConfirmacion}
                            disabled={cancelando}
                            aria-label="Cerrar ventana"
                        >
                            <X size={20} />
                        </button>

                        <div className="mb-5 flex h-[58px] w-[58px] items-center justify-center rounded-[17px] bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]">
                            <AlertCircle size={28} />
                        </div>

                        <h2
                            id="appointment-modal-title"
                            className="mb-2.5 text-[21px] font-extrabold text-[#092C4C] max-sm:text-[19px]"
                        >
                            ¿Cancelar esta cita?
                        </h2>

                        <p className="text-[13px] leading-[1.6] text-[#075B70]">
                            Estás a punto de cancelar tu cita con:
                        </p>

                        <div className="my-[19px] flex flex-col gap-2 rounded-[12px] border border-[#DCE8EF] bg-[#F3F9FC] p-4">

                            <strong className="mb-[3px] text-[14px] font-bold text-[#092C4C]">
                                {citaSeleccionada.nombre_profesional}
                            </strong>

                            <span className="text-[13px] text-[#075B70] capitalize">
                                {formatearFecha(citaSeleccionada.fecha)}
                            </span>

                            <span className="text-[13px] text-[#075B70]">
                                Hora: {formatearHora(citaSeleccionada.hora_inicio)}
                            </span>

                        </div>

                        <p className="text-[12.5px] leading-[1.7] text-[#075B70]">
                            Esta acción cambiará el estado de tu cita
                            y liberará el horario para que pueda ser
                            solicitado nuevamente.
                        </p>

                        {errorAccion && (

                            <div className="mt-[17px] flex items-start gap-[10px] rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-[14px] text-[12px] leading-[1.5] font-semibold text-[#B91C1C]">
                                <AlertCircle size={17} className="shrink-0" />
                                <span>{errorAccion}</span>
                            </div>

                        )}

                        <div className="mt-[25px] flex justify-end gap-[11px] border-t border-[#DCE8EF] pt-[19px] max-sm:flex-col-reverse">

                            <button
                                type="button"
                                className="inline-flex min-h-[43px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#DCE8EF] bg-white px-4 py-[10px] text-[12px] font-bold text-[#075B70] transition-colors duration-200 hover:bg-[#F3F9FC] hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full"
                                onClick={cerrarConfirmacion}
                                disabled={cancelando}
                            >
                                Volver
                            </button>

                            <button
                                type="button"
                                className="inline-flex min-h-[43px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#B91C1C] px-4 py-[10px] text-[12px] font-bold text-white shadow-xs transition-colors duration-200 hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full"
                                onClick={manejarCancelacion}
                                disabled={cancelando}
                            >
                                {cancelando ? (
                                    <>
                                        <LoaderCircle
                                            size={17}
                                            className="animate-spin"
                                        />
                                        Cancelando...
                                    </>
                                ) : (
                                    'Sí, cancelar cita'
                                )}
                            </button>

                        </div>

                    </section>

                </div>

            )}

        </PanelEstudiante>

    );

}

export default MisCitasEstudiante;