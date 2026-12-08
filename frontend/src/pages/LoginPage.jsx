import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Eye,
    EyeOff,
    Leaf,
    ArrowRight,
    ShieldCheck,
    X,
    Mail,
    KeyRound,
    CheckCircle2
} from 'lucide-react';
import {
    iniciarSesion,
    solicitarCodigoRecuperacion,
    verificarCodigoRecuperacion,
    restablecerContrasena
} from '../services/usuarioService';

function LoginPage() {
    const navigate = useNavigate();

    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [mostrarContrasena, setMostrarContrasena] = useState(false);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');

    // Estados del modal "Olvidé mi contraseña"
    const [modalAbierto, setModalAbierto] = useState(false);
    // 'correo' | 'codigo' | 'nueva_contrasena' | 'exito'
    const [paso, setPaso] = useState('correo');
    const [correoRec, setCorreoRec] = useState('');
    const [codigoRec, setCodigoRec] = useState('');
    const [nuevaContrasena, setNuevaContrasena] = useState('');
    const [confirmarContrasena, setConfirmarContrasena] = useState('');
    const [mostrarNueva, setMostrarNueva] = useState(false);
    const [cargandoRec, setCargandoRec] = useState(false);
    const [errorRec, setErrorRec] = useState('');
    const [infoRec, setInfoRec] = useState('');

    const manejarInicioSesion = async (e) => {
        e.preventDefault();
        setError('');

        if (!correo.trim() || !contrasena) {
            setError('Por favor, completa todos los campos.');
            return;
        }

        try {
            setCargando(true);

            const respuesta = await iniciarSesion({
                correo_institucional: correo.trim(),
                contrasena
            });

            const rol = respuesta.usuario.rol;

            switch (rol) {
                case 'estudiante':
                    navigate('/estudiante');
                    break;

                case 'profesional':
                    navigate('/profesional');
                    break;

                case 'administrador':
                    navigate('/administrador');
                    break;

                default:
                    setError('El usuario tiene un rol no reconocido.');
            }
        } catch (err) {
            setError(err.message || 'No fue posible iniciar sesión.');
        } finally {
            setCargando(false);
        }
    };

    const abrirModalRecuperacion = () => {
        setErrorRec('');
        setInfoRec('');
        setPaso('correo');
        setCorreoRec(correo.trim());
        setCodigoRec('');
        setNuevaContrasena('');
        setConfirmarContrasena('');
        setMostrarNueva(false);
        setModalAbierto(true);
    };

    const cerrarModalRecuperacion = () => {
        if (cargandoRec) return;
        setModalAbierto(false);
        setErrorRec('');
        setInfoRec('');
    };

    const manejarEnviarCodigo = async (e) => {
        e.preventDefault();
        setErrorRec('');
        setInfoRec('');

        const correoLimpio = correoRec.trim();
        if (!correoLimpio) {
            setErrorRec('Ingresa tu correo institucional.');
            return;
        }

        try {
            setCargandoRec(true);
            await solicitarCodigoRecuperacion({ correo_institucional: correoLimpio });
            setPaso('codigo');
            setInfoRec(`Enviamos un código de 6 dígitos a ${correoLimpio}. Revisa también tu carpeta de spam.`);
        } catch (err) {
            setErrorRec(err.message || 'No fue posible enviar el código.');
        } finally {
            setCargandoRec(false);
        }
    };

    const manejarVerificarCodigo = async (e) => {
        e.preventDefault();
        setErrorRec('');
        setInfoRec('');

        const codigoLimpio = codigoRec.trim();
        if (codigoLimpio.length !== 6) {
            setErrorRec('Ingresa el código de 6 dígitos que llegó a tu correo.');
            return;
        }

        try {
            setCargandoRec(true);
            await verificarCodigoRecuperacion({
                correo_institucional: correoRec.trim(),
                codigo: codigoLimpio
            });
            setPaso('nueva_contrasena');
            setInfoRec('Código verificado. Crea tu nueva contraseña.');
        } catch (err) {
            setErrorRec(err.message || 'El código es incorrecto o ha expirado.');
        } finally {
            setCargandoRec(false);
        }
    };

    const manejarGuardarContrasena = async (e) => {
        e.preventDefault();
        setErrorRec('');
        setInfoRec('');

        if (nuevaContrasena.length < 8) {
            setErrorRec('La contraseña debe tener al menos 8 caracteres.');
            return;
        }

        if (nuevaContrasena !== confirmarContrasena) {
            setErrorRec('Las contraseñas no coinciden.');
            return;
        }

        try {
            setCargandoRec(true);
            await restablecerContrasena({
                correo_institucional: correoRec.trim(),
                codigo: codigoRec.trim(),
                nueva_contrasena: nuevaContrasena
            });
            setCorreo(correoRec.trim());
            setContrasena('');
            setPaso('exito');
        } catch (err) {
            setErrorRec(err.message || 'No fue posible actualizar la contraseña.');
        } finally {
            setCargandoRec(false);
        }
    };

    return (
        <main className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-gradient-to-br from-[#F3F9FC] via-[#EEF6FA] to-[#E6F2F5] text-[#092C4C]">

            {/* FRANJA SUPERIOR DISCRETA CON TU PALETA */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#092C4C] via-[#075B70] to-[#087F65]" />

            {/* CONTENEDOR CENTRAL DE TAMAÑO MEDIO */}
            <div className="flex flex-1 items-center justify-center px-5 py-8">
                <section className="grid w-full max-w-[1020px] grid-cols-[1.05fr_0.95fr] overflow-hidden rounded-[24px] border border-[#DCE8EF] bg-white shadow-[0_20px_50px_rgba(9,44,76,0.10)] max-[860px]:max-w-[480px] max-[860px]:grid-cols-1">

                    {/* COLUMNA IZQUIERDA: IDENTIDAD SERENA + FOTO PROPORCIONADA */}
                    <div className="flex flex-col justify-between border-r border-[#DCE8EF] bg-[#F3F9FC]/75 p-8 max-[860px]:border-r-0 max-[860px]:border-b max-[860px]:p-6">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#092C4C] text-white shadow-xs">
                                    <Leaf size={20} className="text-[#A8D94F]" />
                                </span>
                                <div>
                                    <span className="block text-lg leading-none font-extrabold tracking-tight text-[#092C4C]">
                                        SERENA
                                    </span>
                                    <span className="mt-1 block text-[11px] font-semibold tracking-wider text-[#075B70] uppercase">
                                        Bienestar Universitario
                                    </span>
                                </div>
                            </div>

                            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#087F65] ring-1 ring-[#DCE8EF]">
                                Sede Caicedonia
                            </span>
                        </div>

                        {/* FOTO EN TAMAÑO EQUILIBRADO */}
                        <div className="my-6 overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white shadow-xs">
                            <img
                                src="/hero.jpg"
                                alt="Universidad del Valle Sede Caicedonia"
                                className="h-[260px] w-full object-cover max-[860px]:h-[190px]"
                            />
                        </div>

                        <div>
                            <h1 className="text-[26px] leading-[1.2] font-bold tracking-tight text-[#092C4C]">
                                Un espacio para{' '}
                                <span className="text-[#087F65]">cuidar de ti.</span>
                            </h1>
                            <p className="mt-2 text-[14px] leading-[1.65] text-[#075B70]">
                                Orientación, escucha y acompañamiento cercano para la
                                comunidad de Universidad del Valle.
                            </p>
                        </div>
                    </div>

                    {/* COLUMNA DERECHA: FORMULARIO */}
                    <div className="flex flex-col justify-center p-10 max-[860px]:p-6">
                        <div className="mb-7">
                            <span className="inline-block rounded-full bg-[#F3F9FC] px-3 py-1 text-[11px] font-bold tracking-wider text-[#087F65] uppercase ring-1 ring-[#DCE8EF]">
                                Acceso institucional
                            </span>
                            <h2 className="mt-3 text-[28px] leading-[1.2] font-bold tracking-tight text-[#092C4C]">
                                Qué bueno tenerte aquí
                            </h2>
                            <p className="mt-1.5 text-[14px] text-[#075B70]">
                                Ingresa con tus credenciales institucionales para continuar.
                            </p>
                        </div>

                        <form onSubmit={manejarInicioSesion}>
                            <div className="mb-5 flex flex-col gap-2">
                                <label
                                    htmlFor="correo"
                                    className="text-[13px] font-bold text-[#092C4C]"
                                >
                                    Correo institucional
                                </label>
                                <input
                                    id="correo"
                                    type="email"
                                    placeholder="nombre@correounivalle.edu.co"
                                    value={correo}
                                    onChange={(e) => setCorreo(e.target.value)}
                                    autoComplete="username"
                                    required
                                    className="box-border h-[48px] w-full rounded-[11px] border border-[#DCE8EF] bg-[#F3F9FC]/65 px-3.5 text-[14px] text-[#092C4C] outline-none transition-colors placeholder:text-[#075B70]/50 focus:border-[#075B70] focus:bg-white focus:ring-3 focus:ring-[#64C9E8]/25"
                                />
                            </div>

                            <div className="mb-6 flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="contrasena"
                                        className="text-[13px] font-bold text-[#092C4C]"
                                    >
                                        Contraseña
                                    </label>
                                    <button
                                        type="button"
                                        onClick={abrirModalRecuperacion}
                                        className="cursor-pointer border-0 bg-transparent p-0 text-[12px] font-bold text-[#075B70] transition-colors hover:text-[#087F65] hover:underline"
                                    >
                                        ¿Olvidaste tu contraseña?
                                    </button>
                                </div>
                                <div className="relative flex items-center">
                                    <input
                                        id="contrasena"
                                        type={mostrarContrasena ? 'text' : 'password'}
                                        placeholder="Ingresa tu contraseña"
                                        value={contrasena}
                                        onChange={(e) => setContrasena(e.target.value)}
                                        autoComplete="current-password"
                                        required
                                        className="box-border h-[48px] w-full rounded-[11px] border border-[#DCE8EF] bg-[#F3F9FC]/65 pr-12 pl-3.5 text-[14px] text-[#092C4C] outline-none transition-colors placeholder:text-[#075B70]/50 focus:border-[#075B70] focus:bg-white focus:ring-3 focus:ring-[#64C9E8]/25"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setMostrarContrasena(!mostrarContrasena)}
                                        aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                        className="absolute right-2.5 flex cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-1.5 text-[#075B70] transition-colors hover:bg-[#F3F9FC] hover:text-[#092C4C]"
                                    >
                                        {mostrarContrasena
                                            ? <EyeOff size={18} />
                                            : <Eye size={18} />
                                        }
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div
                                    role="alert"
                                    className="mb-4 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[12px] leading-[1.5] font-medium text-[#B91C1C]"
                                >
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={cargando}
                                className="mt-1 flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[11px] border-0 bg-[#087F65] text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <span>{cargando ? 'Ingresando...' : 'Iniciar sesión'}</span>
                                {!cargando && <ArrowRight size={18} />}
                            </button>
                        </form>

                        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-[13px] text-[#075B70]">
                            <span>¿Aún no tienes una cuenta?</span>
                            <button
                                type="button"
                                onClick={() => navigate('/registro')}
                                className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-bold text-[#092C4C] underline-offset-2 hover:text-[#087F65] hover:underline"
                            >
                                Regístrate aquí
                            </button>
                        </div>

                        <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-[#DCE8EF] pt-4 text-[12px] text-[#075B70]">
                            <ShieldCheck size={15} className="text-[#087F65]" />
                            <span>Universidad del Valle · Sede Caicedonia</span>
                        </div>
                    </div>

                </section>
            </div>

            {/* MODAL DE RECUPERACIÓN DE CONTRASEÑA */}
            {modalAbierto && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="titulo-recuperar"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C4C]/45 px-4 py-6 backdrop-blur-[2px]"
                >
                    <div className="w-full max-w-[440px] rounded-[22px] border border-[#DCE8EF] bg-white p-6 shadow-[0_24px_60px_rgba(9,44,76,0.22)]">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="inline-block rounded-full bg-[#F3F9FC] px-3 py-1 text-[11px] font-bold tracking-wider text-[#087F65] uppercase ring-1 ring-[#DCE8EF]">
                                    Recuperar acceso
                                </span>
                                <h3
                                    id="titulo-recuperar"
                                    className="mt-2.5 text-[20px] font-bold text-[#092C4C]"
                                >
                                    {paso === 'correo' && 'Enviar código al correo'}
                                    {paso === 'codigo' && 'Ingresa el código'}
                                    {paso === 'nueva_contrasena' && 'Nueva contraseña'}
                                    {paso === 'exito' && 'Contraseña actualizada'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={cerrarModalRecuperacion}
                                aria-label="Cerrar ventana"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE8EF] bg-[#F3F9FC]/60 text-[#075B70] transition-colors hover:bg-[#F3F9FC] hover:text-[#092C4C]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {infoRec && paso !== 'exito' && (
                            <div className="mt-4 rounded-[10px] border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2.5 text-[12px] leading-[1.5] font-medium text-[#075B70]">
                                {infoRec}
                            </div>
                        )}

                        {errorRec && (
                            <div
                                role="alert"
                                className="mt-4 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[12px] leading-[1.5] font-medium text-[#B91C1C]"
                            >
                                {errorRec}
                            </div>
                        )}

                        {/* PASO 1: PEDIR CORREO */}
                        {paso === 'correo' && (
                            <form onSubmit={manejarEnviarCodigo} className="mt-4">
                                <p className="mb-4 text-[13px] leading-[1.55] text-[#075B70]">
                                    Ingresa tu correo institucional y te enviaremos un código temporal de 6 dígitos.
                                </p>
                                <div className="mb-5 flex flex-col gap-2">
                                    <label
                                        htmlFor="correo-rec"
                                        className="text-[13px] font-bold text-[#092C4C]"
                                    >
                                        Correo institucional
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="correo-rec"
                                            type="email"
                                            placeholder="nombre@correounivalle.edu.co"
                                            value={correoRec}
                                            onChange={(e) => setCorreoRec(e.target.value)}
                                            required
                                            className="box-border h-[46px] w-full rounded-[11px] border border-[#DCE8EF] bg-[#F3F9FC]/65 pr-10 pl-3.5 text-[14px] text-[#092C4C] outline-none transition-colors focus:border-[#075B70] focus:bg-white focus:ring-3 focus:ring-[#64C9E8]/25"
                                        />
                                        <Mail size={17} className="pointer-events-none absolute right-3.5 text-[#075B70]/70" />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={cargandoRec}
                                    className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[11px] border-0 bg-[#087F65] text-[14px] font-bold text-white transition-colors hover:bg-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span>{cargandoRec ? 'Enviando código...' : 'Enviar código'}</span>
                                    {!cargandoRec && <ArrowRight size={17} />}
                                </button>
                            </form>
                        )}

                        {/* PASO 2: INGRESAR CÓDIGO */}
                        {paso === 'codigo' && (
                            <form onSubmit={manejarVerificarCodigo} className="mt-4">
                                <div className="mb-5 flex flex-col gap-2">
                                    <label
                                        htmlFor="codigo-rec"
                                        className="text-[13px] font-bold text-[#092C4C]"
                                    >
                                        Código de 6 dígitos
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="codigo-rec"
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={6}
                                            placeholder="000000"
                                            value={codigoRec}
                                            onChange={(e) => setCodigoRec(e.target.value.replace(/\D/g, ''))}
                                            required
                                            className="box-border h-[46px] w-full rounded-[11px] border border-[#DCE8EF] bg-[#F3F9FC]/65 pr-10 pl-3.5 text-[16px] font-bold tracking-[0.3em] text-[#092C4C] outline-none transition-colors focus:border-[#075B70] focus:bg-white focus:ring-3 focus:ring-[#64C9E8]/25"
                                        />
                                        <KeyRound size={17} className="pointer-events-none absolute right-3.5 text-[#075B70]/70" />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={cargandoRec}
                                    className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[11px] border-0 bg-[#087F65] text-[14px] font-bold text-white transition-colors hover:bg-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span>{cargandoRec ? 'Verificando...' : 'Verificar código'}</span>
                                </button>
                                <div className="mt-3 flex items-center justify-between text-[12px] text-[#075B70]">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setErrorRec('');
                                            setInfoRec('');
                                            setPaso('correo');
                                        }}
                                        className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#075B70] hover:text-[#092C4C] hover:underline"
                                    >
                                        Cambiar correo
                                    </button>
                                    <button
                                        type="button"
                                        disabled={cargandoRec}
                                        onClick={manejarEnviarCodigo}
                                        className="cursor-pointer border-0 bg-transparent p-0 font-bold text-[#087F65] hover:underline disabled:opacity-50"
                                    >
                                        Reenviar código
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* PASO 3: NUEVA CONTRASEÑA */}
                        {paso === 'nueva_contrasena' && (
                            <form onSubmit={manejarGuardarContrasena} className="mt-4">
                                <div className="mb-4 flex flex-col gap-2">
                                    <label
                                        htmlFor="nueva-pass"
                                        className="text-[13px] font-bold text-[#092C4C]"
                                    >
                                        Nueva contraseña
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="nueva-pass"
                                            type={mostrarNueva ? 'text' : 'password'}
                                            placeholder="Mínimo 8 caracteres"
                                            value={nuevaContrasena}
                                            onChange={(e) => setNuevaContrasena(e.target.value)}
                                            required
                                            className="box-border h-[46px] w-full rounded-[11px] border border-[#DCE8EF] bg-[#F3F9FC]/65 pr-11 pl-3.5 text-[14px] text-[#092C4C] outline-none transition-colors focus:border-[#075B70] focus:bg-white focus:ring-3 focus:ring-[#64C9E8]/25"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setMostrarNueva(!mostrarNueva)}
                                            aria-label="Mostrar u ocultar contraseña"
                                            className="absolute right-2.5 flex cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-1.5 text-[#075B70] hover:text-[#092C4C]"
                                        >
                                            {mostrarNueva ? <EyeOff size={17} /> : <Eye size={17} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="mb-5 flex flex-col gap-2">
                                    <label
                                        htmlFor="confirmar-pass"
                                        className="text-[13px] font-bold text-[#092C4C]"
                                    >
                                        Confirmar contraseña
                                    </label>
                                    <input
                                        id="confirmar-pass"
                                        type={mostrarNueva ? 'text' : 'password'}
                                        placeholder="Repite la contraseña"
                                        value={confirmarContrasena}
                                        onChange={(e) => setConfirmarContrasena(e.target.value)}
                                        required
                                        className="box-border h-[46px] w-full rounded-[11px] border border-[#DCE8EF] bg-[#F3F9FC]/65 px-3.5 text-[14px] text-[#092C4C] outline-none transition-colors focus:border-[#075B70] focus:bg-white focus:ring-3 focus:ring-[#64C9E8]/25"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={cargandoRec}
                                    className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[11px] border-0 bg-[#087F65] text-[14px] font-bold text-white transition-colors hover:bg-[#092C4C] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span>{cargandoRec ? 'Guardando...' : 'Actualizar contraseña'}</span>
                                </button>
                            </form>
                        )}

                        {/* PASO 4: ÉXITO */}
                        {paso === 'exito' && (
                            <div className="mt-4 text-center">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#087F65]">
                                    <CheckCircle2 size={26} />
                                </div>
                                <p className="mb-5 text-[13px] leading-[1.6] text-[#075B70]">
                                    Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión con tu nueva clave.
                                </p>
                                <button
                                    type="button"
                                    onClick={cerrarModalRecuperacion}
                                    className="h-[46px] w-full cursor-pointer rounded-[11px] border-0 bg-[#087F65] text-[14px] font-bold text-white transition-colors hover:bg-[#092C4C]"
                                >
                                    Volver a iniciar sesión
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* PIE EXTERIOR SUTIL PARA ACOMPAÑAR EL FONDO */}
            <footer className="px-5 py-3 text-center text-[11px] text-[#075B70]/80">
                Serena · Plataforma de Bienestar Universitario
            </footer>

        </main>
    );
}

export default LoginPage;