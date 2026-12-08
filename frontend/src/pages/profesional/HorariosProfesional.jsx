import { useEffect, useState } from 'react';

import {
    CalendarDays,
    Clock3,
    Plus,
    RefreshCw,
    LoaderCircle,
    AlertCircle,
    CheckCircle2,
    CalendarCheck,
    Ban,
    RotateCcw,
    Sparkles
} from 'lucide-react';

import PanelProfesional from '../../components/profesional/PanelProfesional';

import {
    obtenerMisHorarios,
    crearHorario,
    cambiarEstadoHorario
} from '../../services/horarioService';

function HorariosProfesional() {

    const [horarios, setHorarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [actualizandoId, setActualizandoId] = useState(null);

    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const [fecha, setFecha] = useState('');
    const [horaInicio, setHoraInicio] = useState('08:00');
    const [duracion, setDuracion] = useState('60');

    // ==========================================
    // CONSULTAR HORARIOS DEL PROFESIONAL
    // ==========================================

    const cargarHorarios = async () => {

        try {

            setCargando(true);
            setError('');

            const respuesta = await obtenerMisHorarios();

            const listaHorarios = Array.isArray(respuesta)
                ? respuesta
                : Array.isArray(respuesta?.horarios)
                    ? respuesta.horarios
                    : [];

            setHorarios(listaHorarios);

        } catch (err) {

            console.error('Error al consultar horarios:', err);

            setError(
                err.message || 'No fue posible consultar los horarios.'
            );

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {
        cargarHorarios();
    }, []);

    // ==========================================
    // REGISTRAR HORARIO
    // ==========================================

    const manejarRegistro = async (e) => {

        e.preventDefault();

        setError('');
        setMensaje('');

        if (!fecha || !horaInicio || !duracion) {
            setError('Completa todos los campos.');
            return;
        }

        try {

            setGuardando(true);

            await crearHorario({
                fecha,
                hora_inicio: horaInicio,
                duracion_minutos: Number(duracion)
            });

            setMensaje('El horario se registró correctamente.');

            setFecha('');
            setHoraInicio('08:00');
            setDuracion('60');

            await cargarHorarios();

        } catch (err) {

            console.error('Error al registrar horario:', err);

            setError(
                err.message || 'No fue posible registrar el horario.'
            );

        } finally {

            setGuardando(false);

        }

    };

    // ==========================================
    // BLOQUEAR O HABILITAR HORARIO
    // ==========================================

    const manejarCambioEstado = async (horario) => {

        setError('');
        setMensaje('');

        const nuevoEstado = horario.estado === 'disponible'
            ? 'bloqueado'
            : 'disponible';

        try {

            setActualizandoId(horario.id_horario);

            const respuesta = await cambiarEstadoHorario(
                horario.id_horario,
                nuevoEstado
            );

            setMensaje(
                respuesta?.mensaje ||
                (
                    nuevoEstado === 'bloqueado'
                        ? 'Horario bloqueado correctamente.'
                        : 'Horario habilitado correctamente.'
                )
            );

            await cargarHorarios();

        } catch (err) {

            console.error('Error al cambiar el estado del horario:', err);

            setError(
                err.message || 'No fue posible actualizar el horario.'
            );

        } finally {

            setActualizandoId(null);

        }

    };

    // ==========================================
    // FORMATEAR FECHA
    // ==========================================

    const formatearFecha = (fecha) => {

        const fechaLimpia = String(fecha).split('T')[0];

        const [anio, mes, dia] = fechaLimpia.split('-');

        return new Date(
            Number(anio),
            Number(mes) - 1,
            Number(dia)
        ).toLocaleDateString('es-CO', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

    };

    // ==========================================
    // FECHA MÍNIMA DEL FORMULARIO
    // ==========================================

    const obtenerFechaActual = () => {

        const hoy = new Date();

        const anio = hoy.getFullYear();
        const mes = String(hoy.getMonth() + 1).padStart(2, '0');
        const dia = String(hoy.getDate()).padStart(2, '0');

        return `${anio}-${mes}-${dia}`;

    };

    // ==========================================
    // CONTADORES
    // ==========================================

    const totalDisponibles = horarios.filter(
        (horario) => horario.estado === 'disponible'
    ).length;

    const totalBloqueados = horarios.filter(
        (horario) => horario.estado === 'bloqueado'
    ).length;

    return (

        <PanelProfesional titulo="Horarios">

            <div className="w-full px-[38px] pt-[34px] pb-[45px] text-[#092C4C] max-md:px-6 max-md:pt-7 max-md:pb-[35px] max-sm:px-4 max-sm:pt-6 max-sm:pb-[30px]">

                {/* ENCABEZADO */}

                <div className="relative mb-[30px] flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/30 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#A8D94F]/35 bg-white/10 px-3 py-1 text-[10px] font-extrabold tracking-[1.7px] text-[#EEF7F3] uppercase">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            ORGANIZACIÓN DE AGENDA
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Mis horarios
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Administra tus espacios disponibles para
                            la atención de los miembros de la universidad.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[11px] border border-[#A8D94F]/50 bg-[#092C4C]/75 px-4 py-[11px] text-[12px] font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#087F65] disabled:cursor-not-allowed disabled:opacity-60 max-sm:px-[13px] max-sm:py-[9px] max-sm:text-[11px]"
                        onClick={cargarHorarios}
                        disabled={cargando || actualizandoId !== null}
                    >
                        <RefreshCw size={16} className="text-[#A8D94F]" />
                        Actualizar
                    </button>

                </div>

                {/* FORMULARIO */}

                <section className="relative mb-8 overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-white p-[26px] shadow-[0_8px_24px_rgba(9,44,76,0.05)] max-sm:px-4 max-sm:py-5">

                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65]" />

                    <div className="mb-[25px] flex items-center gap-[13px]">

                        <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#087F65] to-[#075B70] text-[#A8D94F] shadow-2xs">
                            <Plus size={21} />
                        </div>

                        <div>

                            <h2 className="mb-1 text-[17px] font-extrabold text-[#092C4C]">
                                Registrar nuevo horario
                            </h2>

                            <p className="text-[12px] leading-[1.5] text-[#075B70]">
                                Agrega un espacio para recibir nuevas citas.
                            </p>

                        </div>

                    </div>

                    <form
                        className="grid grid-cols-3 items-end gap-[17px] max-md:grid-cols-2 max-sm:grid-cols-1"
                        onSubmit={manejarRegistro}
                    >

                        <div className="flex min-w-0 flex-col gap-[9px]">

                            <label
                                htmlFor="fecha-horario"
                                className="text-[12px] font-bold text-[#092C4C]"
                            >
                                Fecha
                            </label>

                            <input
                                id="fecha-horario"
                                type="date"
                                className="min-h-[44px] w-full rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC]/60 px-3 py-[10px] text-[13px] text-[#092C4C] outline-none transition-all duration-200 focus:border-[#075B70] focus:bg-white focus:shadow-[0_0_0_3px_rgba(100,201,232,0.25)]"
                                value={fecha}
                                min={obtenerFechaActual()}
                                onChange={(e) => setFecha(e.target.value)}
                                required
                            />

                        </div>

                        <div className="flex min-w-0 flex-col gap-[9px]">

                            <label
                                htmlFor="hora-horario"
                                className="text-[12px] font-bold text-[#092C4C]"
                            >
                                Hora de inicio
                            </label>

                            <input
                                id="hora-horario"
                                type="time"
                                className="min-h-[44px] w-full rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC]/60 px-3 py-[10px] text-[13px] text-[#092C4C] outline-none transition-all duration-200 focus:border-[#075B70] focus:bg-white focus:shadow-[0_0_0_3px_rgba(100,201,232,0.25)]"
                                value={horaInicio}
                                onChange={(e) => setHoraInicio(e.target.value)}
                                required
                            />

                        </div>

                        <div className="flex min-w-0 flex-col gap-[9px]">

                            <label
                                htmlFor="duracion-horario"
                                className="text-[12px] font-bold text-[#092C4C]"
                            >
                                Duración
                            </label>

                            <select
                                id="duracion-horario"
                                className="min-h-[44px] w-full rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC]/60 px-3 py-[10px] text-[13px] text-[#092C4C] outline-none transition-all duration-200 focus:border-[#075B70] focus:bg-white focus:shadow-[0_0_0_3px_rgba(100,201,232,0.25)]"
                                value={duracion}
                                onChange={(e) => setDuracion(e.target.value)}
                                required
                            >
                                <option value="30">30 minutos</option>
                                <option value="45">45 minutos</option>
                                <option value="60">60 minutos</option>
                                <option value="90">90 minutos</option>
                                <option value="120">120 minutos</option>
                            </select>

                        </div>

                        <button
                            type="submit"
                            className="col-span-full inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 justify-self-start rounded-[10px] border-0 bg-[#087F65] px-[18px] py-[11px] text-[12px] font-bold text-white shadow-xs transition-colors duration-200 hover:bg-[#092C4C] disabled:cursor-not-allowed disabled:opacity-65 max-sm:col-auto max-sm:w-full"
                            disabled={guardando || actualizandoId !== null}
                        >

                            {guardando ? (

                                <>
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                    Registrando...
                                </>

                            ) : (

                                <>
                                    <Plus size={17} />
                                    Agregar horario
                                </>

                            )}

                        </button>

                    </form>

                    {/* MENSAJES */}

                    {error && (

                        <div className="mt-[19px] flex items-start gap-[10px] rounded-[11px] border border-[#FECACA] bg-[#FEF2F2] px-[15px] py-[13px] text-[12px] leading-[1.5] font-semibold text-[#B91C1C]">

                            <AlertCircle size={18} className="shrink-0" />

                            <span>{error}</span>

                        </div>

                    )}

                    {mensaje && (

                        <div className="mt-[19px] flex items-start gap-[10px] rounded-[11px] border border-[#087F65]/30 bg-[#E3F4EE] px-[15px] py-[13px] text-[12px] leading-[1.5] font-semibold text-[#092C4C]">

                            <CheckCircle2 size={18} className="shrink-0 text-[#087F65]" />

                            <span>{mensaje}</span>

                        </div>

                    )}

                </section>

                {/* LISTADO DE HORARIOS */}

                <section className="w-full">

                    <div className="mb-5 flex items-center justify-between gap-[15px] max-sm:flex-col max-sm:items-start">

                        <div>

                            <span className="mb-1 inline-block text-[10px] font-extrabold tracking-[1.6px] text-[#087F65] uppercase">
                                DISPONIBILIDAD
                            </span>

                            <h2 className="mb-1 text-[19px] font-extrabold text-[#092C4C]">
                                Mis horarios registrados
                            </h2>

                            <p className="text-[12px] leading-[1.5] text-[#075B70]">
                                Consulta y administra tus espacios de atención.
                            </p>

                        </div>

                        <div className="flex flex-wrap items-center gap-2 max-sm:items-start">

                            <span className="rounded-full bg-[#E3F4EE] px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-[#087F65] ring-1 ring-[#087F65]/25">
                                {totalDisponibles} disponibles
                            </span>

                            <span className="rounded-full bg-[#FEF2F2] px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-[#B91C1C] ring-1 ring-[#FECACA]">
                                {totalBloqueados} bloqueados
                            </span>

                        </div>

                    </div>

                    {cargando ? (

                        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                            <LoaderCircle
                                size={30}
                                className="mb-[15px] animate-spin text-[#087F65]"
                            />

                            <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                                Consultando horarios
                            </h3>

                            <p className="max-w-[400px] text-[12px] leading-[1.7] text-[#075B70]">
                                Espera un momento, estamos cargando tu disponibilidad.
                            </p>

                        </div>

                    ) : error && horarios.length === 0 ? (

                        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                            <AlertCircle size={32} className="mb-[15px] text-[#B91C1C]" />

                            <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                                No fue posible cargar los horarios
                            </h3>

                            <p className="max-w-[400px] text-[12px] leading-[1.7] text-[#075B70]">
                                {error}
                            </p>

                            <button
                                type="button"
                                className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC] px-4 py-[11px] text-[12px] font-bold text-[#092C4C] transition-colors duration-200 hover:border-[#075B70] hover:bg-white"
                                onClick={cargarHorarios}
                            >
                                Intentar nuevamente
                            </button>

                        </div>

                    ) : horarios.length === 0 ? (

                        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                            <CalendarCheck size={35} className="mb-[15px] text-[#087F65]" />

                            <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                                No tienes horarios registrados
                            </h3>

                            <p className="max-w-[400px] text-[12px] leading-[1.7] text-[#075B70]">
                                Cuando registres nuevos espacios,
                                aparecerán aquí.
                            </p>

                        </div>

                    ) : (

                        <div className="flex flex-col gap-[13px]">

                            {horarios.map((horario) => {

                                const estaBloqueado = horario.estado === 'bloqueado';

                                return (

                                    <article
                                        className={`flex items-center gap-[17px] rounded-[16px] border border-[#DCE8EF] border-l-4 px-[21px] py-[19px] shadow-[0_6px_20px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(9,44,76,0.09)] max-sm:flex-wrap max-sm:p-4 ${
                                            estaBloqueado
                                                ? 'border-l-[#EF4444] bg-gradient-to-r from-[#FEF2F2]/40 via-white to-white'
                                                : 'border-l-[#087F65] bg-gradient-to-r from-[#E3F4EE]/35 via-white to-white'
                                        }`}
                                        key={horario.id_horario}
                                    >

                                        <div
                                            className={`flex h-[47px] w-[47px] shrink-0 items-center justify-center rounded-[13px] ${
                                                estaBloqueado
                                                    ? 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]'
                                                    : 'bg-[#E3F4EE] text-[#087F65]'
                                            }`}
                                        >
                                            <CalendarDays size={22} />
                                        </div>

                                        <div className="min-w-0 flex-1">

                                            <h3 className="mb-[7px] text-[14px] font-bold text-[#092C4C] capitalize">
                                                {formatearFecha(horario.fecha)}
                                            </h3>

                                            <div className="flex flex-wrap gap-4">

                                                <span className="inline-flex items-center gap-1.5 text-[12px] text-[#075B70]">
                                                    <Clock3 size={15} className="text-[#087F65]" />
                                                    {String(horario.hora_inicio).slice(0, 5)}
                                                </span>

                                                <span className="inline-flex items-center gap-1.5 text-[12px] text-[#075B70]">
                                                    Duración: {horario.duracion_minutos} minutos
                                                </span>

                                            </div>

                                        </div>

                                        <span
                                            className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap max-sm:ml-16 ${
                                                estaBloqueado
                                                    ? 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]'
                                                    : 'bg-[#E3F4EE] text-[#087F65] ring-1 ring-[#087F65]/25'
                                            }`}
                                        >
                                            {estaBloqueado ? 'Bloqueado' : 'Disponible'}
                                        </span>

                                        <button
                                            type="button"
                                            className={`inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border px-3.5 py-2 text-[11px] font-bold whitespace-nowrap transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 max-sm:ml-0 max-sm:w-full ${
                                                estaBloqueado
                                                    ? 'border-[#087F65]/30 bg-[#E3F4EE] text-[#087F65] hover:bg-[#087F65] hover:text-white'
                                                    : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white'
                                            }`}
                                            onClick={() => manejarCambioEstado(horario)}
                                            disabled={
                                                actualizandoId !== null ||
                                                guardando
                                            }
                                        >

                                            {actualizandoId === horario.id_horario ? (

                                                <>
                                                    <LoaderCircle
                                                        size={16}
                                                        className="animate-spin"
                                                    />
                                                    Actualizando...
                                                </>

                                            ) : horario.estado === 'disponible' ? (

                                                <>
                                                    <Ban size={16} />
                                                    Bloquear
                                                </>

                                            ) : (

                                                <>
                                                    <RotateCcw size={16} />
                                                    Habilitar
                                                </>

                                            )}

                                        </button>

                                    </article>

                                );

                            })}

                        </div>

                    )}

                </section>

            </div>

        </PanelProfesional>

    );

}

export default HorariosProfesional;