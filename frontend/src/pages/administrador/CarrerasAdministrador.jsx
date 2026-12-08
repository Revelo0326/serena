import { useEffect, useMemo, useState } from 'react';

import {
    Search,
    BookOpen,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    GraduationCap,
    Sparkles
} from 'lucide-react';

import PanelAdministrador from '../../components/administrador/PanelAdministrador';
import { obtenerCarreras } from '../../services/carreraService';

function CarrerasAdministrador() {

    const [carreras, setCarreras] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // ==========================================
    // CONSULTAR CARRERAS
    // ==========================================

    const cargarCarreras = async () => {

        try {

            setCargando(true);
            setError('');

            const respuesta = await obtenerCarreras();

            setCarreras(Array.isArray(respuesta) ? respuesta : []);

        } catch (error) {

            console.error('Error al consultar carreras:', error);

            setError(
                error.message || 'No fue posible cargar las carreras.'
            );

        } finally {

            setCargando(false);

        }

    };

    useEffect(() => {

        cargarCarreras();

    }, []);

    // ==========================================
    // FILTRAR CARRERAS
    // ==========================================

    const carrerasFiltradas = useMemo(() => {

        const termino = busqueda.trim().toLowerCase();

        if (!termino) return carreras;

        return carreras.filter((carrera) =>
            String(carrera.nombre_carrera ?? '')
                .toLowerCase()
                .includes(termino)
        );

    }, [carreras, busqueda]);

    return (

        <PanelAdministrador titulo="Carreras">

            <div className="w-full text-[#092C4C]">

                {/* ENCABEZADO */}

                <section className="relative mb-8 flex items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#075B70]/35 bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65] px-7 py-6 text-white shadow-[0_14px_32px_rgba(9,44,76,0.16)] max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:py-5">

                    <div className="pointer-events-none absolute -top-20 -right-14 h-60 w-60 rounded-full bg-[#64C9E8]/20 blur-2xl" />

                    <div className="relative z-10">

                        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#EEF7F3] backdrop-blur-xs">
                            <Sparkles size={12} className="text-[#A8D94F]" />
                            Oferta académica
                        </span>

                        <h1 className="mb-1.5 text-[29px] leading-tight font-extrabold tracking-tight text-white max-sm:text-[25px]">
                            Carreras
                        </h1>

                        <p className="max-w-[650px] text-[13.5px] leading-[1.7] text-[#F3F9FC]/90 max-sm:text-[13px]">
                            Consulta las carreras académicas disponibles
                            en Serena.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="relative z-10 inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-white/25 bg-white/12 px-4 py-[10px] text-[12px] font-bold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60 max-sm:self-start"
                        onClick={cargarCarreras}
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
                            <BookOpen size={20} />
                        </div>

                        <div>
                            <span className="block text-[12px] font-semibold text-[#075B70]">
                                Total de carreras
                            </span>
                            <strong className="text-[21px] leading-tight font-extrabold text-[#087F65]">
                                {cargando ? '...' : carreras.length}
                            </strong>
                        </div>

                    </div>

                    <div className="flex min-w-[240px] flex-1 items-center gap-[11px] rounded-[12px] border border-[#DCE8EF] bg-white px-[15px] text-[#075B70] transition-all duration-200 focus-within:border-[#087F65] focus-within:ring-3 focus-within:ring-[#64C9E8]/25 max-sm:min-w-0">

                        <Search size={18} className="shrink-0 text-[#087F65]" />

                        <input
                            type="text"
                            placeholder="Buscar carrera..."
                            aria-label="Buscar carrera"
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
                            Consultando carreras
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
                            No fue posible cargar las carreras
                        </h3>

                        <p className="max-w-[400px] text-[13px] leading-[1.7] text-[#075B70]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={cargarCarreras}
                            className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#087F65] px-[18px] py-[11px] text-[12px] font-bold text-white shadow-sm transition-colors duration-200 hover:bg-[#092C4C]"
                        >
                            <RefreshCw size={16} />
                            Intentar nuevamente
                        </button>

                    </div>

                ) : carrerasFiltradas.length === 0 ? (

                    /* SIN RESULTADOS */

                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[16px] border border-[#DCE8EF] bg-white px-[25px] py-[35px] text-center shadow-[0_6px_18px_rgba(9,44,76,0.04)]">

                        <div className="mb-[18px] flex h-[65px] w-[65px] items-center justify-center rounded-full bg-[#E3F4EE] text-[#087F65]">
                            <BookOpen size={30} />
                        </div>

                        <h3 className="mb-[9px] text-[16px] font-bold text-[#092C4C]">
                            {busqueda
                                ? 'No se encontraron resultados'
                                : 'No hay carreras registradas'}
                        </h3>

                        <p className="max-w-[400px] text-[13px] leading-[1.7] text-[#075B70]">
                            {busqueda
                                ? 'Intenta con otro término de búsqueda.'
                                : 'Las carreras registradas aparecerán aquí.'}
                        </p>

                    </div>

                ) : (

                    /* LISTADO DE CARRERAS */

                    <div className="grid grid-cols-3 gap-[18px] max-lg:grid-cols-2 max-sm:grid-cols-1">

                        {carrerasFiltradas.map((carrera) => (

                            <article
                                className="relative flex min-h-[170px] flex-col overflow-hidden rounded-[18px] border border-[#DCE8EF] bg-gradient-to-b from-white to-[#F3F9FC]/45 p-[22px] shadow-[0_8px_22px_rgba(9,44,76,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#075B70]/50 hover:shadow-[0_14px_30px_rgba(9,44,76,0.11)]"
                                key={carrera.id_carrera}
                            >

                                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#087F65] via-[#075B70] to-[#A8D94F] opacity-75" />

                                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#E3F4EE] to-[#CBE6DC]/70 text-[#087F65] shadow-2xs">
                                    <GraduationCap size={24} />
                                </div>

                                <h3 className="mb-4 flex-1 text-[15px] leading-[1.45] font-bold text-[#092C4C]">
                                    {carrera.nombre_carrera}
                                </h3>

                                <div className="border-t border-[#DCE8EF] pt-3">
                                    <span className="inline-flex items-center gap-[7px] text-[12px] font-semibold text-[#075B70]">
                                        <BookOpen size={15} className="text-[#087F65]" />
                                        Carrera registrada
                                    </span>
                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </div>

        </PanelAdministrador>

    );

}

export default CarrerasAdministrador;