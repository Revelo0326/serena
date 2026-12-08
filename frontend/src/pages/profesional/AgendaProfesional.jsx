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
    Sparkles
} from 'lucide-react';

import { obtenerCitas } from '../../services/citaService';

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
// OBTENER INFORMACIÓN DEL ESTADO
// ==========================================

const obtenerEstado = (estado) => {

    const estados = {
        programada: {
            texto: 'Programada',
            badge: 'bg-[#E3F4EE] text-[#087F65] ring-1 ring-[#087F65]/30',
            bordeIzquierdo: 'border-l-4 border-l-[#087F65]'
        },
        cancelada: {
            texto: 'Cancelada',
            badge: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]',
            bordeIzquierdo: 'border-l-4 border-l-[#EF4444]'
        },
        finalizada: {
            texto: 'Finalizada',
            badge: 'bg-[#E2F3F8] text-[#075B70] ring-1 ring-[#075B70]/30',
            bordeIzquierdo: 'border-l-4 border-l-[#075B70]'
        }
    };

    return (
        estados[estado] || {
            texto: estado,
            badge: 'bg-[#F3F9FC] text-[#092C4C] ring-1 ring-[#DCE8EF]',
            bordeIzquierdo: 'border-l-4 border-l-[#092C4C]'
        }
    );

};

// ==========================================
// ORDENAR CITAS POR FECHA Y HORA
// ==========================================

const ordenarCitas = (citas) => {

    return [...citas].sort((a, b) => {

        const fechaA = `${a.fecha}T${a.hora_inicio}`;
        const fechaB = `${b.fecha}T${b.hora_inicio}`;

        return fechaA.localeCompare(fechaB);

    });

};

// ==========================================
// COMPONENTE AGENDA PROFESIONAL
// ==========================================

function AgendaProfesional() {

    const [citas, setCitas] = useState([]);

    const [cargando, setCargando] = useState(true);

    const [error, setError] = useState('');

    // ==========================================
    // CONSULTAR CITAS
    // ==========================================

    const cargarCitas = async () => {

        try {

            setCargando(true);
            setError('');

            const resultado = await obtenerCitas();

            setCitas(
                ordenarCitas(
                    Array.isArray(resultado) ? resultado : []
                )
            );

        } catch (error) {

            setError(
                error.message || 'No fue posible consultar la agenda.'
            );

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {

        cargarCitas();

    }, []);

    // ==========================================
    // SEPARAR CITAS POR ESTADO
    // ==========================================

    const citasProgramadas = citas.filter(
        (cita) => cita.estado === 'programada'
    );

    const citasFinalizadas = citas.filter(
        (cita) => cita.estado === 'finalizada'
    );

    const citasCanceladas = citas.filter(
        (cita) => cita.estado === 'cancelada'
    );

    return (

        <PanelProfesional titulo="Agenda">

            <main className="w-full bg-[radial-gradient(circle_at_top_right,rgba(100,201,232,0.12),transparent_38%),linear-gradient(180deg,#F3F9FC_0%,#FFFFFF_45%,#F3F9FC_100%)] px-[38px] pt-[34px] pb-[45px] text-[#092C4C] max-md:px-6 max-md:pt-7 max-md:pb-[35px] max-sm:px-4 max-sm:pt-6 max-sm:pb-[30px]">

                {/* ENCABEZADO CON PROFUNDIDAD */}
                <section className="relative mb-8 flex items-center justify-between gap-[25px] overflow-hidden rounded-[22px] border border-[#64C9E8]/25 bg-[radial-gradient(circle_at_88%_20%,rgba(100,201,232,0.22),transparent_42%),radial-gradient(circle_at_95%_90%,rgba(168,217,79,0.20),transparent_45%),linear-gradient(125deg,#092C4C_0%,#075B70_55%,#087F65_100%)] px-7 py-6 text-white shadow-[0_18px_38px_rgba(9,44,76,0.18)] max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 right-24 h-64 w-64 rounded-full border border-white/10" />

                    <div className="relative z-10">

                        <span className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#64C9E8]/35 bg-[#092C4C]/55 px-3 py-1 text-[10px] font-extrabold tracking-[1.6px] text-[#EEF7F3] backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            ORGANIZACIÓN PROFESIONAL
                        </span>

                        <h1 className="mb-2 text-[29px] font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Mi agenda
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Consulta las citas asignadas, revisa la
                            información de cada estudiante y organiza
                            tus próximas atenciones.
                        </p>

                    </div>

                    <div className="relative z-10 flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-[18px] border border-[#A8D94F]/40 bg-[#092C4C]/70 text-[#A8D94F] shadow-lg backdrop-blur-xs max-sm:h-12 max-sm:w-12 max-sm:rounded-[14px]">
                        <CalendarCheck size={30} />
                    </div>

                </section>

                {/* RESUMEN CON RELIEVE */}
                {!cargando && !error && (

                    <section className="mb-7 grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-sm:gap-3">

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/60 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)] max-sm:px-4">
                            <div className="absolute inset-x-0 top-0 h-1 bg-[#092C4C]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-[#075B70]">
                                    Citas registradas
                                </span>
                                <span className="h-2.5 w-2.5 rounded-full bg-[#092C4C]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#092C4C] max-sm:text-[23px]">
                                {citas.length}
                            </span>
                        </div>

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#E3F4EE]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)] max-sm:px-4">
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#087F65] to-[#A8D94F]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-[#075B70]">
                                    Programadas
                                </span>
                                <span className="h-2.5 w-2.5 rounded-full bg-[#A8D94F]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#087F65] max-sm:text-[23px]">
                                {citasProgramadas.length}
                            </span>
                        </div>

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#E2F3F8]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)] max-sm:px-4">
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#075B70] to-[#64C9E8]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-[#075B70]">
                                    Finalizadas
                                </span>
                                <span className="h-2.5 w-2.5 rounded-full bg-[#64C9E8]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#075B70] max-sm:text-[23px]">
                                {citasFinalizadas.length}
                            </span>
                        </div>

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#FEF2F2]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)] max-sm:px-4">
                            <div className="absolute inset-x-0 top-0 h-1 bg-[#EF4444]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-[#075B70]">
                                    Canceladas
                                </span>
                                <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#B91C1C] max-sm:text-[23px]">
                                {citasCanceladas.length}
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
                                Consultando tu agenda
                            </h3>

                            <p className="max-w-[430px] text-[13px] leading-[1.7] text-[#075B70]">
                                Estamos buscando las citas asignadas
                                a tu perfil profesional.
                            </p>

                        </div>

                    )}

                    {/* ERROR */}
                    {!cargando && error && (

                        <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[18px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_10px_26px_rgba(9,44,76,0.06)]">

                            <AlertCircle size={36} className="mb-4 text-[#B91C1C]" />

                            <h3 className="mb-[9px] text-[17px] font-bold text-[#092C4C]">
                                No pudimos cargar tu agenda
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
                                Aún no tienes citas asignadas
                            </h3>

                            <p className="max-w-[430px] text-[13px] leading-[1.7] text-[#075B70]">
                                Cuando un miembro de la universidad
                                reserve una cita contigo, aparecerá
                                aquí la información correspondiente.
                            </p>

                        </div>

                    )}

                    {/* LISTADO */}
                    {!cargando && !error && citas.length > 0 && (

                        <>

                            <div className="mt-8 mb-5 flex items-center justify-between">

                                <div>

                                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[10px] font-extrabold tracking-[1.7px] text-[#087F65] ring-1 ring-[#DCE8EF] shadow-2xs">
                                        <span className="h-2 w-2 rounded-full bg-[#A8D94F]" />
                                        SEGUIMIENTO DE CITAS
                                    </span>

                                    <h2 className="mt-2 mb-1 text-[21px] font-bold tracking-[-0.6px] text-[#092C4C]">
                                        Citas registradas
                                    </h2>

                                    <p className="text-[12px] leading-[1.6] text-[#075B70]">
                                        Consulta los detalles de las
                                        personas que tienen una cita
                                        asignada contigo.
                                    </p>

                                </div>

                            </div>

                            <div className="flex flex-col gap-[18px]">

                                {citas.map((cita) => {

                                    const estadoInfo = obtenerEstado(cita.estado);

                                    return (

                                        <article
                                            className={`rounded-[18px] border border-[#DCE8EF] ${estadoInfo.bordeIzquierdo} bg-gradient-to-b from-white to-[#F3F9FC]/45 px-[25px] py-[23px] shadow-[0_8px_24px_rgba(9,44,76,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#075B70]/50 hover:shadow-[0_14px_30px_rgba(9,44,76,0.11)] max-sm:px-4 max-sm:py-[19px]`}
                                            key={cita.id_cita}
                                        >

                                            {/* FECHA Y ESTADO */}
                                            <div className="flex items-center justify-between gap-[15px] border-b border-[#DCE8EF] pb-[18px] max-sm:items-start">

                                                <div className="flex items-center gap-[11px] text-[14px] font-bold text-[#092C4C] capitalize max-sm:items-start max-sm:text-[12px]">

                                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#092C4C] to-[#075B70] text-[#A8D94F] shadow-2xs">
                                                        <CalendarDays size={17} />
                                                    </span>

                                                    <span>
                                                        {formatearFecha(cita.fecha)}
                                                    </span>

                                                </div>

                                                <span
                                                    className={`inline-flex items-center rounded-[20px] px-3.5 py-[7px] text-[11px] font-bold whitespace-nowrap shadow-2xs max-sm:px-[9px] max-sm:py-[6px] max-sm:text-[10px] ${estadoInfo.badge}`}
                                                >
                                                    {estadoInfo.texto}
                                                </span>

                                            </div>

                                            {/* INFORMACIÓN */}
                                            <div className="grid grid-cols-2 gap-6 pt-[21px] max-md:gap-5 max-sm:grid-cols-1 max-sm:gap-[18px]">

                                                <div className="flex min-w-0 items-center gap-[13px] rounded-xl bg-[#F3F9FC]/60 p-2.5 ring-1 ring-[#DCE8EF]/70">

                                                    <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65] shadow-2xs">
                                                        <UserRound size={19} />
                                                    </div>

                                                    <div className="flex min-w-0 flex-col gap-[3px]">

                                                        <span className="text-[11px] font-semibold text-[#075B70]">
                                                            Miembro de la universidad
                                                        </span>

                                                        <strong className="text-[13px] leading-[1.5] font-bold break-words text-[#092C4C]">
                                                            {cita.nombre_estudiante || 'Nombre no disponible'}
                                                        </strong>

                                                    </div>

                                                </div>

                                                <div className="flex min-w-0 items-center gap-[13px] rounded-xl bg-[#F3F9FC]/60 p-2.5 ring-1 ring-[#DCE8EF]/70">

                                                    <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#E2F3F8] to-[#CBE6DC]/50 text-[#075B70] shadow-2xs">
                                                        <Clock3 size={19} />
                                                    </div>

                                                    <div className="flex min-w-0 flex-col gap-[3px]">

                                                        <span className="text-[11px] font-semibold text-[#075B70]">
                                                            Hora de atención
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
                                                        <Clock3 size={19} />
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

                                        </article>

                                    );

                                })}

                            </div>

                        </>

                    )}

                </section>

            </main>

        </PanelProfesional>

    );

}

export default AgendaProfesional;