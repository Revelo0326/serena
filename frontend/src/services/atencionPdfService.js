import { jsPDF } from 'jspdf';

// ==========================================
// FORMATEAR FECHA SIN CAMBIAR EL DÍA
// ==========================================

const formatearFecha = (fecha) => {
    if (!fecha) return 'No disponible';

    const fechaTexto = String(fecha).split('T')[0];
    const partes = fechaTexto.split('-');

    if (partes.length !== 3) return fechaTexto;

    const [anio, mes, dia] = partes;

    const fechaLocal = new Date(
        Number(anio),
        Number(mes) - 1,
        Number(dia)
    );

    return fechaLocal.toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
};

// ==========================================
// FORMATEAR FECHA Y HORA DE REGISTRO
// ==========================================

const formatearFechaRegistro = (fecha) => {
    if (!fecha) return 'No disponible';

    const fechaLocal = new Date(fecha);

    if (Number.isNaN(fechaLocal.getTime())) {
        return String(fecha);
    }

    return fechaLocal.toLocaleString('es-CO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// ==========================================
// GENERAR PDF INDIVIDUAL DE UNA ATENCIÓN
// ==========================================

export const descargarAtencionPDF = (atencion) => {
    if (!atencion) {
        throw new Error('No se encontró la información de la atención.');
    }

    const pdf = new jsPDF();

    const anchoPagina = pdf.internal.pageSize.getWidth();
    const altoPagina = pdf.internal.pageSize.getHeight();
    const margen = 18;
    const anchoTexto = anchoPagina - margen * 2;

    let posicionY = 50;

    // Encabezado institucional
    pdf.setFillColor(30, 111, 92);
    pdf.rect(0, 0, anchoPagina, 38, 'F');

    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(22);
    pdf.text('SERENA', margen, 17);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text('Universidad del Valle - Sede Caicedonia', margen, 26);

    // Título
    pdf.setTextColor(40, 65, 52);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.text('REGISTRO DE ATENCION', margen, posicionY);

    posicionY += 8;

    pdf.setDrawColor(220, 232, 223);
    pdf.line(margen, posicionY, anchoPagina - margen, posicionY);

    posicionY += 12;

    // Agregar campos con control de salto de página
    const agregarCampo = (titulo, contenido) => {
        const texto = contenido === null || contenido === undefined || contenido === ''
            ? 'No registrado'
            : String(contenido);

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);

        const lineas = pdf.splitTextToSize(texto, anchoTexto);
        const alturaNecesaria = 6 + (lineas.length * 5) + 8;

        if (posicionY + alturaNecesaria > altoPagina - 25) {
            pdf.addPage();
            posicionY = 22;
        }

        pdf.setTextColor(47, 72, 57);
        pdf.text(titulo, margen, posicionY);
        posicionY += 6;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(85, 100, 90);
        pdf.text(lineas, margen, posicionY);

        posicionY += (lineas.length * 5) + 8;
    };

    // Datos del miembro de la universidad
    agregarCampo(
        'Miembro de la universidad:',
        atencion.cita?.nombre_estudiante || 'Miembro de la universidad'
    );

    // Datos de la cita
    agregarCampo(
        'Fecha de la cita:',
        formatearFecha(atencion.cita?.fecha)
    );

    agregarCampo(
        'Hora de la cita:',
        atencion.cita?.hora_inicio
            ? String(atencion.cita.hora_inicio).slice(0, 5)
            : 'No disponible'
    );

    // Asistencia
    agregarCampo(
        'Estado de asistencia:',
        atencion.asistencia === 'asistida'
            ? 'Asistio a la cita'
            : atencion.asistencia === 'no_asistida'
                ? 'No asistio a la cita'
                : 'No disponible'
    );

    // Información registrada por el profesional
    agregarCampo('Diagnostico:', atencion.diagnostico);
    agregarCampo('Notas de evolucion:', atencion.notas_evolucion);

    // Fecha del registro
    agregarCampo(
        'Fecha de registro:',
        formatearFechaRegistro(atencion.fecha_registro)
    );

    // Pie de página en todas las páginas
    const totalPaginas = pdf.internal.getNumberOfPages();

    for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
        pdf.setPage(pagina);

        pdf.setDrawColor(220, 232, 223);
        pdf.line(
            margen,
            altoPagina - 17,
            anchoPagina - margen,
            altoPagina - 17
        );

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(130, 145, 135);

        pdf.text(
            'Serena - Universidad del Valle, Sede Caicedonia',
            margen,
            altoPagina - 10
        );

        pdf.text(
            `Pagina ${pagina} de ${totalPaginas}`,
            anchoPagina - margen,
            altoPagina - 10,
            { align: 'right' }
        );
    }

    const identificador = atencion.id_atencion || 'registro';
    pdf.save(`Serena_Atencion_${identificador}.pdf`);
};