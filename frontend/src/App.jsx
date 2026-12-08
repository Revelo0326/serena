import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import RegistroPage from './pages/RegistroPage';

// ==========================================
// PÁGINAS DEL ESTUDIANTE
// ==========================================

import InicioEstudiante from './pages/estudiante/InicioEstudiante';
import ProfesionalesEstudiante from './pages/estudiante/ProfesionalesEstudiante';
import MisCitasEstudiante from './pages/estudiante/MisCitasEstudiante';
import HistorialEstudiante from './pages/estudiante/HistorialEstudiante';
import NotificacionesEstudiante from './pages/estudiante/NotificacionesEstudiante';

// ==========================================
// PÁGINAS DEL PROFESIONAL
// ==========================================

import InicioProfesional from './pages/profesional/InicioProfesional';
import AgendaProfesional from './pages/profesional/AgendaProfesional';
import HorariosProfesional from './pages/profesional/HorariosProfesional';
import AtencionesProfesional from './pages/profesional/AtencionesProfesional';
import HistorialProfesional from './pages/profesional/HistorialProfesional';
import NotificacionesProfesional from './pages/profesional/NotificacionesProfesional';

// ==========================================
// PÁGINAS DEL ADMINISTRADOR
// ==========================================

import InicioAdministrador from './pages/administrador/InicioAdministrador';
import ProfesionalesAdministrador from './pages/administrador/ProfesionalesAdministrador';
import EstudiantesAdministrador from './pages/administrador/EstudiantesAdministrador';
import CarrerasAdministrador from './pages/administrador/CarrerasAdministrador';

// ==========================================
// VERIFICAR SESIÓN Y ROL DEL USUARIO
// ==========================================

const RutaProtegida = ({ rolPermitido, children }) => {

    const token = localStorage.getItem('token');
    const datosUsuario = localStorage.getItem('usuario');

    if (!token || !datosUsuario) {
        return <Navigate to="/login" replace />;
    }

    let usuario;

    try {

        usuario = JSON.parse(datosUsuario);

    } catch {

        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        return <Navigate to="/login" replace />;

    }

    if (usuario.rol !== rolPermitido) {
        return <Navigate to="/login" replace />;
    }

    return children;

};

// ==========================================
// APLICACIÓN PRINCIPAL
// ==========================================

function App() {

    return (

        <BrowserRouter>

            <div className="min-h-screen w-full bg-[#EFF6F4] text-[#243A37]">

                <Routes>

                    {/* INICIO */}

                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />

                    {/* INICIO DE SESIÓN */}

                    <Route
                        path="/login"
                        element={<LoginPage />}
                    />

                    {/* REGISTRO DE ESTUDIANTES */}

                    <Route
                        path="/registro"
                        element={<RegistroPage />}
                    />

                    {/* ==================================
                        PANEL DEL ESTUDIANTE
                    ================================== */}

                    <Route
                        path="/estudiante"
                        element={
                            <RutaProtegida rolPermitido="estudiante">
                                <InicioEstudiante />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/estudiante/profesionales"
                        element={
                            <RutaProtegida rolPermitido="estudiante">
                                <ProfesionalesEstudiante />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/estudiante/mis-citas"
                        element={
                            <RutaProtegida rolPermitido="estudiante">
                                <MisCitasEstudiante />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/estudiante/historial"
                        element={
                            <RutaProtegida rolPermitido="estudiante">
                                <HistorialEstudiante />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/estudiante/notificaciones"
                        element={
                            <RutaProtegida rolPermitido="estudiante">
                                <NotificacionesEstudiante />
                            </RutaProtegida>
                        }
                    />

                    {/* ==================================
                        PANEL DEL PROFESIONAL
                    ================================== */}

                    <Route
                        path="/profesional"
                        element={
                            <RutaProtegida rolPermitido="profesional">
                                <InicioProfesional />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/profesional/agenda"
                        element={
                            <RutaProtegida rolPermitido="profesional">
                                <AgendaProfesional />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/profesional/horarios"
                        element={
                            <RutaProtegida rolPermitido="profesional">
                                <HorariosProfesional />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/profesional/atenciones"
                        element={
                            <RutaProtegida rolPermitido="profesional">
                                <AtencionesProfesional />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/profesional/historial"
                        element={
                            <RutaProtegida rolPermitido="profesional">
                                <HistorialProfesional />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/profesional/notificaciones"
                        element={
                            <RutaProtegida rolPermitido="profesional">
                                <NotificacionesProfesional />
                            </RutaProtegida>
                        }
                    />

                    {/* ==================================
                        PANEL DEL ADMINISTRADOR
                    ================================== */}

                    <Route
                        path="/administrador"
                        element={
                            <RutaProtegida rolPermitido="administrador">
                                <InicioAdministrador />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/administrador/profesionales"
                        element={
                            <RutaProtegida rolPermitido="administrador">
                                <ProfesionalesAdministrador />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/administrador/estudiantes"
                        element={
                            <RutaProtegida rolPermitido="administrador">
                                <EstudiantesAdministrador />
                            </RutaProtegida>
                        }
                    />

                    <Route
                        path="/administrador/carreras"
                        element={
                            <RutaProtegida rolPermitido="administrador">
                                <CarrerasAdministrador />
                            </RutaProtegida>
                        }
                    />

                    {/* ==================================
                        RUTAS INEXISTENTES
                    ================================== */}

                    <Route
                        path="*"
                        element={<Navigate to="/login" replace />}
                    />

                </Routes>

            </div>

        </BrowserRouter>

    );

}

export default App;