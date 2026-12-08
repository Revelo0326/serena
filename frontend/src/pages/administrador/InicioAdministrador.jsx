import { useEffect, useState } from 'react';

import {
    Users,
    GraduationCap,
    BriefcaseMedical,
    BookOpen,
    RefreshCw,
    AlertCircle,
    ArrowRight,
    Sparkles
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import PanelAdministrador from '../../components/administrador/PanelAdministrador';

import {
    obtenerEstudiantesAdmin,
    obtenerProfesionalesActivosAdmin
} from '../../services/administradorService';

function InicioAdministrador() {

    const navigate = useNavigate();

    const [estudiantes, setEstudiantes] = useState([]);
    const [profesionales, setProfesionales] = useState([]);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // ==========================================
    // CARGAR INFORMACIÓN GENERAL
    // ==========================================

    const cargarDatos = async () => {

        try {

            setCargando(true);
            setError('');

            const [listaEstudiantes, listaProfesionales] = await Promise.all([
                obtenerEstudiantesAdmin(),
                obtenerProfesionalesActivosAdmin()
            ]);

            setEstudiantes(
                Array.isArray(listaEstudiantes) ? listaEstudiantes : []
            );

            setProfesionales(
                Array.isArray(listaProfesionales) ? listaProfesionales : []
            );

        } catch (error) {

            console.error('Error al cargar el inicio:', error);

            setError(error.message || 'No fue posible cargar la información.');

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {

        cargarDatos();

    }, []);

    // ==========================================
    // ACCESOS RÁPIDOS
    // ==========================================

    const accesos = [
        {
            titulo: 'Profesionales',
            descripcion: 'Registra, edita y activa o desactiva las cuentas profesionales.',
            ruta: '/administrador/profesionales',
            icono: BriefcaseMedical,
            barra: 'from-[#087F65] via-[#075B70] to-[#A8D94F]',
            fondoIcono: 'from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65]',
            hover: 'hover:border-[#087F65] group-hover:border-[#087F65] group-hover:bg-[#087F65]'
        },
        {
            titulo: 'Estudiantes',
            descripcion: 'Consulta los datos de los estudiantes registrados.',
            ruta: '/administrador/estudiantes',
            icono: GraduationCap,
            barra: 'from-[#075B70] via-[#64C9E8] to-[#087F65]',
            fondoIcono: 'from-[#E2F3F8] to-[#CBE6DC]/50 text-[#075B70]',
            hover: 'hover:border-[#075B70] group-hover:border-[#075B70] group-hover:bg-[#075B70]'
        },
        {
            titulo: 'Carreras',
            descripcion: 'Revisa las carreras académicas disponibles en Serena.',
            ruta: '/administrador/carreras',
            icono: BookOpen,
            barra: 'from-[#092C4C] via-[#075B70] to-[#64C9E8]',
            fondoIcono: 'from-[#F3F9FC] to-[#DCE8EF] text-[#092C4C]',
            hover: 'hover:border-[#092C4C] group-hover:border-[#092C4C] group-hover:bg-[#092C4C]'
        }
    ];

    return (

        <PanelAdministrador titulo="Inicio">

            <div className="w-full text-[#092C4C]">

                {/* ENCABEZADO */}

                <section className="relative mb-8 flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/35 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#EEF7F3] backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            Panel de administración
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Bienvenido a Serena
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Administra la información y los registros
                            de la comunidad universitaria.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/12 px-4 py-[10px] text-[12px] font-bold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:self-start"
                        onClick={cargarDatos}
                        disabled={cargando}
                    >
                        <RefreshCw
                            size={16}
                            className={`text-[#A8D94F] ${cargando ? 'animate-spin' : ''}`}
                        />
                        Actualizar
                    </button>

                </section>

                {/* ERROR */}

                {error && (

                    <div className="mb-[22px] flex items-center gap-[10px] rounded-[11px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-[14px] text-[13px] font-semibold text-[#B91C1C]">

                        <AlertCircle size={19} className="shrink-0" />

                        <span className="flex-1">{error}</span>

                        <button
                            type="button"
                            onClick={cargarDatos}
                            className="cursor-pointer rounded-[8px] border border-[#FECACA] bg-white px-3 py-[7px] text-[12px] font-bold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2]"
                        >
                            Reintentar
                        </button>

                    </div>

                )}

                {/* RESUMEN */}

                <section className="mb-9 grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-3">

                    <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#E3F4EE]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#087F65] to-[#A8D94F]" />
                        <div className="flex items-center justify-between">
                            <span className="text-[12px] font-bold text-[#075B70]">
                                Estudiantes registrados
                            </span>
                            <GraduationCap size={18} className="text-[#087F65]" />
                        </div>
                        <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#087F65]">
                            {cargando ? '...' : estudiantes.length}
                        </span>
                    </div>

                    <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#E2F3F8]/45 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)]">
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#075B70] to-[#64C9E8]" />
                        <div className="flex items-center justify-between">
                            <span className="text-[12px] font-bold text-[#075B70]">
                                Profesionales activos
                            </span>
                            <BriefcaseMedical size={18} className="text-[#075B70]" />
                        </div>
                        <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#075B70]">
                            {cargando ? '...' : profesionales.length}
                        </span>
                    </div>

                    <div className="relative overflow-hidden rounded-[16px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/60 px-5 py-4 shadow-[0_8px_20px_rgba(9,44,76,0.06)] max-lg:col-span-2 max-sm:col-span-1">
                        <div className="absolute inset-x-0 top-0 h-1 bg-[#092C4C]" />
                        <div className="flex items-center justify-between">
                            <span className="text-[12px] font-bold text-[#075B70]">
                                Total de usuarios
                            </span>
                            <Users size={18} className="text-[#092C4C]" />
                        </div>
                        <span className="mt-2 block text-[28px] leading-none font-extrabold text-[#092C4C]">
                            {cargando
                                ? '...'
                                : estudiantes.length + profesionales.length}
                        </span>
                    </div>

                </section>

                {/* ACCESOS RÁPIDOS */}

                <div className="mb-5">

                    <h2 className="mb-1 text-[21px] font-bold tracking-[-0.6px] text-[#092C4C]">
                        Gestión de Serena
                    </h2>

                    <p className="text-[13px] leading-[1.6] text-[#075B70]">
                        Entra a cada sección para consultar o administrar
                        sus registros.
                    </p>

                </div>

                <section className="grid grid-cols-3 gap-[18px] max-lg:grid-cols-2 max-sm:grid-cols-1">

                    {accesos.map((acceso) => {

                        const Icono = acceso.icono;

                        return (

                            <button
                                type="button"
                                key={acceso.ruta}
                                onClick={() => navigate(acceso.ruta)}
                                className={`group relative flex min-h-[200px] cursor-pointer flex-col items-start overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/45 p-6 text-left shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_30px_rgba(9,44,76,0.11)] max-sm:min-h-[170px] ${acceso.hover.split(' ')[0]}`}
                            >

                                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${acceso.barra} opacity-75 transition-opacity duration-200 group-hover:opacity-100`} />

                                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br shadow-2xs ${acceso.fondoIcono}`}>
                                    <Icono size={22} />
                                </div>

                                <h3 className="mb-1.5 text-[15px] font-bold text-[#092C4C]">
                                    {acceso.titulo}
                                </h3>

                                <p className="max-w-[250px] text-[12.5px] leading-[1.7] text-[#075B70]">
                                    {acceso.descripcion}
                                </p>

                                <span className={`absolute right-5 bottom-5 flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#DCE8EF] bg-white text-[#092C4C] shadow-2xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-white ${acceso.hover.split(' ').slice(1).join(' ')}`}>
                                    <ArrowRight size={18} />
                                </span>

                            </button>

                        );

                    })}

                </section>

            </div>

        </PanelAdministrador>

    );

}

export default InicioAdministrador;