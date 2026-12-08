import {
    CalendarCheck,
    Users,
    Clock3,
    Heart,
    ArrowRight,
    Leaf,
    Sparkles
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import { obtenerUsuarioActual } from '../../services/usuarioService';

import PanelEstudiante from '../../components/estudiante/PanelEstudiante';

const capitalizarTexto = (texto = '') =>
    texto
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1).toLowerCase())
        .join(' ');

function InicioEstudiante() {

    const navigate = useNavigate();

    const usuario = obtenerUsuarioActual();

    const nombreFormateado = capitalizarTexto(usuario?.nombre_completo || 'Estudiante');
    const primerNombre = nombreFormateado.split(' ')[0] || 'Estudiante';

    // ==========================================
    // ACCESOS RÁPIDOS
    // ==========================================

    const accesos = [
        {
            titulo: 'Mis citas',
            descripcion: 'Consulta tus citas y revisa tus próximas sesiones.',
            ruta: '/estudiante/mis-citas',
            icono: CalendarCheck,
            barra: 'from-[#087F65] via-[#075B70] to-[#A8D94F]',
            fondoIcono: 'from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65]',
            claseHover: 'hover:border-[#087F65]',
            claseFlecha: 'group-hover:border-[#087F65] group-hover:bg-[#087F65]'
        },
        {
            titulo: 'Profesionales',
            descripcion: 'Conoce los profesionales disponibles y sus especialidades.',
            ruta: '/estudiante/profesionales',
            icono: Users,
            barra: 'from-[#075B70] via-[#64C9E8] to-[#087F65]',
            fondoIcono: 'from-[#E2F3F8] to-[#CBE6DC]/50 text-[#075B70]',
            claseHover: 'hover:border-[#075B70]',
            claseFlecha: 'group-hover:border-[#075B70] group-hover:bg-[#075B70]'
        },
        {
            titulo: 'Historial',
            descripcion: 'Revisa el registro de tus citas anteriores.',
            ruta: '/estudiante/historial',
            icono: Clock3,
            barra: 'from-[#092C4C] via-[#075B70] to-[#64C9E8]',
            fondoIcono: 'from-[#F3F9FC] to-[#DCE8EF] text-[#092C4C]',
            claseHover: 'hover:border-[#092C4C]',
            claseFlecha: 'group-hover:border-[#092C4C] group-hover:bg-[#092C4C]'
        }
    ];

    return (

        <PanelEstudiante titulo="Inicio">

            {/* BIENVENIDA */}
            <section className="relative flex min-h-[270px] items-center justify-between gap-8 overflow-hidden rounded-[24px] border border-[#64C9E8]/25 bg-[radial-gradient(circle_at_82%_25%,rgba(100,201,232,0.24),transparent_42%),radial-gradient(circle_at_92%_85%,rgba(168,217,79,0.22),transparent_45%),linear-gradient(125deg,#092C4C_0%,#075B70_54%,#087F65_100%)] px-11 py-9 text-white shadow-[0_22px_48px_rgba(9,44,76,0.22)] max-lg:px-8 max-md:min-h-[240px] max-md:p-7 max-sm:min-h-0 max-sm:px-5 max-sm:py-6">

                <div className="pointer-events-none absolute -top-24 right-24 h-80 w-80 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-14 -bottom-28 h-72 w-72 rounded-full border border-[#A8D94F]/20" />

                <div className="relative z-10 max-w-[540px] max-sm:max-w-full">

                    <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#64C9E8]/35 bg-[#092C4C]/55 px-3.5 py-1 text-[11px] font-bold text-[#EEF7F3] shadow-xs backdrop-blur-sm">
                        <Sparkles size={13} className="text-[#A8D94F]" />
                        Tu espacio de bienestar
                    </span>

                    <h1 className="mb-3.5 text-[clamp(32px,3.4vw,46px)] leading-[1.08] font-bold tracking-[-1.5px] text-white max-sm:text-[30px]">
                        ¡Hola, {primerNombre}!
                    </h1>

                    <p className="max-w-[490px] text-[14px] leading-[1.8] text-[#F3F9FC]/90 max-sm:text-[13px]">
                        Nos alegra tenerte aquí. Recuerda que cuidar de ti
                        también hace parte de tu vida universitaria.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate('/estudiante/profesionales')}
                        className="group mt-6 inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#A8D94F]/50 bg-gradient-to-r from-[#087F65] to-[#0A9477] px-5 py-3 text-[13px] font-bold text-white shadow-[0_10px_22px_rgba(9,44,76,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A8D94F] hover:shadow-[0_14px_26px_rgba(9,44,76,0.40)]"
                    >
                        <Users size={16} className="text-[#A8D94F]" />
                        <span>Conoce a los profesionales</span>
                        <ArrowRight
                            size={17}
                            className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                    </button>

                </div>

                <div className="relative z-10 mr-6 flex h-[170px] w-[170px] shrink-0 items-center justify-center max-lg:mr-0 max-md:h-[120px] max-md:w-[120px] max-sm:hidden">

                    <div className="flex h-[130px] w-[130px] items-center justify-center rounded-full border border-white/25 bg-[#092C4C]/50 text-[#A8D94F] shadow-[0_18px_36px_rgba(9,44,76,0.35)] backdrop-blur-sm max-md:h-[96px] max-md:w-[96px]">
                        <Heart size={52} strokeWidth={1.4} className="max-md:h-10 max-md:w-10" />
                    </div>

                    <div className="absolute right-0 bottom-1 flex h-[52px] w-[52px] -rotate-12 items-center justify-center rounded-[16px] border border-[#A8D94F]/50 bg-[#092C4C] text-[#A8D94F] shadow-lg max-md:h-10 max-md:w-10">
                        <Leaf size={28} />
                    </div>

                </div>

            </section>

            {/* ENCABEZADO DE SECCIÓN */}
            <div className="mt-9 mb-5 max-sm:mt-7">

                <h2 className="mb-1 text-[22px] font-bold tracking-[-0.6px] text-[#092C4C]">
                    Tu espacio personal
                </h2>

                <p className="text-[13px] leading-[1.65] text-[#075B70]">
                    Aquí encontrarás todo lo que necesitas para
                    gestionar tu bienestar.
                </p>

            </div>

            {/* ACCESOS RÁPIDOS */}
            <section className="grid grid-cols-3 gap-[18px] max-lg:gap-3.5 max-md:grid-cols-2 max-sm:grid-cols-1">

                {accesos.map((acceso) => {

                    const Icono = acceso.icono;

                    return (

                        <button
                            type="button"
                            key={acceso.ruta}
                            onClick={() => navigate(acceso.ruta)}
                            className={`group relative flex min-h-[200px] cursor-pointer flex-col items-start overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/45 p-6 text-left shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_30px_rgba(9,44,76,0.11)] max-lg:p-5 max-sm:min-h-[170px] ${acceso.claseHover}`}
                        >

                            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${acceso.barra} opacity-75 transition-opacity duration-200 group-hover:opacity-100`} />

                            <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br shadow-2xs ${acceso.fondoIcono}`}>
                                <Icono size={22} />
                            </div>

                            <h3 className="mb-1.5 text-[15px] font-bold text-[#092C4C]">
                                {acceso.titulo}
                            </h3>

                            <p className="max-w-[240px] text-[12.5px] leading-[1.7] text-[#075B70]">
                                {acceso.descripcion}
                            </p>

                            <span className={`absolute right-5 bottom-5 flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#DCE8EF] bg-white text-[#092C4C] shadow-2xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-white ${acceso.claseFlecha}`}>
                                <ArrowRight size={18} />
                            </span>

                        </button>

                    );

                })}

            </section>

            {/* MENSAJE DE BIENESTAR */}
            <section className="mt-6 flex items-center gap-4 rounded-[16px] border border-[#DCE8EF] border-l-4 border-l-[#087F65] bg-gradient-to-r from-white via-[#F3F9FC]/60 to-white px-6 py-5 shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#092C4C] to-[#075B70] text-[#A8D94F] shadow-xs">
                    <Heart size={21} />
                </div>

                <div>

                    <h3 className="mb-1 text-[13px] font-bold text-[#092C4C]">
                        Un recordatorio para ti
                    </h3>

                    <p className="text-[12.5px] leading-[1.7] text-[#075B70]">
                        No tienes que tener todo resuelto. Dedicar tiempo
                        a tu bienestar también es una forma de avanzar.
                    </p>

                </div>

            </section>

            <footer className="mt-9 flex justify-between gap-4 border-t border-[#DCE8EF] pt-4 text-[12px] text-[#075B70] max-sm:flex-col max-sm:text-center">
                <span>Serena · Bienestar Universitario</span>
                <span>Universidad del Valle · Sede Caicedonia</span>
            </footer>

        </PanelEstudiante>

    );

}

export default InicioEstudiante;