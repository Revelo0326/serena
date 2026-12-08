import { useEffect, useState } from 'react';

import {
    Search,
    Users,
    Mail,
    Award,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    CalendarPlus,
    X,
    Clock3,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    Sparkles
} from 'lucide-react';

import { obtenerProfesionales } from '../../services/profesionalService';
import { obtenerHorariosDisponibles } from '../../services/horarioService';
import { solicitarCita } from '../../services/citaService';

import PanelEstudiante from '../../components/estudiante/PanelEstudiante';

// ==========================================
// FUNCIONES PARA MANEJAR FECHAS
// ==========================================

const obtenerFechaLocal = (fecha) => {

    if (!fecha) return '';

    return fecha.toString().split('T')[0];

};

const convertirFechaLocal = (fecha) => {

    const [anio, mes, dia] = fecha.split('-').map(Number);

    return new Date(anio, mes - 1, dia);

};

const formatearMes = (fecha) => {

    return fecha.toLocaleDateString('es-CO', {
        month: 'long',
        year: 'numeric'
    });

};

const formatearFechaCompleta = (fecha) => {

    return convertirFechaLocal(fecha).toLocaleDateString('es-CO', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });

};

const formatearHora = (hora) => {

    if (!hora) return '';

    const [horas, minutos] = hora.split(':').map(Number);

    const fecha = new Date();
    fecha.setHours(horas, minutos, 0, 0);

    return fecha.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

function ProfesionalesEstudiante() {

    const [profesionales, setProfesionales] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // ==========================================
    // ESTADOS PARA SOLICITUD DE CITAS
    // ==========================================

    const [modalAbierto, setModalAbierto] = useState(false);
    const [profesionalSeleccionado, setProfesionalSeleccionado] = useState(null);

    const [horarios, setHorarios] = useState([]);
    const [fechaSeleccionada, setFechaSeleccionada] = useState('');
    const [horarioSeleccionado, setHorarioSeleccionado] = useState('');

    const [mesCalendario, setMesCalendario] = useState(() => {
        const hoy = new Date();
        return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    });

    const [motivoConsulta, setMotivoConsulta] = useState('');

    const [cargandoHorarios, setCargandoHorarios] = useState(false);
    const [enviandoSolicitud, setEnviandoSolicitud] = useState(false);

    const [errorSolicitud, setErrorSolicitud] = useState('');
    const [exitoSolicitud, setExitoSolicitud] = useState('');

    // ==========================================
    // CONSULTAR PROFESIONALES
    // ==========================================

    const cargarProfesionales = async () => {

        try {

            setCargando(true);
            setError('');

            const respuesta = await obtenerProfesionales();

            setProfesionales(
                Array.isArray(respuesta) ? respuesta : []
            );

        } catch (error) {

            setError(
                error.message || 'No fue posible consultar los profesionales.'
            );

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {
        cargarProfesionales();
    }, []);

    // ==========================================
    // OBTENER FECHAS CON HORARIOS DISPONIBLES
    // ==========================================

    const fechasDisponibles = [
        ...new Set(
            horarios.map((horario) =>
                obtenerFechaLocal(horario.fecha)
            )
        )
    ].sort();

    // ==========================================
    // HORARIOS DE LA FECHA SELECCIONADA
    // ==========================================

    const horariosDeLaFecha = horarios
        .filter((horario) =>
            obtenerFechaLocal(horario.fecha) === fechaSeleccionada
        )
        .sort((a, b) =>
            a.hora_inicio.localeCompare(b.hora_inicio)
        );

    // ==========================================
    // GENERAR DÍAS DEL CALENDARIO
    // ==========================================

    const obtenerDiasCalendario = () => {

        const anio = mesCalendario.getFullYear();
        const mes = mesCalendario.getMonth();

        const primerDia = new Date(anio, mes, 1);
        const ultimoDia = new Date(anio, mes + 1, 0);

        // La semana comienza en lunes
        const espaciosIniciales = (primerDia.getDay() + 6) % 7;

        const dias = [];

        for (let i = 0; i < espaciosIniciales; i++) {
            dias.push(null);
        }

        for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
            dias.push(dia);
        }

        return dias;

    };

    const diasCalendario = obtenerDiasCalendario();

    // ==========================================
    // VERIFICAR SI UN DÍA TIENE HORARIOS
    // ==========================================

    const obtenerFechaDelDia = (dia) => {

        const anio = mesCalendario.getFullYear();
        const mes = String(mesCalendario.getMonth() + 1).padStart(2, '0');
        const numeroDia = String(dia).padStart(2, '0');

        return `${anio}-${mes}-${numeroDia}`;

    };

    const diaTieneHorarios = (dia) => {

        if (!dia) return false;

        return fechasDisponibles.includes(obtenerFechaDelDia(dia));

    };

    // ==========================================
    // ABRIR SOLICITUD DE CITA
    // ==========================================

    const abrirSolicitud = async (profesional) => {

        setProfesionalSeleccionado(profesional);

        setModalAbierto(true);
        setHorarios([]);
        setFechaSeleccionada('');
        setHorarioSeleccionado('');
        setMotivoConsulta('');

        setErrorSolicitud('');
        setExitoSolicitud('');

        try {

            setCargandoHorarios(true);

            const respuesta = await obtenerHorariosDisponibles(
                profesional.id_profesional
            );

            const listaHorarios = Array.isArray(respuesta)
                ? respuesta
                : [];

            setHorarios(listaHorarios);

            if (listaHorarios.length > 0) {

                const primeraFecha = obtenerFechaLocal(
                    listaHorarios[0].fecha
                );

                setFechaSeleccionada(primeraFecha);

                const fechaInicial = convertirFechaLocal(primeraFecha);

                setMesCalendario(
                    new Date(
                        fechaInicial.getFullYear(),
                        fechaInicial.getMonth(),
                        1
                    )
                );

            }

        } catch (error) {

            setErrorSolicitud(
                error.message || 'No fue posible consultar los horarios disponibles.'
            );

        } finally {

            setCargandoHorarios(false);

        }

    };

    // ==========================================
    // CERRAR SOLICITUD DE CITA
    // ==========================================

    const cerrarSolicitud = () => {

        if (enviandoSolicitud) return;

        setModalAbierto(false);
        setProfesionalSeleccionado(null);
        setHorarios([]);
        setFechaSeleccionada('');
        setHorarioSeleccionado('');
        setMotivoConsulta('');
        setErrorSolicitud('');
        setExitoSolicitud('');

    };

    // ==========================================
    // CAMBIAR MES DEL CALENDARIO
    // ==========================================

    const cambiarMes = (direccion) => {

        setMesCalendario((mesActual) => {
            return new Date(
                mesActual.getFullYear(),
                mesActual.getMonth() + direccion,
                1
            );
        });

        setFechaSeleccionada('');
        setHorarioSeleccionado('');

    };

    // ==========================================
    // SELECCIONAR FECHA Y HORARIO
    // ==========================================

    const seleccionarFecha = (fecha) => {

        setFechaSeleccionada(fecha);
        setHorarioSeleccionado('');
        setErrorSolicitud('');

    };

    const seleccionarHorario = (idHorario) => {

        setHorarioSeleccionado(String(idHorario));
        setErrorSolicitud('');

    };

    // ==========================================
    // ENVIAR SOLICITUD DE CITA
    // ==========================================

    const manejarSolicitud = async (e) => {

        e.preventDefault();

        setErrorSolicitud('');
        setExitoSolicitud('');

        if (!horarioSeleccionado) {
            setErrorSolicitud('Debes seleccionar un horario disponible.');
            return;
        }

        if (!motivoConsulta.trim()) {
            setErrorSolicitud('Debes escribir el motivo de consulta.');
            return;
        }

        if (motivoConsulta.trim().length < 10) {
            setErrorSolicitud(
                'El motivo de consulta debe tener al menos 10 caracteres.'
            );
            return;
        }

        try {

            setEnviandoSolicitud(true);

            await solicitarCita({
                id_horario: Number(horarioSeleccionado),
                motivo_consulta: motivoConsulta.trim()
            });

            setExitoSolicitud(
                '¡Tu solicitud de cita fue registrada correctamente!'
            );

            setHorarioSeleccionado('');
            setMotivoConsulta('');

            // ACTUALIZAR HORARIOS SIN ALTERAR EL RESULTADO DEL REGISTRO

            try {

                const respuesta = await obtenerHorariosDisponibles(
                    profesionalSeleccionado.id_profesional
                );

                const listaActualizada = Array.isArray(respuesta)
                    ? respuesta
                    : [];

                setHorarios(listaActualizada);

                if (fechaSeleccionada && !listaActualizada.some(
                    (horario) =>
                        obtenerFechaLocal(horario.fecha) === fechaSeleccionada
                )) {
                    setFechaSeleccionada('');
                }

            } catch (errorActualizacion) {

                console.error(
                    'La cita se registró, pero no se pudieron actualizar los horarios:',
                    errorActualizacion
                );

            }

        } catch (error) {

            setErrorSolicitud(
                error.message || 'No fue posible registrar la solicitud de cita.'
            );

        } finally {

            setEnviandoSolicitud(false);

        }

    };

    // ==========================================
    // FILTRAR PROFESIONALES
    // ==========================================

    const profesionalesFiltrados = profesionales.filter((profesional) => {

        const termino = busqueda.toLowerCase().trim();

        return (
            profesional.nombre_completo?.toLowerCase().includes(termino) ||
            profesional.especialidades?.toLowerCase().includes(termino)
        );

    });

    // ==========================================
    // INTERFAZ
    // ==========================================

    return (

        <PanelEstudiante titulo="Profesionales">

            <div className="w-full text-[#092C4C]">

                {/* ENCABEZADO */}

                <section className="relative mb-8 flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/35 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#EEF7F3] backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            Bienestar universitario
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Nuestros profesionales
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Conoce a los profesionales que están disponibles
                            para acompañarte y orientarte en tu bienestar.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/12 px-4 py-[10px] text-[12px] font-bold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:self-start"
                        onClick={cargarProfesionales}
                        disabled={cargando}
                    >
                        <RefreshCw
                            size={16}
                            className={`text-[#A8D94F] ${cargando ? 'animate-spin' : ''}`}
                        />
                        Actualizar
                    </button>

                </section>

                {/* RESUMEN + BUSCADOR */}

                <section className="mb-7 flex flex-wrap items-center gap-3.5 rounded-[16px] border border-[#DCE8EF] bg-gradient-to-r from-[#F3F9FC] via-white to-[#E3F4EE]/55 p-4 shadow-[0_6px_18px_rgba(9,44,76,0.04)] max-sm:flex-col max-sm:items-stretch">

                    <div className="flex items-center gap-3 rounded-[12px] border border-[#087F65]/25 bg-white px-4 py-2.5 shadow-2xs">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#087F65] to-[#075B70] text-[#A8D94F]">
                            <Users size={20} />
                        </div>

                        <div>
                            <span className="block text-[12px] font-semibold text-[#075B70]">
                                {profesionales.length === 1
                                    ? 'Profesional disponible'
                                    : 'Profesionales disponibles'}
                            </span>
                            <strong className="text-[21px] leading-tight font-extrabold text-[#087F65]">
                                {cargando ? '...' : profesionales.length}
                            </strong>
                        </div>

                    </div>

                    <div className="flex min-w-[240px] flex-1 items-center gap-[11px] rounded-[12px] border border-[#DCE8EF] bg-white px-[15px] text-[#075B70] transition-all duration-200 focus-within:border-[#087F65] focus-within:ring-3 focus-within:ring-[#64C9E8]/25 max-sm:min-w-0">

                        <Search size={18} className="shrink-0 text-[#087F65]" />

                        <input
                            type="text"
                            placeholder="Buscar por nombre o especialidad..."
                            aria-label="Buscar profesionales"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="h-[44px] w-full border-0 bg-transparent text-[13px] text-[#092C4C] outline-none placeholder:text-[#075B70]/60"
                        />

                    </div>

                </section>

                {/* CARGANDO */}

                {cargando && (

                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <LoaderCircle
                            size={32}
                            className="mb-[15px] animate-spin text-[#087F65]"
                        />

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            Consultando profesionales
                        </h3>

                        <p className="max-w-[400px] text-[13px] leading-[1.7] text-[#075B70]">
                            Espera un momento, estamos cargando la información.
                        </p>

                    </div>

                )}

                {/* ERROR */}

                {!cargando && error && (

                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <AlertCircle size={34} className="mb-[15px] text-[#B91C1C]" />

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            No fue posible cargar la información
                        </h3>

                        <p className="max-w-[400px] text-[13px] leading-[1.7] text-[#075B70]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={cargarProfesionales}
                            className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#087F65] px-[18px] py-[11px] text-[12px] font-bold text-white shadow-sm transition-colors duration-200 hover:bg-[#092C4C]"
                        >
                            <RefreshCw size={16} />
                            Intentar nuevamente
                        </button>

                    </div>

                )}

                {/* SIN RESULTADOS */}

                {!cargando && !error && profesionalesFiltrados.length === 0 && (

                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <div className="mb-[18px] flex h-[65px] w-[65px] items-center justify-center rounded-full bg-[#E3F4EE] text-[#087F65]">
                            <Users size={30} />
                        </div>

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            {busqueda
                                ? 'No encontramos resultados'
                                : 'Aún no hay profesionales registrados'}
                        </h3>

                        <p className="max-w-[400px] text-[13px] leading-[1.7] text-[#075B70]">
                            {busqueda
                                ? 'Prueba con otro nombre o especialidad.'
                                : 'Cuando haya profesionales disponibles, aparecerán aquí.'}
                        </p>

                    </div>

                )}

                {/* TARJETAS DE PROFESIONALES */}

                {!cargando && !error && profesionalesFiltrados.length > 0 && (

                    <div className="grid grid-cols-3 gap-[18px] max-lg:grid-cols-2 max-sm:grid-cols-1">

                        {profesionalesFiltrados.map((profesional) => (

                            <article
                                className="relative min-w-0 overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/45 p-[22px] shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#075B70]/50 hover:shadow-[0_14px_30px_rgba(9,44,76,0.11)]"
                                key={profesional.id_profesional}
                            >

                                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#087F65] via-[#075B70] to-[#A8D94F] opacity-75" />

                                <div className="mb-4 flex items-center justify-between">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[19px] font-extrabold text-[#087F65] shadow-2xs">
                                        {profesional.nombre_completo
                                            ?.charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <span className="rounded-full bg-[#E3F4EE] px-3 py-1.5 text-[11px] font-bold text-[#087F65] ring-1 ring-[#087F65]/25">
                                        Disponible
                                    </span>

                                </div>

                                <h3 className="mb-3 text-[15px] leading-[1.5] font-bold text-[#092C4C]">
                                    {profesional.nombre_completo}
                                </h3>

                                <div className="flex flex-col gap-2 rounded-xl bg-[#F3F9FC]/70 p-3 ring-1 ring-[#DCE8EF]/70">

                                    <div className="flex min-h-[38px] items-start gap-2 text-[12px] leading-[1.6] text-[#075B70]">
                                        <Award size={16} className="mt-[2px] shrink-0 text-[#087F65]" />
                                        <span>{profesional.especialidades}</span>
                                    </div>

                                    <a
                                        className="flex min-w-0 items-center gap-2 text-[12px] text-[#075B70] transition-colors duration-200 hover:text-[#087F65]"
                                        href={`mailto:${profesional.correo_institucional}`}
                                    >
                                        <Mail size={16} className="shrink-0 text-[#092C4C]" />
                                        <span
                                            className="overflow-hidden text-ellipsis whitespace-nowrap"
                                            title={profesional.correo_institucional}
                                        >
                                            {profesional.correo_institucional}
                                        </span>
                                    </a>

                                </div>

                                <button
                                    type="button"
                                    className="mt-4 inline-flex min-h-[43px] w-full cursor-pointer items-center justify-center gap-[9px] rounded-[10px] border-0 bg-[#087F65] px-4 text-[12px] font-bold text-white shadow-xs transition-colors duration-200 hover:bg-[#092C4C]"
                                    onClick={() => abrirSolicitud(profesional)}
                                >
                                    <CalendarPlus size={17} className="shrink-0" />
                                    Solicitar cita
                                </button>

                            </article>

                        ))}

                    </div>

                )}

            </div>

            {/* ==========================================
                MODAL DE SOLICITUD DE CITA
            ========================================== */}

            {modalAbierto && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C4C]/55 p-5 backdrop-blur-[3px] max-sm:p-3">

                    <section
                        className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-[18px] border border-[#DCE8EF] bg-white p-[27px] shadow-[0_20px_50px_rgba(9,44,76,0.25)] max-sm:max-h-[94vh] max-sm:px-[17px] max-sm:py-[21px]"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="solicitud-cita-title"
                    >

                        {/* ENCABEZADO */}

                        <div className="mb-[22px] flex items-start justify-between gap-[15px]">

                            <div>

                                <span className="mb-1.5 inline-block text-[11px] font-bold text-[#087F65]">
                                    Nueva cita
                                </span>

                                <h2
                                    id="solicitud-cita-title"
                                    className="mb-[7px] text-[21px] font-extrabold text-[#092C4C] max-sm:text-[19px]"
                                >
                                    Solicitar una cita
                                </h2>

                                <p className="text-[12px] leading-[1.6] text-[#075B70]">
                                    Selecciona el día y la hora que mejor se adapten a ti.
                                </p>

                            </div>

                            <button
                                type="button"
                                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[9px] border border-[#DCE8EF] bg-[#F3F9FC] text-[#075B70] transition-colors duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-50"
                                onClick={cerrarSolicitud}
                                disabled={enviandoSolicitud}
                                aria-label="Cerrar ventana"
                            >
                                <X size={21} />
                            </button>

                        </div>

                        {/* PROFESIONAL SELECCIONADO */}

                        <div className="mb-6 flex items-center gap-[13px] rounded-[12px] border border-[#DCE8EF] bg-[#F3F9FC] p-[15px]">

                            <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[19px] font-extrabold text-[#087F65]">
                                {profesionalSeleccionado?.nombre_completo
                                    ?.charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div className="flex min-w-0 flex-col gap-0.5">
                                <span className="text-[11px] font-semibold text-[#075B70]">
                                    Profesional seleccionado
                                </span>

                                <strong className="overflow-hidden text-[13px] font-bold text-ellipsis text-[#092C4C]">
                                    {profesionalSeleccionado?.nombre_completo}
                                </strong>

                                <small className="text-[12px] text-[#075B70]">
                                    {profesionalSeleccionado?.especialidades}
                                </small>
                            </div>

                        </div>

                        {/* FORMULARIO */}

                        <form
                            className="flex flex-col gap-5"
                            onSubmit={manejarSolicitud}
                        >

                            {/* CALENDARIO */}

                            <div className="flex flex-col gap-[9px]">

                                <span className="flex items-center gap-[7px] text-[12px] font-bold text-[#092C4C]">
                                    <CalendarDays size={16} className="text-[#087F65]" />
                                    Selecciona una fecha
                                </span>

                                {cargandoHorarios ? (

                                    <div className="flex min-h-[65px] items-center gap-[10px] rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC] p-[14px] text-[12px] text-[#075B70]">
                                        <LoaderCircle
                                            className="animate-spin text-[#087F65]"
                                            size={21}
                                        />
                                        Consultando horarios disponibles...
                                    </div>

                                ) : horarios.length > 0 ? (

                                    <div className="w-full rounded-[14px] border border-[#DCE8EF] bg-white p-4 max-sm:p-3">

                                        <div className="mb-[19px] flex items-center justify-between">

                                            <button
                                                type="button"
                                                onClick={() => cambiarMes(-1)}
                                                aria-label="Mes anterior"
                                                disabled={enviandoSolicitud}
                                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border border-[#DCE8EF] bg-[#F3F9FC] text-[#092C4C] transition-all duration-200 hover:border-[#087F65] hover:bg-[#E3F4EE] disabled:cursor-not-allowed disabled:opacity-45"
                                            >
                                                <ChevronLeft size={19} />
                                            </button>

                                            <h3 className="text-[14px] font-bold text-[#092C4C] capitalize">
                                                {formatearMes(mesCalendario)}
                                            </h3>

                                            <button
                                                type="button"
                                                onClick={() => cambiarMes(1)}
                                                aria-label="Mes siguiente"
                                                disabled={enviandoSolicitud}
                                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border border-[#DCE8EF] bg-[#F3F9FC] text-[#092C4C] transition-all duration-200 hover:border-[#087F65] hover:bg-[#E3F4EE] disabled:cursor-not-allowed disabled:opacity-45"
                                            >
                                                <ChevronRight size={19} />
                                            </button>

                                        </div>

                                        <div className="mb-2 grid grid-cols-7 gap-[5px] max-sm:gap-[3px]">

                                            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(
                                                (dia, indice) => (
                                                    <span
                                                        key={indice}
                                                        className="flex h-[29px] items-center justify-center text-[12px] font-bold text-[#075B70]"
                                                    >
                                                        {dia}
                                                    </span>
                                                )
                                            )}

                                        </div>

                                        <div className="grid grid-cols-7 gap-[5px] max-sm:gap-[3px]">

                                            {diasCalendario.map((dia, indice) => {

                                                if (!dia) {
                                                    return (
                                                        <div
                                                            key={`vacio-${indice}`}
                                                            className="aspect-square"
                                                        />
                                                    );
                                                }

                                                const fecha = obtenerFechaDelDia(dia);
                                                const disponible = diaTieneHorarios(dia);
                                                const seleccionado = fecha === fechaSeleccionada;

                                                return (
                                                    <button
                                                        key={fecha}
                                                        type="button"
                                                        className={`relative flex aspect-square min-w-0 items-center justify-center rounded-[10px] border text-[12px] transition-all duration-200 max-sm:rounded-[8px] ${
                                                            seleccionado
                                                                ? 'cursor-pointer border-[#087F65] bg-[#087F65] font-bold text-white shadow-[0_3px_9px_rgba(8,127,101,0.35)] hover:bg-[#092C4C]'
                                                                : disponible
                                                                ? 'cursor-pointer border-[#087F65]/30 bg-[#E3F4EE] font-bold text-[#087F65] hover:-translate-y-[1px] hover:border-[#087F65] hover:bg-[#CBE6DC]'
                                                                : 'cursor-not-allowed border-transparent bg-white font-medium text-[#075B70]/45'
                                                        } disabled:cursor-not-allowed`}
                                                        disabled={!disponible || enviandoSolicitud}
                                                        onClick={() => seleccionarFecha(fecha)}
                                                        aria-pressed={seleccionado}
                                                        title={
                                                            disponible
                                                                ? 'Ver horarios disponibles'
                                                                : 'Sin horarios disponibles'
                                                        }
                                                    >
                                                        {dia}

                                                        {disponible && (
                                                            <span
                                                                className={`absolute bottom-[5px] h-1 w-1 rounded-full ${
                                                                    seleccionado
                                                                        ? 'bg-[#A8D94F]'
                                                                        : 'bg-[#087F65]'
                                                                }`}
                                                            />
                                                        )}
                                                    </button>
                                                );

                                            })}

                                        </div>

                                        <div className="mt-[14px] flex items-center gap-[7px] border-t border-[#DCE8EF] pt-3 text-[12px] text-[#075B70]">
                                            <span className="h-2 w-2 rounded-full bg-[#087F65]" />
                                            <span>Días con horarios disponibles</span>
                                        </div>

                                    </div>

                                ) : (

                                    <div className="flex flex-col items-center gap-[9px] rounded-[10px] border border-dashed border-[#DCE8EF] bg-[#F3F9FC] px-[15px] py-[23px] text-center">
                                        <CalendarPlus size={22} className="text-[#087F65]" />

                                        <p className="max-w-[300px] text-[13px] leading-[1.6] text-[#075B70]">
                                            No hay horarios disponibles para este profesional.
                                        </p>
                                    </div>

                                )}

                            </div>

                            {/* HORARIOS DE LA FECHA */}

                            {fechaSeleccionada && !cargandoHorarios && (

                                <div className="flex flex-col gap-[9px]">

                                    <span className="flex items-center gap-[7px] text-[12px] font-bold text-[#092C4C]">
                                        <Clock3 size={16} className="text-[#087F65]" />
                                        Horarios disponibles
                                    </span>

                                    <p className="-mt-[3px] text-[12px] font-medium text-[#075B70] capitalize">
                                        {formatearFechaCompleta(fechaSeleccionada)}
                                    </p>

                                    {horariosDeLaFecha.length > 0 ? (

                                        <div className="grid grid-cols-3 gap-[9px] max-sm:grid-cols-2">

                                            {horariosDeLaFecha.map((horario) => {

                                                const seleccionado =
                                                    String(horario.id_horario) === horarioSeleccionado;

                                                return (
                                                    <button
                                                        key={horario.id_horario}
                                                        type="button"
                                                        className={`flex min-h-[43px] cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border px-[5px] py-2 text-[12px] font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${
                                                            seleccionado
                                                                ? 'border-[#087F65] bg-[#087F65] text-white shadow-[0_3px_9px_rgba(8,127,101,0.3)] hover:bg-[#092C4C]'
                                                                : 'border-[#DCE8EF] bg-white text-[#092C4C] hover:-translate-y-[1px] hover:border-[#087F65] hover:bg-[#E3F4EE]'
                                                        }`}
                                                        onClick={() =>
                                                            seleccionarHorario(horario.id_horario)
                                                        }
                                                        disabled={enviandoSolicitud}
                                                        aria-pressed={seleccionado}
                                                    >
                                                        <Clock3 size={15} className="shrink-0" />
                                                        {formatearHora(horario.hora_inicio)}
                                                    </button>
                                                );

                                            })}

                                        </div>

                                    ) : (

                                        <div className="rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC] p-[14px] text-center text-[12px] text-[#075B70]">
                                            No hay horarios disponibles para esta fecha.
                                        </div>

                                    )}

                                </div>

                            )}

                            {/* MOTIVO DE CONSULTA */}

                            <div className="flex flex-col gap-[9px]">

                                <label
                                    htmlFor="motivo-consulta"
                                    className="text-[12px] font-bold text-[#092C4C]"
                                >
                                    Motivo de consulta
                                </label>

                                <textarea
                                    id="motivo-consulta"
                                    placeholder="Cuéntanos brevemente qué te gustaría consultar..."
                                    value={motivoConsulta}
                                    onChange={(e) => setMotivoConsulta(e.target.value)}
                                    maxLength={500}
                                    rows={4}
                                    disabled={enviandoSolicitud}
                                    className="min-h-[105px] w-full resize-y rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC]/60 px-[13px] py-[11px] text-[13px] leading-[1.6] text-[#092C4C] outline-none transition-all duration-200 placeholder:text-[#075B70]/50 focus:border-[#075B70] focus:bg-white focus:shadow-[0_0_0_3px_rgba(100,201,232,0.25)] disabled:cursor-not-allowed disabled:opacity-60"
                                />

                                <span className="self-end text-[12px] text-[#075B70]">
                                    {motivoConsulta.length}/500 caracteres
                                </span>

                            </div>

                            {/* MENSAJES */}

                            {errorSolicitud && (

                                <div className="flex items-start gap-[10px] rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-[14px] text-[12px] leading-[1.5] font-semibold text-[#B91C1C]">
                                    <AlertCircle size={18} className="shrink-0" />
                                    <span>{errorSolicitud}</span>
                                </div>

                            )}

                            {exitoSolicitud && (

                                <div className="flex items-start gap-[10px] rounded-[10px] border border-[#087F65]/30 bg-[#E3F4EE] px-4 py-[14px] text-[12px] leading-[1.5] font-semibold text-[#092C4C]">
                                    <CheckCircle2 size={18} className="shrink-0 text-[#087F65]" />
                                    <span>{exitoSolicitud}</span>
                                </div>

                            )}

                            {/* BOTONES */}

                            <div className="mt-[7px] flex justify-end gap-[11px] border-t border-[#DCE8EF] pt-[19px] max-sm:flex-col-reverse">

                                <button
                                    type="button"
                                    className="inline-flex min-h-[43px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#DCE8EF] bg-white px-4 py-[10px] text-[12px] font-bold text-[#075B70] transition-colors duration-200 hover:bg-[#F3F9FC] hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full"
                                    onClick={cerrarSolicitud}
                                    disabled={enviandoSolicitud}
                                >
                                    Cerrar
                                </button>

                                <button
                                    type="submit"
                                    className="inline-flex min-h-[43px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#087F65] px-4 py-[10px] text-[12px] font-bold text-white shadow-xs transition-colors duration-200 hover:bg-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full"
                                    disabled={
                                        enviandoSolicitud ||
                                        cargandoHorarios ||
                                        !horarioSeleccionado ||
                                        Boolean(exitoSolicitud)
                                    }
                                >

                                    {enviandoSolicitud ? (
                                        <>
                                            <LoaderCircle
                                                className="animate-spin"
                                                size={17}
                                            />
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            <CalendarPlus size={17} />
                                            Confirmar solicitud
                                        </>
                                    )}

                                </button>

                            </div>

                        </form>

                    </section>

                </div>

            )}

        </PanelEstudiante>

    );

}

export default ProfesionalesEstudiante;