import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Eye,
    EyeOff,
    Leaf,
    UserRoundPlus
} from 'lucide-react';

import { registrarEstudiante } from '../services/usuarioService';
import { obtenerCarreras } from '../services/carreraService';

function RegistroPage() {
    const navigate = useNavigate();

    const [carreras, setCarreras] = useState([]);
    const [cargandoCarreras, setCargandoCarreras] = useState(true);
    const [cargandoRegistro, setCargandoRegistro] = useState(false);
    const [mostrarContrasena, setMostrarContrasena] = useState(false);

    const [formulario, setFormulario] = useState({
        nombre_completo: '',
        documento: '',
        codigo_estudiantil: '',
        id_carrera: '',
        correo_institucional: '',
        contrasena: ''
    });

    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    // CARGAR CARRERAS DESDE EL BACKEND
    useEffect(() => {
        const cargarCarreras = async () => {
            try {
                const datos = await obtenerCarreras();
                setCarreras(datos);
            } catch (err) {
                setError(err.message || 'No fue posible cargar las carreras.');
            } finally {
                setCargandoCarreras(false);
            }
        };

        cargarCarreras();
    }, []);

    // ACTUALIZAR CAMPOS DEL FORMULARIO
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

    // REGISTRAR ESTUDIANTE
    const manejarRegistro = async (e) => {
        e.preventDefault();

        setError('');
        setExito('');

        if (Object.values(formulario).some((valor) => !String(valor).trim())) {
            setError('Por favor, completa todos los campos.');
            return;
        }

        if (formulario.contrasena.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }

        try {
            setCargandoRegistro(true);

            const respuesta = await registrarEstudiante({
                ...formulario,
                nombre_completo: formulario.nombre_completo.trim(),
                documento: formulario.documento.trim(),
                codigo_estudiantil: formulario.codigo_estudiantil.trim(),
                correo_institucional: formulario.correo_institucional.trim().toLowerCase(),
                id_carrera: Number(formulario.id_carrera)
            });

            setExito(respuesta.mensaje || 'Registro realizado correctamente.');

            setFormulario({
                nombre_completo: '',
                documento: '',
                codigo_estudiantil: '',
                id_carrera: '',
                correo_institucional: '',
                contrasena: ''
            });

        } catch (err) {
            setError(err.message || 'No fue posible completar el registro.');
        } finally {
            setCargandoRegistro(false);
        }
    };

    return (
        <main
            style={{
                backgroundImage:
                    'radial-gradient(circle at 10% 10%, rgba(113, 142, 137, 0.14), transparent 30%)'
            }}
            className="min-h-screen bg-[#EFF6F4] text-[#243A37]"
        >

            <header className="flex min-h-[86px] w-full items-center justify-between border-b border-[#BFDCCF] bg-white/85 px-[8%] max-[650px]:min-h-[72px] max-[650px]:px-5 max-[380px]:px-[13px]">
                <button
                    type="button"
                    onClick={() => navigate('/login')}
                    aria-label="Volver al inicio de sesión"
                    className="flex cursor-pointer items-center gap-[11px] border-0 bg-transparent p-0 text-[#243A37]"
                >
                    <span className="flex h-[42px] w-[42px] items-center justify-center rounded-[13px] bg-[#E5F1E9] text-[#243A37]">
                        <Leaf size={22} />
                    </span>

                    <span className="text-[25px] font-extrabold tracking-[-1px] text-[#243A37] max-[650px]:text-[22px]">
                        Serena
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="inline-flex cursor-pointer items-center gap-[9px] rounded-[10px] border border-[#BFDCCF] bg-white px-[15px] py-[10px] text-[13px] font-semibold text-[#718E89] transition-all duration-200 hover:border-[#718E89] hover:bg-[#F7FAF7] hover:text-[#243A37] max-[650px]:p-[9px] max-[650px]:text-[0px]"
                >
                    <ArrowLeft size={17} className="max-[650px]:h-[19px] max-[650px]:w-[19px]" />
                    Volver al inicio de sesión
                </button>
            </header>

            <section className="mx-auto w-full max-w-[850px] px-[25px] pt-12 pb-[35px] max-[650px]:px-4 max-[650px]:pt-[35px] max-[650px]:pb-[25px] max-[380px]:px-3">

                <div className="mb-[30px] text-center max-[650px]:mb-6">
                    <div className="mx-auto mb-[17px] flex h-[54px] w-[54px] items-center justify-center rounded-[17px] border border-[#BFDCCF] bg-[#E5F1E9] text-[#243A37]">
                        <UserRoundPlus size={23} />
                    </div>

                    <span className="mb-[10px] block text-[11px] font-extrabold tracking-[2px] text-[#718E89]">
                        BIENESTAR UNIVERSITARIO
                    </span>

                    <h1 className="mb-[11px] text-[clamp(29px,4vw,38px)] font-bold tracking-[-1.5px] text-[#243A37] max-[650px]:text-[29px]">
                        Crea tu cuenta en Serena
                    </h1>

                    <p className="mx-auto max-w-[520px] text-[14px] leading-[1.8] text-[#718E89]">
                        Un espacio para cuidar de ti. Completa tus datos
                        y comienza a acceder a los servicios de bienestar
                        de la Universidad del Valle.
                    </p>
                </div>

                <div className="rounded-[19px] border border-[#BFDCCF] bg-white px-10 py-[35px] shadow-[0_12px_35px_rgba(36,58,55,0.06),0_2px_7px_rgba(36,58,55,0.025)] max-[650px]:rounded-[15px] max-[650px]:px-5 max-[650px]:py-[25px] max-[380px]:px-[15px] max-[380px]:py-[22px]">

                    <div className="mb-[25px] border-b border-[#EFF6F4] pb-[19px]">
                        <h2 className="mb-1.5 text-[18px] font-bold text-[#243A37]">
                            Información personal
                        </h2>

                        <p className="text-[12px] leading-[1.6] text-[#718E89]">
                            Ingresa tus datos para crear tu cuenta de estudiante.
                        </p>
                    </div>

                    <form onSubmit={manejarRegistro}>

                        <div className="mb-[19px] flex flex-col gap-2">
                            <label
                                htmlFor="nombre_completo"
                                className="text-[12px] font-bold text-[#243A37]"
                            >
                                Nombre completo
                            </label>

                            <input
                                id="nombre_completo"
                                name="nombre_completo"
                                type="text"
                                placeholder="Ingresa tu nombre completo"
                                value={formulario.nombre_completo}
                                onChange={manejarCambio}
                                autoComplete="name"
                                required
                                className="h-[46px] w-full rounded-[9px] border border-[#BFDCCF] bg-[#F7FAF7] px-[14px] text-[13px] text-[#243A37] outline-none transition-all duration-200 placeholder:text-[#718E89]/65 focus:border-[#718E89] focus:bg-white focus:shadow-[0_0_0_3px_rgba(113,142,137,0.16)] disabled:cursor-not-allowed disabled:opacity-65"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-[17px] max-[650px]:grid-cols-1 max-[650px]:gap-0">

                            <div className="mb-[19px] flex flex-col gap-2">
                                <label
                                    htmlFor="documento"
                                    className="text-[12px] font-bold text-[#243A37]"
                                >
                                    Documento de identidad
                                </label>

                                <input
                                    id="documento"
                                    name="documento"
                                    type="text"
                                    placeholder="Número de documento"
                                    value={formulario.documento}
                                    onChange={manejarCambio}
                                    required
                                    className="h-[46px] w-full rounded-[9px] border border-[#BFDCCF] bg-[#F7FAF7] px-[14px] text-[13px] text-[#243A37] outline-none transition-all duration-200 placeholder:text-[#718E89]/65 focus:border-[#718E89] focus:bg-white focus:shadow-[0_0_0_3px_rgba(113,142,137,0.16)] disabled:cursor-not-allowed disabled:opacity-65"
                                />
                            </div>

                            <div className="mb-[19px] flex flex-col gap-2">
                                <label
                                    htmlFor="codigo_estudiantil"
                                    className="text-[12px] font-bold text-[#243A37]"
                                >
                                    Código estudiantil
                                </label>

                                <input
                                    id="codigo_estudiantil"
                                    name="codigo_estudiantil"
                                    type="text"
                                    placeholder="Código estudiantil"
                                    value={formulario.codigo_estudiantil}
                                    onChange={manejarCambio}
                                    required
                                    className="h-[46px] w-full rounded-[9px] border border-[#BFDCCF] bg-[#F7FAF7] px-[14px] text-[13px] text-[#243A37] outline-none transition-all duration-200 placeholder:text-[#718E89]/65 focus:border-[#718E89] focus:bg-white focus:shadow-[0_0_0_3px_rgba(113,142,137,0.16)] disabled:cursor-not-allowed disabled:opacity-65"
                                />
                            </div>

                        </div>

                        <div className="mb-[19px] flex flex-col gap-2">
                            <label
                                htmlFor="id_carrera"
                                className="text-[12px] font-bold text-[#243A37]"
                            >
                                Programa académico
                            </label>

                            <select
                                id="id_carrera"
                                name="id_carrera"
                                value={formulario.id_carrera}
                                onChange={manejarCambio}
                                required
                                disabled={cargandoCarreras || carreras.length === 0}
                                className="h-[46px] w-full cursor-pointer rounded-[9px] border border-[#BFDCCF] bg-[#F7FAF7] px-[14px] text-[13px] text-[#243A37] outline-none transition-all duration-200 focus:border-[#718E89] focus:bg-white focus:shadow-[0_0_0_3px_rgba(113,142,137,0.16)] disabled:cursor-not-allowed disabled:opacity-65"
                            >
                                <option value="">
                                    {cargandoCarreras
                                        ? 'Cargando programas académicos...'
                                        : 'Selecciona tu programa académico'
                                    }
                                </option>

                                {carreras.map((carrera) => (
                                    <option
                                        key={carrera.id_carrera}
                                        value={carrera.id_carrera}
                                    >
                                        {carrera.nombre_carrera}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mb-[19px] flex flex-col gap-2">
                            <label
                                htmlFor="correo_institucional"
                                className="text-[12px] font-bold text-[#243A37]"
                            >
                                Correo institucional
                            </label>

                            <input
                                id="correo_institucional"
                                name="correo_institucional"
                                type="email"
                                placeholder="nombre@correounivalle.edu.co"
                                value={formulario.correo_institucional}
                                onChange={manejarCambio}
                                autoComplete="email"
                                required
                                className="h-[46px] w-full rounded-[9px] border border-[#BFDCCF] bg-[#F7FAF7] px-[14px] text-[13px] text-[#243A37] outline-none transition-all duration-200 placeholder:text-[#718E89]/65 focus:border-[#718E89] focus:bg-white focus:shadow-[0_0_0_3px_rgba(113,142,137,0.16)] disabled:cursor-not-allowed disabled:opacity-65"
                            />
                        </div>

                        <div className="mb-[19px] flex flex-col gap-2">
                            <label
                                htmlFor="contrasena"
                                className="text-[12px] font-bold text-[#243A37]"
                            >
                                Contraseña
                            </label>

                            <div className="relative w-full">
                                <input
                                    id="contrasena"
                                    name="contrasena"
                                    type={mostrarContrasena ? 'text' : 'password'}
                                    placeholder="Mínimo 8 caracteres"
                                    value={formulario.contrasena}
                                    onChange={manejarCambio}
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                    className="h-[46px] w-full rounded-[9px] border border-[#BFDCCF] bg-[#F7FAF7] pr-12 pl-[14px] text-[13px] text-[#243A37] outline-none transition-all duration-200 placeholder:text-[#718E89]/65 focus:border-[#718E89] focus:bg-white focus:shadow-[0_0_0_3px_rgba(113,142,137,0.16)] disabled:cursor-not-allowed disabled:opacity-65"
                                />

                                <button
                                    type="button"
                                    onClick={() => setMostrarContrasena(!mostrarContrasena)}
                                    aria-label={mostrarContrasena
                                        ? 'Ocultar contraseña'
                                        : 'Mostrar contraseña'
                                    }
                                    className="absolute top-1/2 right-[14px] flex -translate-y-1/2 cursor-pointer items-center justify-center border-0 bg-transparent p-1 text-[#718E89] transition-colors duration-200 hover:text-[#243A37]"
                                >
                                    {mostrarContrasena
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            </div>

                            <span className="text-[11px] leading-[1.5] text-[#718E89]">
                                La contraseña debe contener al menos 8 caracteres.
                            </span>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="mb-[17px] rounded-[9px] border border-[#F3D0D0] bg-[#FFF5F5] px-[14px] py-3 text-[12px] leading-[1.5] text-[#B42318]"
                            >
                                {error}
                            </div>
                        )}

                        {exito && (
                            <div
                                role="status"
                                className="mb-[17px] rounded-[9px] border border-[#BFDCCF] bg-[#E5F1E9] px-[14px] py-3 text-[12px] leading-[1.5] text-[#243A37]"
                            >
                                {exito}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={
                                cargandoRegistro ||
                                cargandoCarreras ||
                                carreras.length === 0
                            }
                            className="mt-[5px] flex h-[49px] w-full cursor-pointer items-center justify-center rounded-[10px] border-0 bg-[#718E89] text-[14px] font-bold text-white shadow-[0_5px_12px_rgba(36,58,55,0.12)] transition-all duration-200 hover:-translate-y-[1px] hover:bg-[#5E7874] hover:shadow-[0_7px_16px_rgba(36,58,55,0.16)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {cargandoRegistro ? 'Registrando...' : 'Crear mi cuenta'}
                        </button>

                    </form>

                    <div className="mt-[23px] flex items-center justify-center gap-[5px] text-[12px] text-[#718E89]">
                        <span>¿Ya tienes una cuenta?</span>

                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="cursor-pointer border-0 bg-transparent p-0 text-[12px] font-bold text-[#243A37] hover:underline"
                        >
                            Inicia sesión
                        </button>
                    </div>

                </div>

                <footer className="mt-[27px] text-center text-[11px] text-[#718E89]">
                    Universidad del Valle · Sede Caicedonia
                </footer>

            </section>

        </main>
    );
}

export default RegistroPage;