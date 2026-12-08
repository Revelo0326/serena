import { useEffect, useMemo, useState } from 'react';

import {
    Search,
    Users,
    Mail,
    GraduationCap,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    FileText,
    Sparkles
} from 'lucide-react';

import PanelAdministrador from '../../components/administrador/PanelAdministrador';
import { obtenerEstudiantesAdmin } from '../../services/administradorService';

const encabezadosTabla = [
    'Estudiante',
    'Documento',
    'Código estudiantil',
    'Correo institucional',
    'Carrera'
];

function EstudiantesAdministrador() {

    const [estudiantes, setEstudiantes] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // ==========================================
    // CONSULTAR ESTUDIANTES
    // ==========================================

    const cargarEstudiantes = async () => {

        try {

            setCargando(true);
            setError('');

            const respuesta = await obtenerEstudiantesAdmin();

            setEstudiantes(Array.isArray(respuesta) ? respuesta : []);

        } catch (error) {

            console.error('Error al consultar estudiantes:', error);

            setError(error.message || 'No fue posible cargar los estudiantes.');

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {

        cargarEstudiantes();

    }, []);

    // ==========================================
    // FILTRAR ESTUDIANTES
    // ==========================================

    const estudiantesFiltrados = useMemo(() => {

        const termino = busqueda.trim().toLowerCase();

        if (!termino) return estudiantes;

        return estudiantes.filter((estudiante) => {

            return [
                estudiante.nombre_completo,
                estudiante.documento,
                estudiante.correo_institucional,
                estudiante.codigo_estudiantil,
                estudiante.nombre_carrera
            ].some((dato) =>
                String(dato ?? '').toLowerCase().includes(termino)
            );

        });

    }, [estudiantes, busqueda]);

    return (

        <PanelAdministrador titulo="Estudiantes">

            <div className="w-full text-[#092C4C]">

                {/* ENCABEZADO */}

                <section className="relative mb-8 flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/35 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#EEF7F3] backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            Comunidad universitaria
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Estudiantes
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Consulta la información de los estudiantes
                            registrados en Serena.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/12 px-4 py-[10px] text-[12px] font-bold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:self-start"
                        onClick={cargarEstudiantes}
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
                                Total de estudiantes
                            </span>
                            <strong className="text-[21px] leading-tight font-extrabold text-[#087F65]">
                                {cargando ? '...' : estudiantes.length}
                            </strong>
                        </div>

                    </div>

                    <div className="flex min-w-[240px] flex-1 items-center gap-[11px] rounded-[12px] border border-[#DCE8EF] bg-white px-[15px] text-[#075B70] transition-all duration-200 focus-within:border-[#087F65] focus-within:ring-3 focus-within:ring-[#64C9E8]/25 max-sm:min-w-0">

                        <Search size={18} className="shrink-0 text-[#087F65]" />

                        <input
                            type="text"
                            placeholder="Buscar por nombre, documento, código o carrera..."
                            aria-label="Buscar estudiantes"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="h-[44px] w-full border-0 bg-transparent text-[13px] text-[#092C4C] outline-none placeholder:text-[#075B70]/60"
                        />

                    </div>

                </section>

                {/* CARGANDO */}

                {cargando ? (

                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <LoaderCircle
                            size={32}
                            className="mb-[15px] animate-spin text-[#087F65]"
                        />

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            Consultando estudiantes
                        </h3>

                        <p className="max-w-[400px] text-[13px] leading-[1.7] text-[#075B70]">
                            Espera un momento, estamos cargando la información.
                        </p>

                    </div>

                ) : error ? (

                    /* ERROR */

                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <AlertCircle size={34} className="mb-[15px] text-[#B91C1C]" />

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            No fue posible cargar los estudiantes
                        </h3>

                        <p className="max-w-[400px] text-[13px] leading-[1.7] text-[#075B70]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={cargarEstudiantes}
                            className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#087F65] px-[18px] py-[11px] text-[12px] font-bold text-white shadow-sm transition-colors duration-200 hover:bg-[#092C4C]"
                        >
                            <RefreshCw size={16} />
                            Intentar nuevamente
                        </button>

                    </div>

                ) : estudiantesFiltrados.length === 0 ? (

                    /* SIN RESULTADOS */

                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <div className="mb-[18px] flex h-[65px] w-[65px] items-center justify-center rounded-full bg-[#E3F4EE] text-[#087F65]">
                            <Users size={30} />
                        </div>

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            {busqueda
                                ? 'No se encontraron resultados'
                                : 'No hay estudiantes registrados'}
                        </h3>

                        <p className="max-w-[400px] text-[13px] leading-[1.7] text-[#075B70]">
                            {busqueda
                                ? 'Intenta con otro término de búsqueda.'
                                : 'Cuando existan estudiantes registrados, aparecerán aquí.'}
                        </p>

                    </div>

                ) : (

                    /* TABLA */

                    <section className="overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-white shadow-[0_8px_24px_rgba(9,44,76,0.06)]">

                        <div className="flex items-center justify-between gap-[15px] border-b border-[#DCE8EF] bg-gradient-to-r from-[#E2F3F8]/70 via-[#F3F9FC] to-[#E3F4EE]/50 px-6 py-[20px] max-sm:p-[17px]">

                            <div className="flex items-center gap-[11px]">

                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#092C4C] text-[#A8D94F] shadow-2xs">
                                    <GraduationCap size={18} />
                                </span>

                                <h2 className="m-0 text-[16px] font-bold text-[#092C4C] max-sm:text-[14px]">
                                    Listado de estudiantes
                                </h2>

                            </div>

                            <span className="rounded-full bg-[#087F65] px-3 py-1 text-[12px] font-bold whitespace-nowrap text-white shadow-2xs">
                                {estudiantesFiltrados.length}{' '}
                                {estudiantesFiltrados.length === 1
                                    ? 'estudiante'
                                    : 'estudiantes'}
                            </span>

                        </div>

                        <div className="w-full overflow-x-auto">

                            <table className="w-full min-w-[900px] border-collapse text-left">

                                <thead className="bg-[#F3F9FC]">
                                    <tr>
                                        {encabezadosTabla.map((encabezado) => (
                                            <th
                                                key={encabezado}
                                                scope="col"
                                                className="px-[17px] py-[14px] text-[12px] font-bold whitespace-nowrap text-[#075B70]"
                                            >
                                                {encabezado}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>

                                    {estudiantesFiltrados.map((estudiante) => (

                                        <tr
                                            key={estudiante.id_estudiante}
                                            className="transition-colors duration-200 hover:bg-[#F3F9FC]/70"
                                        >

                                            <td className="border-t border-[#DCE8EF] px-[17px] py-[15px] text-[13px] text-[#092C4C]">
                                                <div className="flex min-w-[190px] items-center gap-[10px] font-semibold">
                                                    <div className="flex h-[37px] w-[37px] shrink-0 items-center justify-center rounded-full bg-[#E2F3F8] text-[#075B70] ring-1 ring-[#64C9E8]/40">
                                                        <GraduationCap size={19} />
                                                    </div>
                                                    <span>
                                                        {estudiante.nombre_completo}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="border-t border-[#DCE8EF] px-[17px] py-[15px] text-[13px] text-[#075B70]">
                                                <span className="flex items-center gap-[9px] whitespace-nowrap">
                                                    <FileText size={15} className="shrink-0 text-[#087F65]" />
                                                    {estudiante.documento}
                                                </span>
                                            </td>

                                            <td className="border-t border-[#DCE8EF] px-[17px] py-[15px] text-[13px] font-medium text-[#092C4C]">
                                                {estudiante.codigo_estudiantil}
                                            </td>

                                            <td className="border-t border-[#DCE8EF] px-[17px] py-[15px] text-[13px] text-[#075B70]">
                                                <span className="flex items-center gap-[9px] whitespace-nowrap">
                                                    <Mail size={15} className="shrink-0 text-[#087F65]" />
                                                    {estudiante.correo_institucional}
                                                </span>
                                            </td>

                                            <td className="border-t border-[#DCE8EF] px-[17px] py-[15px] text-[13px]">
                                                <span className="inline-block rounded-full bg-[#E3F4EE] px-3 py-[6px] text-[12px] font-bold whitespace-nowrap text-[#087F65] ring-1 ring-[#087F65]/25">
                                                    {estudiante.nombre_carrera}
                                                </span>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </section>

                )}

            </div>

        </PanelAdministrador>

    );

}

export default EstudiantesAdministrador;