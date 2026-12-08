import { useEffect, useState } from 'react';

import {
    Bell,
    Check,
    CheckCheck,
    CalendarDays,
    AlertCircle,
    LoaderCircle,
    RefreshCw,
    BellRing,
    Clock3,
    Sparkles
} from 'lucide-react';

import PanelProfesional from '../../components/profesional/PanelProfesional';

import {
    obtenerNotificaciones,
    marcarNotificacionLeida,
    marcarTodasLeidas
} from '../../services/notificacionService';

function NotificacionesProfesional() {

    const [notificaciones, setNotificaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [procesando, setProcesando] = useState(false);

    // ==========================================
    // CONSULTAR NOTIFICACIONES
    // ==========================================

    const cargarNotificaciones = async () => {

        try {

            setError('');

            const datos = await obtenerNotificaciones();

            setNotificaciones(
                Array.isArray(datos)
                    ? datos
                    : datos?.notificaciones || []
            );

        } catch (error) {

            setError(
                error.message || 'No fue posible cargar las notificaciones.'
            );

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {

        cargarNotificaciones();

    }, []);

    // ==========================================
    // CONTAR NOTIFICACIONES NO LEÍDAS
    // ==========================================

    const pendientes = notificaciones.filter(
        (notificacion) => !notificacion.leida
    ).length;

    // ==========================================
    // FORMATEAR FECHA
    // ==========================================

    const formatearFecha = (fecha) => {

        if (!fecha) {
            return 'Fecha no disponible';
        }

        return new Date(fecha).toLocaleString('es-CO', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

    };

    // ==========================================
    // MARCAR UNA NOTIFICACIÓN COMO LEÍDA
    // ==========================================

    const manejarMarcarLeida = async (idNotificacion) => {

        try {

            setError('');

            await marcarNotificacionLeida(idNotificacion);

            setNotificaciones((actuales) =>
                actuales.map((notificacion) =>
                    Number(notificacion.id_notificacion) === Number(idNotificacion)
                        ? { ...notificacion, leida: true }
                        : notificacion
                )
            );

        } catch (error) {

            setError(
                error.message || 'No fue posible actualizar la notificación.'
            );

        }

    };

    // ==========================================
    // MARCAR TODAS COMO LEÍDAS
    // ==========================================

    const manejarMarcarTodas = async () => {

        try {

            setProcesando(true);
            setError('');

            await marcarTodasLeidas();

            setNotificaciones((actuales) =>
                actuales.map((notificacion) => ({
                    ...notificacion,
                    leida: true
                }))
            );

        } catch (error) {

            setError(
                error.message || 'No fue posible actualizar las notificaciones.'
            );

        } finally {

            setProcesando(false);

        }

    };

    // ==========================================
    // ICONO SEGÚN TIPO DE NOTIFICACIÓN
    // ==========================================

    const obtenerIcono = (tipo) => {

        if (tipo?.toLowerCase().includes('cita')) {
            return <CalendarDays size={19} />;
        }

        return <Bell size={19} />;

    };

    // ==========================================
    // INTERFAZ
    // ==========================================

    return (

        <PanelProfesional titulo="Notificaciones">

            <section className="w-full px-[38px] pt-[34px] pb-[45px] text-[#092C4C] max-md:px-[22px] max-md:pt-[27px] max-md:pb-[35px] max-sm:px-[15px] max-sm:pt-[22px] max-sm:pb-[30px]">

                {/* ENCABEZADO */}

                <div className="relative mb-7 flex items-center justify-between gap-6 overflow-hidden rounded-[20px] border border-[#075B70]/30 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#A8D94F]/35 bg-white/10 px-3 py-1 text-[10px] font-extrabold tracking-[1.7px] text-[#EEF7F3] uppercase">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            COMUNICACIONES
                        </span>

                        <h1 className="m-0 text-[29px] leading-tight font-bold tracking-tight text-white max-sm:text-[24px]">
                            Notificaciones
                        </h1>

                        <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.65] text-[#F3F9FC]/90">
                            Consulta las novedades y actualizaciones
                            relacionadas con tu actividad en Serena.
                        </p>

                    </div>

                    <div className="relative z-10 flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-[16px] border border-[#A8D94F]/45 bg-[#092C4C]/70 text-[#A8D94F] shadow-lg backdrop-blur-xs">
                        <BellRing size={27} />
                    </div>

                </div>

                {/* RESUMEN */}

                <div className="mb-[27px] flex items-center gap-[15px] rounded-[16px] border border-[#DCE8EF] bg-gradient-to-r from-[#F3F9FC] via-white to-[#E3F4EE]/55 px-[22px] py-[19px] shadow-[0_6px_18px_rgba(9,44,76,0.05)] max-sm:flex-wrap max-sm:p-4">

                    <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#087F65] to-[#075B70] text-[#A8D94F] shadow-2xs">
                        <Bell size={21} />
                    </div>

                    <div className="flex flex-col gap-0.5">

                        <strong className="text-[25px] leading-none font-extrabold text-[#092C4C]">
                            {pendientes}
                        </strong>

                        <span className="mt-1 text-[12px] font-semibold text-[#075B70]">
                            {pendientes === 1
                                ? 'Notificación pendiente'
                                : 'Notificaciones pendientes'}
                        </span>

                    </div>

                    {pendientes > 0 && (

                        <button
                            type="button"
                            className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#087F65]/30 bg-white px-[15px] py-[10px] text-[12px] font-bold text-[#092C4C] shadow-2xs transition-all duration-200 hover:border-[#087F65] hover:bg-[#087F65] hover:text-white disabled:cursor-not-allowed disabled:opacity-60 max-sm:ml-0 max-sm:w-full max-sm:justify-center"
                            onClick={manejarMarcarTodas}
                            disabled={procesando}
                        >

                            {procesando ? (
                                <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                />
                            ) : (
                                <CheckCheck size={16} className="text-[#A8D94F]" />
                            )}

                            <span>Marcar todas como leídas</span>

                        </button>

                    )}

                </div>

                {/* LISTADO */}

                <div className="overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-white shadow-[0_8px_24px_rgba(9,44,76,0.06)]">

                    <div className="flex items-center justify-between gap-[15px] border-b border-[#DCE8EF] bg-gradient-to-r from-[#E2F3F8]/70 via-[#F3F9FC] to-[#E3F4EE]/50 px-6 py-[20px] max-sm:p-[17px]">

                        <div className="flex items-center gap-[13px]">
                            <h2 className="m-0 text-[16px] font-bold text-[#092C4C]">
                                Actividad reciente
                            </h2>

                            <span className="rounded-full bg-white px-3 py-1 text-[11.5px] font-bold text-[#075B70] ring-1 ring-[#DCE8EF]">
                                {notificaciones.length} notificaciones
                            </span>
                        </div>

                        <button
                            type="button"
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-[#DCE8EF] bg-white text-[#075B70] shadow-2xs transition-all duration-200 hover:border-[#087F65] hover:bg-[#087F65] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                            onClick={() => {
                                setCargando(true);
                                cargarNotificaciones();
                            }}
                            aria-label="Actualizar notificaciones"
                            disabled={cargando}
                        >
                            <RefreshCw size={17} />
                        </button>

                    </div>

                    {/* ERROR */}

                    {error && (

                        <div className="mx-[22px] my-[18px] flex items-center gap-[10px] rounded-[11px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-[14px] text-[13px] text-[#B91C1C]">

                            <AlertCircle size={19} className="shrink-0" />

                            <span className="flex-1">{error}</span>

                        </div>

                    )}

                    {/* CARGANDO */}

                    {cargando ? (

                        <div className="flex min-h-[230px] flex-col items-center justify-center gap-[13px] text-[#092C4C]">

                            <LoaderCircle
                                size={30}
                                className="animate-spin text-[#087F65]"
                            />

                            <p className="m-0 text-[13px] text-[#075B70]">
                                Cargando notificaciones...
                            </p>

                        </div>

                    ) : notificaciones.length === 0 ? (

                        /* SIN NOTIFICACIONES */

                        <div className="flex min-h-[270px] flex-col items-center justify-center p-[30px] text-center">

                            <div className="mb-[17px] flex h-[65px] w-[65px] items-center justify-center rounded-full bg-[#E3F4EE] text-[#087F65]">
                                <Bell size={29} />
                            </div>

                            <h3 className="m-0 mb-2 text-[15px] font-bold text-[#092C4C]">
                                No tienes notificaciones
                            </h3>

                            <p className="m-0 max-w-[380px] text-[12px] leading-[1.6] text-[#075B70]">
                                Cuando recibas novedades relacionadas
                                con tu actividad, aparecerán aquí.
                            </p>

                        </div>

                    ) : (

                        /* NOTIFICACIONES */

                        <div className="flex flex-col">

                            {notificaciones.map((notificacion) => (

                                <article
                                    key={notificacion.id_notificacion}
                                    className={`flex items-start gap-4 border-b border-[#DCE8EF] border-l-4 px-6 py-[22px] transition-all duration-200 last:border-b-0 hover:bg-[#F3F9FC]/60 max-sm:gap-3 max-sm:px-4 max-sm:py-[19px] ${
                                        notificacion.leida
                                            ? 'border-l-transparent bg-white'
                                            : 'border-l-[#087F65] bg-gradient-to-r from-[#E3F4EE]/35 via-white to-white'
                                    }`}
                                >

                                    <div
                                        className={`flex h-[43px] w-[43px] shrink-0 items-center justify-center rounded-[12px] max-sm:h-[38px] max-sm:w-[38px] ${
                                            notificacion.leida
                                                ? 'bg-[#F3F9FC] text-[#075B70] ring-1 ring-[#DCE8EF]'
                                                : 'bg-gradient-to-br from-[#087F65] to-[#075B70] text-[#A8D94F] shadow-2xs'
                                        }`}
                                    >
                                        {obtenerIcono(notificacion.tipo)}
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <div className="mb-[7px] flex flex-wrap items-center gap-[10px]">

                                            <h3 className="m-0 text-[14px] font-bold text-[#092C4C] max-sm:text-[13px]">
                                                {notificacion.titulo}
                                            </h3>

                                            {!notificacion.leida && (

                                                <span className="rounded-full bg-[#E3F4EE] px-2.5 py-0.5 text-[10px] font-bold text-[#087F65] ring-1 ring-[#087F65]/30">
                                                    Nueva
                                                </span>

                                            )}

                                        </div>

                                        <p className="m-0 text-[13px] leading-[1.6] break-words text-[#075B70]">
                                            {notificacion.mensaje}
                                        </p>

                                        <div className="mt-[14px] flex flex-wrap items-center justify-between gap-[13px] max-sm:flex-col max-sm:items-start">

                                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#075B70]">
                                                <Clock3 size={13} className="text-[#087F65]" />

                                                {formatearFecha(
                                                    notificacion.fecha_creacion
                                                )}
                                            </span>

                                            {!notificacion.leida && (

                                                <button
                                                    type="button"
                                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#DCE8EF] bg-[#F3F9FC] px-[11px] py-1.5 text-[11px] font-bold text-[#092C4C] transition-all duration-200 hover:border-[#087F65] hover:bg-[#087F65] hover:text-white"
                                                    onClick={() =>
                                                        manejarMarcarLeida(
                                                            notificacion.id_notificacion
                                                        )
                                                    }
                                                >

                                                    <Check size={15} />

                                                    Marcar como leída

                                                </button>

                                            )}

                                        </div>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                </div>

            </section>

        </PanelProfesional>

    );

}

export default NotificacionesProfesional;