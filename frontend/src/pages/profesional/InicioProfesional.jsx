import { useState } from 'react';
import {
    CalendarDays,
    Clock3,
    ClipboardList,
    History,
    ArrowRight,
    Leaf,
    UserRound,
    Sparkles
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import { obtenerUsuarioActual } from '../../services/usuarioService';

import PanelProfesional from '../../components/profesional/PanelProfesional';

const capitalizarTexto = (texto = '') =>
    texto
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1).toLowerCase())
        .join(' ');

function InicioProfesional() {

    const navigate = useNavigate();

    const usuario = obtenerUsuarioActual();

    const nombreFormateado = capitalizarTexto(usuario?.nombre_completo || 'Profesional');
    const primerNombre = nombreFormateado.split(' ')[0] || 'Profesional';

    const [errorAvatar, setErrorAvatar] = useState(false);

    return (

        <PanelProfesional titulo="Inicio">

            {/* BIENVENIDA ELEGANTE CON AVATAR AMPLIO */}
            <section className="relative flex min-h-[300px] items-center justify-between gap-8 overflow-hidden rounded-[24px] border border-[#64C9E8]/25 bg-[radial-gradient(circle_at_82%_25%,rgba(100,201,232,0.24),transparent_42%),radial-gradient(circle_at_92%_85%,rgba(168,217,79,0.22),transparent_45%),linear-gradient(125deg,#092C4C_0%,#075B70_54%,#087F65_100%)] px-11 py-9 text-white shadow-[0_22px_48px_rgba(9,44,76,0.22)] max-lg:px-8 max-md:min-h-[260px] max-md:p-7 max-sm:min-h-0 max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-6">

                {/* Aros geométricos finos para dar profundidad elegante */}
                <div className="pointer-events-none absolute -top-24 right-24 h-80 w-80 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-14 -bottom-28 h-72 w-72 rounded-full border border-[#A8D94F]/20" />

                <div className="relative z-10 max-w-[540px] max-sm:max-w-full">

                    <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#64C9E8]/35 bg-[#092C4C]/55 px-3.5 py-1 text-[10px] font-extrabold tracking-[1.8px] text-[#EEF7F3] shadow-xs backdrop-blur-sm">
                        <Sparkles size={13} className="text-[#A8D94F]" />
                        ESPACIO PROFESIONAL · BIENESTAR
                    </span>

                    <h1 className="mb-3.5 text-[clamp(34px,3.6vw,48px)] leading-[1.08] font-bold tracking-[-1.7px] text-white max-sm:text-[30px]">
                        ¡Hola,{' '}
                        <span className="bg-gradient-to-r from-[#A8D94F] via-[#CBE6DC] to-[#64C9E8] bg-clip-text text-transparent">
                            {primerNombre}!
                        </span>
                    </h1>

                    <p className="max-w-[490px] text-[13.5px] leading-[1.8] text-[#F3F9FC]/90 max-sm:text-[12px]">
                        Bienvenido a tu espacio de trabajo en Serena.
                        Desde aquí podrás organizar tu agenda y gestionar
                        las atenciones de los miembros de la universidad.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate('/profesional/agenda')}
                        className="group mt-6 inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#A8D94F]/50 bg-gradient-to-r from-[#087F65] to-[#0A9477] px-5 py-3 text-[12px] font-bold text-white shadow-[0_10px_22px_rgba(9,44,76,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A8D94F] hover:shadow-[0_14px_26px_rgba(9,44,76,0.40)]"
                    >
                        <CalendarDays size={16} className="text-[#A8D94F]" />
                        <span>Consultar mi agenda</span>
                        <ArrowRight
                            size={17}
                            className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                    </button>

                </div>

                {/* AVATAR DE PSICÓLOGA EN TAMAÑO PROTAGONISTA */}
                <div className="relative z-10 mr-4 flex shrink-0 flex-col items-center gap-3 max-lg:mr-0 max-sm:mt-2 max-sm:flex-row max-sm:gap-4">

                    <div className="relative rounded-full bg-gradient-to-tr from-[#A8D94F] via-[#64C9E8] to-white/70 p-[3px] shadow-[0_18px_36px_rgba(9,44,76,0.42)]">
                        <div className="h-[172px] w-[172px] overflow-hidden rounded-full bg-[#EEF7F3] max-md:h-[132px] max-md:w-[132px] max-sm:h-[96px] max-sm:w-[96px]">
                            {!errorAvatar ? (
                                <img
                                    src="/avatar-psicologa.png"
                                    alt={`Perfil de ${nombreFormateado}`}
                                    onError={() => setErrorAvatar(true)}
                                    className="h-full w-full scale-105 object-cover object-center transition-transform duration-300 hover:scale-110"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F3F9FC] to-[#DCE8EF] text-[#092C4C]">
                                    <UserRound size={56} strokeWidth={1.5} />
                                </div>
                            )}
                        </div>

                        <div
                            title="Psicología · Bienestar"
                            className="absolute right-1 bottom-1 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#A8D94F]/60 bg-[#092C4C] text-[#A8D94F] shadow-lg max-md:h-9 max-md:w-9 max-sm:h-8 max-sm:w-8"
                        >
                            <Leaf size={20} />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/20 bg-[#092C4C]/70 px-4 py-1.5 text-center shadow-sm backdrop-blur-md max-sm:text-left">
                        <span className="block text-[12px] font-bold tracking-tight text-white">
                            {primerNombre}
                        </span>
                        <span className="block text-[10.5px] font-medium text-[#CBE6DC]">
                            Psicóloga · Serena
                        </span>
                    </div>

                </div>

            </section>

            {/* ENCABEZADO */}
            <div className="mt-9 mb-5 flex items-center justify-between max-sm:mt-7">

                <div>

                    <span className="inline-flex items-center gap-2 rounded-full bg-[#F3F9FC] px-3 py-1 text-[10px] font-extrabold tracking-[1.7px] text-[#087F65] ring-1 ring-[#DCE8EF]">
                        <span className="h-2 w-2 rounded-full bg-[#A8D94F]" />
                        GESTIÓN PROFESIONAL
                    </span>

                    <h2 className="mt-2.5 mb-1 text-[22px] font-bold tracking-[-0.6px] text-[#092C4C]">
                        Tu espacio de trabajo
                    </h2>

                    <p className="text-[12px] leading-[1.65] text-[#075B70]">
                        Accede a las herramientas para organizar tus
                        actividades y realizar el seguimiento de las
                        atenciones.
                    </p>

                </div>

            </div>

            {/* ACCESOS RÁPIDOS */}
            <section className="grid grid-cols-4 gap-[18px] max-xl:grid-cols-2 max-lg:gap-3.5 max-sm:grid-cols-1">

                <article
                    onClick={() => navigate('/profesional/agenda')}
                    className="group relative flex min-h-[214px] cursor-pointer flex-col items-start overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/45 p-6 shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-1 hover:border-[#087F65] hover:shadow-[0_16px_30px_rgba(9,44,76,0.11)] max-lg:p-5 max-sm:min-h-[175px]"
                >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#087F65] via-[#075B70] to-[#A8D94F] opacity-75 transition-opacity duration-200 group-hover:opacity-100" />

                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65] shadow-2xs transition-transform duration-200 group-hover:scale-105">
                        <CalendarDays size={22} />
                    </div>

                    <div>
                        <h3 className="mb-1.5 text-[14.5px] font-bold text-[#092C4C]">
                            Mi agenda
                        </h3>
                        <p className="max-w-[230px] text-[11.5px] leading-[1.7] text-[#075B70]">
                            Consulta las citas asignadas y revisa
                            la información de cada sesión.
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Consultar agenda"
                        className="absolute right-5 bottom-5 flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#DCE8EF] bg-white text-[#092C4C] shadow-2xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-[#087F65] group-hover:bg-[#087F65] group-hover:text-white"
                    >
                        <ArrowRight size={18} />
                    </button>
                </article>

                <article
                    onClick={() => navigate('/profesional/horarios')}
                    className="group relative flex min-h-[214px] cursor-pointer flex-col items-start overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/45 p-6 shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-1 hover:border-[#075B70] hover:shadow-[0_16px_30px_rgba(9,44,76,0.11)] max-lg:p-5 max-sm:min-h-[175px]"
                >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#075B70] via-[#64C9E8] to-[#087F65] opacity-75 transition-opacity duration-200 group-hover:opacity-100" />

                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#E2F3F8] to-[#CBE6DC]/50 text-[#075B70] shadow-2xs transition-transform duration-200 group-hover:scale-105">
                        <Clock3 size={22} />
                    </div>

                    <div>
                        <h3 className="mb-1.5 text-[14.5px] font-bold text-[#092C4C]">
                            Disponibilidad
                        </h3>
                        <p className="max-w-[230px] text-[11.5px] leading-[1.7] text-[#075B70]">
                            Registra los horarios en los que
                            puedes atender nuevas citas.
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Gestionar horarios"
                        className="absolute right-5 bottom-5 flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#DCE8EF] bg-white text-[#092C4C] shadow-2xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-[#075B70] group-hover:bg-[#075B70] group-hover:text-white"
                    >
                        <ArrowRight size={18} />
                    </button>
                </article>

                <article
                    onClick={() => navigate('/profesional/atenciones')}
                    className="group relative flex min-h-[214px] cursor-pointer flex-col items-start overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/45 p-6 shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-1 hover:border-[#092C4C] hover:shadow-[0_16px_30px_rgba(9,44,76,0.11)] max-lg:p-5 max-sm:min-h-[175px]"
                >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#64C9E8] opacity-75 transition-opacity duration-200 group-hover:opacity-100" />

                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#F3F9FC] to-[#DCE8EF] text-[#092C4C] shadow-2xs transition-transform duration-200 group-hover:scale-105">
                        <ClipboardList size={22} />
                    </div>

                    <div>
                        <h3 className="mb-1.5 text-[14.5px] font-bold text-[#092C4C]">
                            Atenciones
                        </h3>
                        <p className="max-w-[230px] text-[11.5px] leading-[1.7] text-[#075B70]">
                            Registra la asistencia y la información
                            correspondiente a cada atención.
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Gestionar atenciones"
                        className="absolute right-5 bottom-5 flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#DCE8EF] bg-white text-[#092C4C] shadow-2xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-[#092C4C] group-hover:bg-[#092C4C] group-hover:text-white"
                    >
                        <ArrowRight size={18} />
                    </button>
                </article>

                <article
                    onClick={() => navigate('/profesional/historial')}
                    className="group relative flex min-h-[214px] cursor-pointer flex-col items-start overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/45 p-6 shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-1 hover:border-[#087F65] hover:shadow-[0_16px_30px_rgba(9,44,76,0.11)] max-lg:p-5 max-sm:min-h-[175px]"
                >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#087F65] via-[#A8D94F] to-[#64C9E8] opacity-75 transition-opacity duration-200 group-hover:opacity-100" />

                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#EEF8E8] to-[#E3F4EE] text-[#087F65] shadow-2xs transition-transform duration-200 group-hover:scale-105">
                        <History size={22} />
                    </div>

                    <div>
                        <h3 className="mb-1.5 text-[14.5px] font-bold text-[#092C4C]">
                            Historial
                        </h3>
                        <p className="max-w-[230px] text-[11.5px] leading-[1.7] text-[#075B70]">
                            Consulta las atenciones que has registrado
                            anteriormente.
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Consultar historial"
                        className="absolute right-5 bottom-5 flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#DCE8EF] bg-white text-[#092C4C] shadow-2xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:border-[#087F65] group-hover:bg-[#087F65] group-hover:text-white"
                    >
                        <ArrowRight size={18} />
                    </button>
                </article>

            </section>

            {/* MENSAJE INFORMATIVO */}
            <section className="mt-6 flex items-center gap-4 rounded-[16px] border border-[#DCE8EF] border-l-4 border-l-[#087F65] bg-gradient-to-r from-white via-[#F3F9FC]/60 to-white px-6 py-5 shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#092C4C] to-[#075B70] text-[#A8D94F] shadow-xs">
                    <Leaf size={21} />
                </div>

                <div>

                    <h3 className="mb-1 text-[12.5px] font-bold text-[#092C4C]">
                        Tu labor también transforma
                    </h3>

                    <p className="text-[11.5px] leading-[1.7] text-[#075B70]">
                        Cada atención es una oportunidad para contribuir
                        al bienestar de los miembros de la comunidad
                        universitaria.
                    </p>

                </div>

            </section>

            <footer className="mt-9 flex justify-between gap-4 border-t border-[#DCE8EF] pt-4 text-[10.5px] text-[#075B70] max-sm:flex-col max-sm:text-center">
                <span>Serena · Bienestar Universitario</span>
                <span>Universidad del Valle · Sede Caicedonia</span>
            </footer>

        </PanelProfesional>

    );

}

export default InicioProfesional;