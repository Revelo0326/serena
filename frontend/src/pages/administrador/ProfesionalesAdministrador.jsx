import { useEffect, useState } from 'react';

import {
    Search,
    Users,
    Mail,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    Plus,
    X,
    CheckCircle2,
    UserRound,
    FileText,
    Pencil,
    Power,
    PowerOff,
    Lock,
    Sparkles
} from 'lucide-react';

import PanelAdministrador from '../../components/administrador/PanelAdministrador';

import {
    obtenerProfesionalesAdmin,
    registrarProfesional,
    actualizarProfesionalAdmin,
    cambiarEstadoProfesionalAdmin
} from '../../services/administradorService';

// ==========================================
// ESTILOS REUTILIZADOS EN EL FORMULARIO
// ==========================================

const claseInput =
    'min-h-[44px] w-full rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC]/60 px-[13px] py-[11px] text-[13px] text-[#092C4C] outline-none transition-all duration-200 placeholder:text-[#075B70]/50 focus:border-[#075B70] focus:bg-white focus:shadow-[0_0_0_3px_rgba(100,201,232,0.25)] disabled:cursor-not-allowed disabled:opacity-60';

const claseLabel =
    'flex items-center gap-[7px] text-[12px] font-bold text-[#092C4C]';

const formularioVacio = {
    nombre_completo: '',
    documento: '',
    correo_institucional: '',
    contrasena: '',
    tarjeta_profesional: ''
};

function ProfesionalesAdministrador() {

    const [profesionales, setProfesionales] = useState([]);
    const [busqueda, setBusqueda] = useState('');

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const [modalAbierto, setModalAbierto] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(false);
    const [profesionalSeleccionado, setProfesionalSeleccionado] = useState(null);

    const [guardando, setGuardando] = useState(false);
    const [cambiandoEstado, setCambiandoEstado] = useState(null);

    const [errorFormulario, setErrorFormulario] = useState('');
    const [exitoFormulario, setExitoFormulario] = useState('');

    const [formulario, setFormulario] = useState(formularioVacio);

    // ==========================================
    // CONSULTAR PROFESIONALES
    // ==========================================

    const cargarProfesionales = async () => {

        try {

            setCargando(true);
            setError('');

            const respuesta = await obtenerProfesionalesAdmin();

            setProfesionales(
                Array.isArray(respuesta) ? respuesta : []
            );

        } catch (error) {

            console.error('Error al consultar profesionales:', error);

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
    // MANEJAR CAMBIOS DEL FORMULARIO
    // ==========================================

    const manejarCambio = (e) => {

        const { name, value } = e.target;

        setFormulario((actual) => ({
            ...actual,
            [name]: value
        }));

    };

    // ==========================================
    // LIMPIAR FORMULARIO
    // ==========================================

    const limpiarFormulario = () => {

        setFormulario(formularioVacio);

        setErrorFormulario('');
        setExitoFormulario('');

    };

    // ==========================================
    // ABRIR MODAL DE REGISTRO
    // ==========================================

    const abrirModalRegistro = () => {

        setModoEdicion(false);
        setProfesionalSeleccionado(null);

        limpiarFormulario();

        setModalAbierto(true);

    };

    // ==========================================
    // ABRIR MODAL DE EDICIÓN
    // ==========================================

    const abrirModalEdicion = (profesional) => {

        setModoEdicion(true);
        setProfesionalSeleccionado(profesional);

        setFormulario({
            nombre_completo: profesional.nombre_completo || '',
            documento: profesional.documento || '',
            correo_institucional: profesional.correo_institucional || '',
            contrasena: '',
            tarjeta_profesional: profesional.tarjeta_profesional || ''
        });

        setErrorFormulario('');
        setExitoFormulario('');

        setModalAbierto(true);

    };

    // ==========================================
    // CERRAR MODAL
    // ==========================================

    const cerrarModal = () => {

        if (guardando) return;

        setModalAbierto(false);
        setModoEdicion(false);
        setProfesionalSeleccionado(null);

        limpiarFormulario();

    };

    // ==========================================
    // REGISTRAR O EDITAR PROFESIONAL
    // ==========================================

    const manejarGuardado = async (e) => {

        e.preventDefault();

        setErrorFormulario('');
        setExitoFormulario('');

        const {
            nombre_completo,
            documento,
            correo_institucional,
            contrasena,
            tarjeta_profesional
        } = formulario;

        if (
            !nombre_completo.trim() ||
            !documento.trim() ||
            !correo_institucional.trim() ||
            !tarjeta_profesional.trim()
        ) {

            setErrorFormulario('Completa todos los campos obligatorios.');
            return;

        }

        if (!modoEdicion && !contrasena.trim()) {

            setErrorFormulario('La contraseña es obligatoria.');
            return;

        }

        if (!modoEdicion && contrasena.length < 8) {

            setErrorFormulario('La contraseña debe tener al menos 8 caracteres.');
            return;

        }

        const datos = {
            nombre_completo: nombre_completo.trim(),
            documento: documento.trim(),
            correo_institucional: correo_institucional.trim().toLowerCase(),
            tarjeta_profesional: tarjeta_profesional.trim()
        };

        try {

            setGuardando(true);

            if (modoEdicion) {

                await actualizarProfesionalAdmin(
                    profesionalSeleccionado.id_profesional,
                    datos
                );

                setExitoFormulario(
                    'Los datos del profesional se actualizaron correctamente.'
                );

            } else {

                await registrarProfesional({
                    ...datos,
                    contrasena
                });

                setExitoFormulario(
                    'El profesional fue registrado correctamente.'
                );

            }

            await cargarProfesionales();

            setFormulario(formularioVacio);

        } catch (error) {

            console.error('Error al guardar profesional:', error);

            setErrorFormulario(
                error.message || 'No fue posible guardar la información del profesional.'
            );

        } finally {

            setGuardando(false);

        }

    };

    // ==========================================
    // ACTIVAR O DESACTIVAR PROFESIONAL
    // ==========================================

    const manejarCambioEstado = async (profesional) => {

        const nuevoEstado = !profesional.estado;

        const accion = nuevoEstado ? 'activar' : 'desactivar';

        const confirmar = window.confirm(
            `¿Estás seguro de que deseas ${accion} la cuenta de ${profesional.nombre_completo}?`
        );

        if (!confirmar) return;

        try {

            setCambiandoEstado(profesional.id_profesional);
            setError('');

            await cambiarEstadoProfesionalAdmin(
                profesional.id_profesional,
                nuevoEstado
            );

            await cargarProfesionales();

        } catch (error) {

            console.error('Error al cambiar estado del profesional:', error);

            setError(
                error.message || 'No fue posible cambiar el estado del profesional.'
            );

        } finally {

            setCambiandoEstado(null);

        }

    };

    // ==========================================
    // FILTRAR PROFESIONALES
    // ==========================================

    const profesionalesFiltrados = profesionales.filter((profesional) => {

        const termino = busqueda.toLowerCase().trim();

        return (
            profesional.nombre_completo?.toLowerCase().includes(termino) ||
            profesional.documento?.toLowerCase().includes(termino) ||
            profesional.correo_institucional?.toLowerCase().includes(termino) ||
            profesional.tarjeta_profesional?.toLowerCase().includes(termino)
        );

    });

    const profesionalesActivos = profesionales.filter(
        (profesional) => profesional.estado === true
    ).length;

    const profesionalesInactivos = profesionales.length - profesionalesActivos;

    // ==========================================
    // INTERFAZ
    // ==========================================

    return (

        <PanelAdministrador titulo="Profesionales">

            <div className="w-full text-[#092C4C]">

                {/* ENCABEZADO */}

                <section className="relative mb-8 flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/35 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#EEF7F3] backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            Gestión administrativa
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Profesionales
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Administra la información y el estado de las cuentas
                            de los profesionales vinculados a Bienestar Universitario.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[11px] border border-[#A8D94F]/50 bg-[#092C4C]/75 px-4 py-[11px] text-[12px] font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#087F65] max-sm:w-full"
                        onClick={abrirModalRegistro}
                    >
                        <Plus size={17} className="text-[#A8D94F]" />
                        Registrar profesional
                    </button>

                </section>

                {/* RESUMEN */}

                {!cargando && !error && (

                    <section className="mb-7 grid grid-cols-3 gap-4 max-sm:grid-cols-1 max-sm:gap-3">

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/60 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                            <div className="absolute inset-x-0 top-0 h-1 bg-[#092C4C]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-bold text-[#075B70]">
                                    Registrados
                                </span>
                                <Users size={18} className="text-[#092C4C]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#092C4C]">
                                {profesionales.length}
                            </span>
                        </div>

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#E3F4EE]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#087F65] to-[#A8D94F]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-bold text-[#075B70]">
                                    Cuentas activas
                                </span>
                                <Power size={18} className="text-[#087F65]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#087F65]">
                                {profesionalesActivos}
                            </span>
                        </div>

                        <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#FEF2F2]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                            <div className="absolute inset-x-0 top-0 h-1 bg-[#EF4444]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-bold text-[#075B70]">
                                    Cuentas inactivas
                                </span>
                                <PowerOff size={18} className="text-[#B91C1C]" />
                            </div>
                            <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#B91C1C]">
                                {profesionalesInactivos}
                            </span>
                        </div>

                    </section>

                )}

                {/* BUSCADOR */}

                <section className="mb-7 flex flex-wrap items-center gap-3.5 rounded-[16px] border border-[#DCE8EF] bg-gradient-to-r from-[#F3F9FC] via-white to-[#E3F4EE]/55 p-4 shadow-[0_6px_18px_rgba(9,44,76,0.04)] max-sm:flex-col max-sm:items-stretch">

                    <div className="flex min-w-[240px] flex-1 items-center gap-[11px] rounded-[12px] border border-[#DCE8EF] bg-white px-[15px] text-[#075B70] transition-all duration-200 focus-within:border-[#087F65] focus-within:ring-3 focus-within:ring-[#64C9E8]/25 max-sm:min-w-0">

                        <Search size={18} className="shrink-0 text-[#087F65]" />

                        <input
                            type="text"
                            placeholder="Buscar por nombre, documento, correo o tarjeta..."
                            aria-label="Buscar profesionales"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="h-[44px] w-full border-0 bg-transparent text-[13px] text-[#092C4C] outline-none placeholder:text-[#075B70]/60"
                        />

                    </div>

                    <button
                        type="button"
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[#DCE8EF] bg-white px-4 text-[12px] font-bold text-[#092C4C] transition-colors duration-200 hover:border-[#075B70] hover:bg-[#F3F9FC] disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={cargarProfesionales}
                        disabled={cargando}
                    >
                        <RefreshCw
                            size={16}
                            className={`text-[#087F65] ${cargando ? 'animate-spin' : ''}`}
                        />
                        Actualizar
                    </button>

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
                                ? 'Prueba con otro nombre, documento, correo o tarjeta profesional.'
                                : 'Puedes registrar el primer profesional desde el botón "Registrar profesional".'}
                        </p>

                    </div>

                )}

                {/* TARJETAS */}

                {!cargando && !error && profesionalesFiltrados.length > 0 && (

                    <div className="grid grid-cols-3 gap-[18px] max-lg:grid-cols-2 max-sm:grid-cols-1">

                        {profesionalesFiltrados.map((profesional) => (

                            <article
                                className={`min-w-0 rounded-[18px] border border-[#DCE8EF] border-l-4 p-[22px] shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(9,44,76,0.11)] ${
                                    profesional.estado
                                        ? 'border-l-[#087F65] bg-gradient-to-b from-white to-[#E3F4EE]/30'
                                        : 'border-l-[#EF4444] bg-gradient-to-b from-white to-[#FEF2F2]/40'
                                }`}
                                key={profesional.id_profesional}
                            >

                                <div className="mb-4 flex items-center justify-between">

                                    <div
                                        className={`flex h-12 w-12 items-center justify-center rounded-[14px] text-[19px] font-extrabold ${
                                            profesional.estado
                                                ? 'bg-[#E3F4EE] text-[#087F65]'
                                                : 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]'
                                        }`}
                                    >
                                        {profesional.nombre_completo
                                            ?.charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <span
                                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                                            profesional.estado
                                                ? 'bg-[#E3F4EE] text-[#087F65] ring-1 ring-[#087F65]/25'
                                                : 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]'
                                        }`}
                                    >
                                        {profesional.estado ? 'Activo' : 'Inactivo'}
                                    </span>

                                </div>

                                <h3 className="mb-3 text-[15px] leading-[1.5] font-bold text-[#092C4C]">
                                    {profesional.nombre_completo}
                                </h3>

                                <div className="flex flex-col gap-2 rounded-xl bg-[#F3F9FC]/70 p-3 ring-1 ring-[#DCE8EF]/70">

                                    <div className="flex items-start gap-2 text-[12px] leading-[1.6] text-[#075B70]">
                                        <FileText size={16} className="mt-[2px] shrink-0 text-[#087F65]" />
                                        <span>Documento: {profesional.documento}</span>
                                    </div>

                                    <div className="flex items-start gap-2 text-[12px] leading-[1.6] text-[#075B70]">
                                        <FileText size={16} className="mt-[2px] shrink-0 text-[#075B70]" />
                                        <span>Tarjeta profesional: {profesional.tarjeta_profesional}</span>
                                    </div>

                                    <div className="flex min-w-0 items-center gap-2 text-[12px] text-[#075B70]">
                                        <Mail size={16} className="shrink-0 text-[#092C4C]" />
                                        <span
                                            className="overflow-hidden text-ellipsis whitespace-nowrap"
                                            title={profesional.correo_institucional}
                                        >
                                            {profesional.correo_institucional}
                                        </span>
                                    </div>

                                </div>

                                {/* ACCIONES */}

                                <div className="mt-4 flex items-center gap-[9px] max-sm:flex-col">

                                    <button
                                        type="button"
                                        className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC] px-[11px] text-[12px] font-bold text-[#092C4C] transition-all duration-200 hover:border-[#092C4C] hover:bg-[#092C4C] hover:text-white max-sm:min-h-[40px] max-sm:w-full"
                                        onClick={() => abrirModalEdicion(profesional)}
                                    >
                                        <Pencil size={15} />
                                        Editar
                                    </button>

                                    <button
                                        type="button"
                                        className={`inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border px-[11px] text-[12px] font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 max-sm:min-h-[40px] max-sm:w-full ${
                                            profesional.estado
                                                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white'
                                                : 'border-[#087F65]/30 bg-[#E3F4EE] text-[#087F65] hover:bg-[#087F65] hover:text-white'
                                        }`}
                                        onClick={() => manejarCambioEstado(profesional)}
                                        disabled={cambiandoEstado === profesional.id_profesional}
                                    >

                                        {cambiandoEstado === profesional.id_profesional ? (

                                            <LoaderCircle
                                                size={15}
                                                className="animate-spin"
                                            />

                                        ) : profesional.estado ? (

                                            <PowerOff size={15} />

                                        ) : (

                                            <Power size={15} />

                                        )}

                                        {profesional.estado ? 'Desactivar' : 'Activar'}

                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </div>

            {/* ==========================================
                MODAL DE REGISTRO Y EDICIÓN
            ========================================== */}

            {modalAbierto && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C4C]/55 p-5 backdrop-blur-[3px] max-sm:p-3">

                    <section
                        className="max-h-[90vh] w-full max-w-[590px] overflow-y-auto rounded-[18px] border border-[#DCE8EF] bg-white p-[27px] shadow-[0_20px_50px_rgba(9,44,76,0.25)] max-sm:max-h-[94vh] max-sm:px-[17px] max-sm:py-[21px]"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="admin-profesional-modal-title"
                    >

                        <div className="mb-[22px] flex items-start justify-between gap-[15px]">

                            <div>

                                <span className="mb-1.5 inline-block text-[11px] font-bold text-[#087F65]">
                                    {modoEdicion ? 'Edición' : 'Nuevo registro'}
                                </span>

                                <h2
                                    id="admin-profesional-modal-title"
                                    className="mb-[7px] text-[21px] font-extrabold text-[#092C4C] max-sm:text-[19px]"
                                >
                                    {modoEdicion
                                        ? 'Editar profesional'
                                        : 'Registrar profesional'}
                                </h2>

                                <p className="text-[12px] leading-[1.6] text-[#075B70]">
                                    {modoEdicion
                                        ? 'Actualiza los datos del profesional seleccionado.'
                                        : 'Ingresa la información para crear una cuenta profesional.'}
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={cerrarModal}
                                disabled={guardando}
                                aria-label="Cerrar ventana"
                                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[9px] border border-[#DCE8EF] bg-[#F3F9FC] text-[#075B70] transition-colors duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form
                            className="flex flex-col gap-[18px]"
                            onSubmit={manejarGuardado}
                        >

                            {/* NOMBRE */}

                            <div className="flex flex-col gap-[9px]">

                                <label htmlFor="nombre_completo" className={claseLabel}>
                                    <UserRound size={15} className="text-[#087F65]" />
                                    Nombre completo *
                                </label>

                                <input
                                    id="nombre_completo"
                                    name="nombre_completo"
                                    type="text"
                                    placeholder="Nombre y apellidos"
                                    value={formulario.nombre_completo}
                                    onChange={manejarCambio}
                                    maxLength={150}
                                    disabled={guardando}
                                    required
                                    className={claseInput}
                                />

                            </div>

                            {/* DOCUMENTO */}

                            <div className="flex flex-col gap-[9px]">

                                <label htmlFor="documento" className={claseLabel}>
                                    <FileText size={15} className="text-[#087F65]" />
                                    Documento de identidad *
                                </label>

                                <input
                                    id="documento"
                                    name="documento"
                                    type="text"
                                    placeholder="Número de documento"
                                    value={formulario.documento}
                                    onChange={manejarCambio}
                                    maxLength={30}
                                    disabled={guardando}
                                    required
                                    className={claseInput}
                                />

                            </div>

                            {/* CORREO */}

                            <div className="flex flex-col gap-[9px]">

                                <label htmlFor="correo_institucional" className={claseLabel}>
                                    <Mail size={15} className="text-[#087F65]" />
                                    Correo institucional *
                                </label>

                                <input
                                    id="correo_institucional"
                                    name="correo_institucional"
                                    type="email"
                                    placeholder="correo@universidad.edu.co"
                                    value={formulario.correo_institucional}
                                    onChange={manejarCambio}
                                    maxLength={150}
                                    disabled={guardando}
                                    required
                                    className={claseInput}
                                />

                            </div>

                            {/* CONTRASEÑA: SOLO REGISTRO */}

                            {!modoEdicion && (

                                <div className="flex flex-col gap-[9px]">

                                    <label htmlFor="contrasena" className={claseLabel}>
                                        <Lock size={15} className="text-[#087F65]" />
                                        Contraseña *
                                    </label>

                                    <input
                                        id="contrasena"
                                        name="contrasena"
                                        type="password"
                                        placeholder="Mínimo 8 caracteres"
                                        value={formulario.contrasena}
                                        onChange={manejarCambio}
                                        minLength={8}
                                        disabled={guardando}
                                        required
                                        className={claseInput}
                                    />

                                </div>

                            )}

                            {/* TARJETA PROFESIONAL */}

                            <div className="flex flex-col gap-[9px]">

                                <label htmlFor="tarjeta_profesional" className={claseLabel}>
                                    <FileText size={15} className="text-[#087F65]" />
                                    Tarjeta profesional *
                                </label>

                                <input
                                    id="tarjeta_profesional"
                                    name="tarjeta_profesional"
                                    type="text"
                                    placeholder="Número de tarjeta profesional"
                                    value={formulario.tarjeta_profesional}
                                    onChange={manejarCambio}
                                    maxLength={50}
                                    disabled={guardando}
                                    required
                                    className={claseInput}
                                />

                            </div>

                            {/* MENSAJES */}

                            {errorFormulario && (

                                <div className="flex items-start gap-[10px] rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-[14px] text-[12px] leading-[1.5] font-semibold text-[#B91C1C]">

                                    <AlertCircle size={18} className="shrink-0" />

                                    <span>{errorFormulario}</span>

                                </div>

                            )}

                            {exitoFormulario && (

                                <div className="flex items-start gap-[10px] rounded-[10px] border border-[#087F65]/30 bg-[#E3F4EE] px-4 py-[14px] text-[12px] leading-[1.5] font-semibold text-[#092C4C]">

                                    <CheckCircle2 size={18} className="shrink-0 text-[#087F65]" />

                                    <span>{exitoFormulario}</span>

                                </div>

                            )}

                            {/* ACCIONES */}

                            <div className="mt-[7px] flex justify-end gap-[11px] border-t border-[#DCE8EF] pt-[19px] max-sm:flex-col-reverse">

                                <button
                                    type="button"
                                    className="inline-flex min-h-[43px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#DCE8EF] bg-white px-4 py-[10px] text-[12px] font-bold text-[#075B70] transition-colors duration-200 hover:bg-[#F3F9FC] hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:w-full"
                                    onClick={cerrarModal}
                                    disabled={guardando}
                                >
                                    Cerrar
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
                                            {modoEdicion
                                                ? <CheckCircle2 size={17} />
                                                : <Plus size={17} />}

                                            {modoEdicion
                                                ? 'Guardar cambios'
                                                : 'Registrar profesional'}
                                        </>

                                    )}

                                </button>

                            </div>

                        </form>

                    </section>

                </div>

            )}

        </PanelAdministrador>

    );

}

export default ProfesionalesAdministrador;