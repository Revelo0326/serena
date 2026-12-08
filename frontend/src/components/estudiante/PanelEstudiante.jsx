import { useEffect, useState } from 'react';

import {
    LayoutDashboard,
    CalendarDays,
    Users,
    History,
    Bell,
    LogOut,
    Menu,
    X,
    Leaf,
    UserRound
} from 'lucide-react';

import { useNavigate, useLocation } from 'react-router-dom';

import {
    obtenerUsuarioActual,
    cerrarSesion
} from '../../services/usuarioService';

import {
    obtenerNotificaciones
} from '../../services/notificacionService';

function PanelEstudiante({ titulo, children }) {

    const navigate = useNavigate();
    const location = useLocation();

    const usuario = obtenerUsuarioActual();

    const [menuAbierto, setMenuAbierto] = useState(false);
    const [notificacionesPendientes, setNotificacionesPendientes] = useState(0);

    const nombre = usuario?.nombre_completo || 'Estudiante';
    const primerNombre = nombre.trim().split(' ')[0];

    // ==========================================
    // CONSULTAR NOTIFICACIONES PENDIENTES
    // ==========================================

    useEffect(() => {

        let componenteActivo = true;

        const consultarPendientes = async () => {

            try {

                const respuesta = await obtenerNotificaciones();

                const notificaciones = Array.isArray(respuesta)
                    ? respuesta
                    : Array.isArray(respuesta?.notificaciones)
                        ? respuesta.notificaciones
                        : [];

                if (componenteActivo) {

                    const pendientes = notificaciones.filter(
                        (notificacion) => !notificacion.leida
                    ).length;

                    setNotificacionesPendientes(pendientes);

                }

            } catch (error) {

                console.error(
                    'Error al consultar notificaciones pendientes:',
                    error
                );

            }

        };

        consultarPendientes();

        const intervalo = setInterval(consultarPendientes, 30000);

        return () => {

            componenteActivo = false;
            clearInterval(intervalo);

        };

    }, []);

    // ==========================================
    // CERRAR SESIÓN
    // ==========================================

    const manejarCerrarSesion = () => {

        cerrarSesion();

        navigate('/login', { replace: true });

    };

    // ==========================================
    // NAVEGAR A OTRA SECCIÓN
    // ==========================================

    const navegarA = (ruta) => {

        navigate(ruta);

        setMenuAbierto(false);

    };

    // ==========================================
    // ELEMENTOS DEL MENÚ
    // ==========================================

    const opcionesMenu = [
        {
            titulo: 'Inicio',
            ruta: '/estudiante',
            icono: LayoutDashboard
        },
        {
            titulo: 'Profesionales',
            ruta: '/estudiante/profesionales',
            icono: Users
        },
        {
            titulo: 'Mis citas',
            ruta: '/estudiante/mis-citas',
            icono: CalendarDays
        },
        {
            titulo: 'Historial',
            ruta: '/estudiante/historial',
            icono: History
        },
        {
            titulo: 'Notificaciones',
            ruta: '/estudiante/notificaciones',
            icono: Bell
        }
    ];

    return (

        <main className="flex min-h-screen w-full bg-[#F3F9FC] text-[#092C4C]">

            {/* MENÚ LATERAL CON COLOR SÓLIDO */}
            <aside
                className={`fixed top-0 left-0 z-40 flex h-screen w-[260px] shrink-0 flex-col border-r border-[#075B70] bg-[#075B70] text-white transition-transform duration-300 ease-in-out max-lg:-translate-x-full max-sm:w-full ${
                    menuAbierto ? 'max-lg:translate-x-0' : ''
                }`}
            >

                <div className="flex min-h-[75px] items-center justify-between border-b border-white/10 px-[21px]">

                    <div className="flex items-center gap-3">

                        <div className="flex h-[39px] w-[39px] items-center justify-center rounded-[11px] bg-[#087F65] text-[#A8D94F]">
                            <Leaf size={21} />
                        </div>

                        <span className="text-[21px] font-bold tracking-[-0.8px] text-white">
                            Serena
                        </span>

                    </div>

                    <button
                        type="button"
                        onClick={() => setMenuAbierto(false)}
                        aria-label="Cerrar menú"
                        className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border-0 bg-[#092C4C] text-white transition-colors duration-200 hover:bg-[#087F65] max-lg:flex"
                    >
                        <X size={20} />
                    </button>

                </div>

                <div className="px-[23px] pt-6 pb-[11px] text-[12px] font-bold text-[#E3F4EE]">
                    Menú principal
                </div>

                <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-[13px]">

                    {opcionesMenu.map((opcion) => {

                        const Icono = opcion.icono;

                        const activo = opcion.ruta === '/estudiante'
                            ? location.pathname === opcion.ruta
                            : location.pathname === opcion.ruta ||
                              location.pathname.startsWith(`${opcion.ruta}/`);

                        return (

                            <button
                                type="button"
                                key={opcion.ruta}
                                onClick={() => navegarA(opcion.ruta)}
                                aria-current={activo ? 'page' : undefined}
                                className={`flex min-h-[43px] w-full cursor-pointer items-center gap-3 rounded-[10px] border-0 px-3.5 text-left text-[13px] transition-colors duration-200 ${
                                    activo
                                        ? 'bg-[#087F65] font-semibold text-white [&_svg]:text-[#A8D94F]'
                                        : 'bg-transparent font-medium text-[#F3F9FC] hover:bg-[#092C4C] hover:text-white [&_svg]:text-[#E3F4EE]'
                                }`}
                            >
                                <Icono size={19} className="shrink-0" />
                                <span className="flex-1">{opcion.titulo}</span>

                                {opcion.ruta === '/estudiante/notificaciones' &&
                                    notificacionesPendientes > 0 && (
                                        <span className="rounded-full bg-[#A8D94F] px-2 py-0.5 text-[11px] font-bold text-[#092C4C]">
                                            {notificacionesPendientes > 9
                                                ? '9+'
                                                : notificacionesPendientes}
                                        </span>
                                    )}
                            </button>

                        );

                    })}

                </nav>

                <div className="border-t border-white/10 p-[15px]">

                    <div className="mb-2.5 flex items-center gap-[11px] rounded-[11px] bg-[#092C4C] p-[11px]">

                        <div className="flex h-[37px] w-[37px] shrink-0 items-center justify-center rounded-full bg-[#E3F4EE] text-[#087F65]">
                            <UserRound size={19} />
                        </div>

                        <div className="flex min-w-0 flex-col gap-[2px]">
                            <strong className="overflow-hidden text-[12px] font-bold text-ellipsis whitespace-nowrap text-white">
                                {nombre}
                            </strong>
                            <span className="text-[11px] text-[#E3F4EE]">
                                Estudiante
                            </span>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={manejarCerrarSesion}
                        className="flex min-h-[41px] w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-0 bg-transparent px-3.5 text-[12px] font-medium text-[#F3F9FC] transition-colors duration-200 hover:bg-[#092C4C] hover:text-white"
                    >
                        <LogOut size={18} className="text-[#E3F4EE]" />
                        <span>Cerrar sesión</span>
                    </button>

                </div>

            </aside>

            {/* FONDO DEL MENÚ EN MÓVILES */}
            {menuAbierto && (

                <div
                    onClick={() => setMenuAbierto(false)}
                    className="fixed inset-0 z-30 hidden bg-[#092C4C]/40 max-lg:block"
                />

            )}

            {/* CONTENIDO PRINCIPAL */}
            <section className="flex min-w-0 flex-1 flex-col bg-[#F3F9FC] pl-[260px] max-lg:pl-0">

                <header className="sticky top-0 z-20 flex h-[75px] w-full items-center justify-between border-b border-[#DCE8EF] bg-white px-7 max-md:px-[18px]">

                    <button
                        type="button"
                        onClick={() => setMenuAbierto(true)}
                        aria-label="Abrir menú"
                        className="hidden h-[41px] w-[41px] cursor-pointer items-center justify-center rounded-[10px] border border-[#DCE8EF] bg-[#F3F9FC] text-[#092C4C] transition-colors hover:bg-[#E3F4EE] max-lg:flex"
                    >
                        <Menu size={22} />
                    </button>

                    <div className="flex items-center gap-2 text-[13px] text-[#075B70]">
                        <span>Mi espacio</span>
                        <span className="text-[#075B70]/50">/</span>
                        <strong className="font-bold text-[#092C4C]">
                            {titulo}
                        </strong>
                    </div>

                    <div className="flex items-center gap-4 max-md:gap-2.5">

                        {/* CAMPANA DE NOTIFICACIONES */}
                        <button
                            type="button"
                            onClick={() => navegarA('/estudiante/notificaciones')}
                            aria-label={`Ver notificaciones. ${notificacionesPendientes} pendientes`}
                            title="Ver notificaciones"
                            className="relative flex h-[41px] w-[41px] cursor-pointer items-center justify-center rounded-[11px] border border-[#DCE8EF] bg-[#F3F9FC] text-[#075B70] transition-colors duration-200 hover:bg-[#E3F4EE] hover:text-[#087F65]"
                        >

                            <Bell size={20} />

                            {notificacionesPendientes > 0 && (

                                <span className="absolute -top-[5px] -right-[5px] flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#087F65] px-[5px] text-[10px] font-bold text-white">
                                    {notificacionesPendientes > 9
                                        ? '9+'
                                        : notificacionesPendientes}
                                </span>

                            )}

                        </button>

                        <div className="h-[29px] w-[1px] bg-[#DCE8EF]" />

                        <div className="flex items-center gap-2.5">

                            <div className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-[#E3F4EE] text-[14px] font-bold text-[#087F65]">
                                {primerNombre.charAt(0).toUpperCase()}
                            </div>

                            <div className="flex flex-col gap-[2px] max-md:hidden">
                                <strong className="text-[12px] font-bold text-[#092C4C]">
                                    {primerNombre}
                                </strong>
                                <span className="text-[11px] text-[#075B70]">
                                    Estudiante
                                </span>
                            </div>

                        </div>

                    </div>

                </header>

                {/* El padding vive aquí; las páginas ya no lo repiten */}
                <div className="mx-auto w-full max-w-[1450px] flex-1 p-7 max-md:px-[18px] max-md:py-5">
                    {children}
                </div>

            </section>

        </main>

    );

}

export default PanelEstudiante;