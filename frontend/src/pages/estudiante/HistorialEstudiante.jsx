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
    CalendarCheck2,
    Sparkles
} from 'lucide-react';

import { obtenerCitas } from '../../services/citaService';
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

const obtenerInformacionEstado = (estado) => {

    if (estado === 'finalizada') {
        return {
            texto: 'Finalizada',
            badge: 'bg-[#E2F3F8] text-[#075B70] ring-1 ring-[#075B70]/30',
            bordeIzquierdo: 'border-l-[#075B70]',
            icono: CheckCircle2
        };
    }

    return {
        texto: 'Cancelada',
        badge: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]',
        bordeIzquierdo: 'border-l-[#EF4444]',
        icono: XCircle
    };

};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

const HistorialEstudiante = () => {

    const [citas, setCitas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // ======================================
    // CONSULTAR HISTORIAL
    // ======================================

    const cargarHistorial = async () => {

        try {

            setCargando(true);
            setError('');

            const respuesta = await obtenerCitas();

            const historial = (Array.isArray(respuesta) ? respuesta : [])
                .filter((cita) =>
                    ['finalizada', 'cancelada'].includes(cita.estado)
                )
                .sort((a, b) => {

                    const fechaA = new Date(
                        `${String(a.fecha).split('T')[0]}T${a.hora_inicio || '00:00:00'}`
                    );

                    const fechaB = new Date(
                        `${String(b.fecha).split('T')[0]}T${b.hora_inicio || '00:00:00'}`
                    );

                    return fechaB - fechaA;

                });

            setCitas(historial);

        } catch (error) {

            console.error('Error al consultar el historial:', error);

            setError(
                error.message ||
                'No fue posible cargar el historial de citas.'
            );

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {
        cargarHistorial();
    }, []);

    // ======================================
    // CONTADORES
    // ======================================

    const totalFinalizadas = citas.filter(
        (cita) => cita.estado === 'finalizada'
    ).length;

    const totalCanceladas = citas.filter(
        (cita) => cita.estado === 'cancelada'
    ).length;

    return (

        <PanelEstudiante titulo="Historial">

            <div className="w-full text-[#092C4C]">

                {/* ENCABEZADO */}

                <section className="relative mb-8 flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/35 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#EEF7F3] backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            Registro de atenciones
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Historial de citas
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Consulta el registro de tus citas anteriores,
                            incluyendo las atenciones finalizadas y las
                            citas que fueron canceladas.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/12 px-4 py-[10px] text-[12px] font-bold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:self-start"
                        onClick={cargarHistorial}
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

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/60 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                            <div className="absolute inset-x-0 top-0 h-1 bg-[#092C4C]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-bold text-[#075B70]">
                                    Total de registros
                                </span>
                                <History size={18} className="text-[#092C4C]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#092C4C]">
                                {citas.length}
                            </span>
                        </div>

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#E2F3F8]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#075B70] to-[#64C9E8]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-bold text-[#075B70]">
                                    Citas finalizadas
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
                                    Citas canceladas
                                </span>
                                <XCircle size={18} className="text-[#B91C1C]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#B91C1C]">
                                {totalCanceladas}
                            </span>
                        </div>

                    </section>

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
                                Consultando tu historial
                            </h3>

                            <p className="max-w-[430px] text-[13px] leading-[1.7] text-[#075B70]">
                                Estamos buscando tus citas anteriores.
                            </p>

                        </div>

                    )}

                    {/* ERROR */}

                    {!cargando && error && (

                        <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[18px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_10px_26px_rgba(9,44,76,0.06)]">

                            <AlertCircle size={36} className="mb-4 text-[#B91C1C]" />

                            <h3 className="mb-[9px] text-[17px] font-bold text-[#092C4C]">
                                No fue posible cargar el historial
                            </h3>

                            <p className="max-w-[430px] text-[13px] leading-[1.7] text-[#075B70]">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={cargarHistorial}
                                className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#087F65] px-[18px] py-[11px] text-[12px] font-bold text-white shadow-sm transition-colors duration-200 hover:bg-[#092C4C]"
                            >
                                <RefreshCw size={16} />
                                Intentar nuevamente
                            </button>

                        </div>

                    )}

                    {/* SIN REGISTROS */}

                    {!cargando && !error && citas.length === 0 && (

                        <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[18px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_10px_26px_rgba(9,44,76,0.06)]">

                            <div className="mb-[18px] flex h-[67px] w-[67px] items-center justify-center rounded-[20px] border border-[#DCE8EF] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65] shadow-xs">
                                <History size={34} />
                            </div>

                            <h3 className="mb-[9px] text-[17px] font-bold text-[#092C4C]">
                                Aún no tienes registros
                            </h3>

                            <p className="max-w-[430px] text-[13px] leading-[1.7] text-[#075B70]">
                                Cuando tus citas sean finalizadas o
                                canceladas, aparecerán aquí para que
                                puedas consultar su información.
                            </p>

                        </div>

                    )}

                    {/* LISTADO */}

                    {!cargando && !error && citas.length > 0 && (

                        <div className="flex flex-col gap-[18px]">

                            {citas.map((cita) => {

                                const informacionEstado =
                                    obtenerInformacionEstado(cita.estado);

                                const IconoEstado = informacionEstado.icono;

                                return (

                                    <article
                                        className={`rounded-[18px] border border-[#DCE8EF] border-l-4 ${informacionEstado.bordeIzquierdo} bg-gradient-to-b from-white to-[#F3F9FC]/45 px-[25px] py-[23px] shadow-[0_8px_24px_rgba(9,44,76,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(9,44,76,0.11)] max-sm:px-4 max-sm:py-[19px]`}
                                        key={cita.id_cita}
                                    >

                                        {/* FECHA Y ESTADO */}

                                        <div className="flex items-center justify-between gap-[15px] border-b border-[#DCE8EF] pb-[18px] max-sm:items-start">

                                            <div className="flex min-w-0 items-center gap-[11px]">

                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#092C4C] to-[#075B70] text-[#A8D94F] shadow-2xs">
                                                    <CalendarCheck2 size={17} />
                                                </span>

                                                <div className="flex min-w-0 flex-col gap-[3px]">
                                                    <span className="text-[12px] font-semibold text-[#075B70]">
                                                        Atención registrada
                                                    </span>
                                                    <h3 className="text-[14px] leading-[1.5] font-bold text-[#092C4C] capitalize max-sm:text-[13px]">
                                                        {formatearFecha(cita.fecha)}
                                                    </h3>
                                                </div>

                                            </div>

                                            <span
                                                className={`inline-flex items-center gap-[6px] rounded-[20px] px-3.5 py-[7px] text-[11px] font-bold whitespace-nowrap shadow-2xs max-sm:px-[10px] max-sm:py-[6px] ${informacionEstado.badge}`}
                                            >
                                                <IconoEstado size={15} />
                                                {informacionEstado.texto}
                                            </span>

                                        </div>

                                        {/* INFORMACIÓN */}

                                        <div className="grid grid-cols-3 gap-5 pt-[21px] max-md:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-[14px]">

                                            <div className="flex min-w-0 items-center gap-[13px] rounded-xl bg-[#F3F9FC]/60 p-2.5 ring-1 ring-[#DCE8EF]/70">

                                                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65] shadow-2xs">
                                                    <UserRound size={19} />
                                                </div>

                                                <div className="flex min-w-0 flex-col gap-[3px]">
                                                    <span className="text-[11px] font-semibold text-[#075B70]">
                                                        Profesional
                                                    </span>
                                                    <strong className="text-[13px] leading-[1.5] font-bold break-words text-[#092C4C]">
                                                        {cita.nombre_profesional || 'No disponible'}
                                                    </strong>
                                                </div>

                                            </div>

                                            <div className="flex min-w-0 items-center gap-[13px] rounded-xl bg-[#F3F9FC]/60 p-2.5 ring-1 ring-[#DCE8EF]/70">

                                                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#E2F3F8] to-[#CBE6DC]/50 text-[#075B70] shadow-2xs">
                                                    <Clock3 size={19} />
                                                </div>

                                                <div className="flex min-w-0 flex-col gap-[3px]">
                                                    <span className="text-[11px] font-semibold text-[#075B70]">
                                                        Hora
                                                    </span>
                                                    <strong className="text-[13px] leading-[1.5] font-bold break-words text-[#092C4C]">
                                                        {formatearHora(cita.hora_inicio)}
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
                                                            : 'No disponible'}
                                                    </strong>
                                                </div>

                                            </div>

                                        </div>

                                        {/* MOTIVO DE CONSULTA */}

                                        <div className="mt-[18px] rounded-[12px] border border-[#DCE8EF] bg-[#F3F9FC] px-[17px] py-[15px] max-sm:p-[14px]">

                                            <div className="mb-[9px] flex items-center gap-2 text-[12px] font-bold text-[#092C4C]">
                                                <FileText size={17} className="text-[#087F65]" />
                                                <span>Motivo de consulta</span>
                                            </div>

                                            <p className="text-[13px] leading-[1.7] break-words text-[#075B70]">
                                                {cita.motivo_consulta ||
                                                    'No se registró un motivo de consulta.'}
                                            </p>

                                        </div>

                                    </article>

                                );

                            })}

                        </div>

                    )}

                </section>

            </div>

        </PanelEstudiante>

    );

};

export default HistorialEstudiante;