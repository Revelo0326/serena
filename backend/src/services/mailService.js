import 'dotenv/config';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

export async function enviarCodigoRecuperacionCorreo({
    destinatario,
    nombre,
    codigo,
    minutosExpiracion
}) {
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #DCE8EF; border-radius: 16px; overflow: hidden; color: #092C4C;">
            <div style="background: linear-gradient(90deg, #092C4C, #075B70, #087F65); height: 6px;"></div>
            <div style="padding: 28px;">
                <p style="margin: 0; font-size: 12px; font-weight: bold; letter-spacing: 1px; color: #087F65; text-transform: uppercase;">
                    SERENA · Bienestar Universitario
                </p>
                <h2 style="margin: 10px 0 12px; font-size: 22px; color: #092C4C;">
                    Código de recuperación de contraseña
                </h2>
                <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #075B70;">
                    Hola${nombre ? ` ${nombre}` : ''}, recibimos una solicitud para restablecer la contraseña de tu cuenta institucional. Usa el siguiente código para continuar:
                </p>
                <div style="background: #F3F9FC; border: 1px dashed #075B70; border-radius: 12px; padding: 18px; text-align: center; margin: 20px 0;">
                    <span style="font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #092C4C;">
                        ${codigo}
                    </span>
                </div>
                <p style="margin: 0 0 8px; font-size: 13px; color: #075B70;">
                    Este código vence en <strong>${minutosExpiracion} minutos</strong> y solo puede usarse una vez.
                </p>
                <p style="margin: 0; font-size: 12px; color: #64748B;">
                    Si no solicitaste este cambio, puedes ignorar este mensaje de forma segura.
                </p>
            </div>
        </div>
    `;

    await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: destinatario,
        subject: `${codigo} es tu código de recuperación · SERENA`,
        html
    });
}