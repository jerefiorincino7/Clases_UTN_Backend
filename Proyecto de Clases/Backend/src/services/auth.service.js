/* 
    La capa de services es la capa donde se concentra la logica de negocio reutilizable
    entre distintos controllers.

    En este caso, centralizamos todo lo relacionado al envio del correo de verificacion
    de cuenta para poder reutilizarlo tanto en el registro como en el reenvio.
*/

import jwt from 'jsonwebtoken'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ENVIRONMENT from "../config/environment.config.js"
import mailerTransport from "../config/mailer.config.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const RUTA_DEL_LOGO_SLACK = path.join(__dirname, '../assets/slack-logo.png')
const CID_DEL_LOGO_SLACK = 'slack-logo'

/* Escapa caracteres especiales para evitar inyeccion de HTML en el correo */
function escaparHtml(texto) {
    return String(texto ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;')
}

/*
    Estilos tomados de Frontend/src/index.css para mantener la identidad visual:
    - Primario: #611F69 (hover #4A154B, activo #3F0E40)
    - Texto: #181818 / secundario #616061
    - Bordes: #DDDDDD
    - Enlace: #1264A3
    - Tipografia: Noto Sans
    - Radio: 12px
    Nota: en correos electronicos el CSS debe ir inline y la maquetacion
    con tablas para que se vea bien en Gmail, Outlook y Apple Mail.
*/
const ESTILOS_CORREO = {
    body: "margin:0;padding:0;background-color:#F8F8F8;font-family:'Noto Sans',Arial,Helvetica,sans-serif;color:#181818;",
    contenedor: "width:100%;background-color:#F8F8F8;padding:32px 16px;",
    tarjeta: "width:100%;max-width:600px;background-color:#FFFFFF;border:1px solid #DDDDDD;border-radius:12px;overflow:hidden;",
    barraSuperior: "height:6px;background-color:#611F69;line-height:6px;font-size:0;",
    celda: "padding:36px 40px;",
    marca: "font-size:24px;font-weight:700;letter-spacing:-0.02em;color:#4A154B;line-height:32px;",
    titulo: "margin:0 0 16px 0;font-size:28px;line-height:1.2;font-weight:700;color:#181818;letter-spacing:-0.02em;",
    parrafo: "margin:0 0 16px 0;font-size:16px;line-height:1.6;color:#181818;",
    parrafoSecundario: "margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#616061;",
    boton: "display:inline-block;padding:14px 28px;font-size:16px;font-weight:700;color:#FFFFFF;background-color:#611F69;border-radius:12px;text-decoration:none;line-height:1.2;",
    enlace: "color:#1264A3;font-weight:700;text-decoration:underline;word-break:break-all;",
    cajaAviso: "margin:24px 0 0 0;padding:14px 16px;background-color:#EAF6F1;border:1px solid rgba(0,122,90,0.25);border-radius:12px;font-size:14px;line-height:1.5;color:#007A5A;",
    divisor: "margin:28px 0 20px 0;border:0;border-top:1px solid #DDDDDD;line-height:1px;font-size:1px;",
    textoFooter: "margin:0;font-size:13px;line-height:1.5;color:#616061;",
    pie: "width:100%;max-width:600px;padding:20px 8px 0 8px;font-size:12px;line-height:1.5;color:#616061;text-align:center;"
}

/* Genera el HTML del correo de verificacion con la identidad visual de Slack */
function construirHtmlDeVerificacion({ nombre, urlDeVerificacion }) {
    const nombreSeguro = escaparHtml(nombre || '')
    const urlSegura = escaparHtml(urlDeVerificacion)
    const anioActual = new Date().getFullYear()

    const saludo = nombreSeguro
        ? `¡Hola, ${nombreSeguro}!`
        : '¡Hola!'

    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Verifica tu correo electrónico</title>
</head>
<body style="${ESTILOS_CORREO.body}">
    <!-- Texto de vista previa que muestran algunos clientes de correo -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
        Confirma tu correo electrónico para activar tu cuenta de Slack.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${ESTILOS_CORREO.contenedor}">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${ESTILOS_CORREO.tarjeta}">
                    <tr>
                        <td style="${ESTILOS_CORREO.barraSuperior}">&nbsp;</td>
                    </tr>
                    <tr>
                        <td style="${ESTILOS_CORREO.celda}">
                            <!-- Marca: logo oficial de Slack adjunto en el correo (cid) + wordmark -->
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:28px;">
                                <tr>
                                    <td valign="middle" width="36">
                                        <img src="cid:${CID_DEL_LOGO_SLACK}" width="32" height="32" alt="Slack" style="display:block;border:0;outline:none;text-decoration:none;">
                                    </td>
                                    <td valign="middle" style="padding-left:10px;${ESTILOS_CORREO.marca}">
                                        Slack
                                    </td>
                                </tr>
                            </table>

                            <h1 style="${ESTILOS_CORREO.titulo}">Verifica tu correo electrónico</h1>

                            <p style="${ESTILOS_CORREO.parrafo}">${saludo}</p>

                            <p style="${ESTILOS_CORREO.parrafo}">
                                Gracias por crear tu cuenta en Slack. Solo falta un paso:
                                confirma que este correo es tuyo para activar tu cuenta y empezar a trabajar con tu equipo.
                            </p>

                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;">
                                <tr>
                                    <td align="left" bgcolor="#611F69" style="border-radius:12px;">
                                        <a href="${urlSegura}" target="_blank" style="${ESTILOS_CORREO.boton}">
                                            Verificar mi correo electrónico
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="${ESTILOS_CORREO.parrafoSecundario}">
                                Si el botón no funciona, copia y pega este enlace en tu navegador:
                            </p>
                            <p style="${ESTILOS_CORREO.parrafoSecundario}">
                                <a href="${urlSegura}" target="_blank" style="${ESTILOS_CORREO.enlace}">${urlSegura}</a>
                            </p>

                            <div style="${ESTILOS_CORREO.cajaAviso}">
                                Por tu seguridad, no compartas este enlace con nadie.
                                Si no creaste esta cuenta, puedes ignorar este mensaje.
                            </div>

                            <hr style="${ESTILOS_CORREO.divisor}">

                            <p style="${ESTILOS_CORREO.textoFooter}">
                                Este correo se envió automáticamente, por favor no respondas a este mensaje.
                            </p>
                        </td>
                    </tr>
                </table>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${ESTILOS_CORREO.pie}">
                    <tr>
                        <td align="center">
                            &copy; ${anioActual} Slack &middot; Todos los derechos reservados.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`
}

/* Genera el HTML del correo de recuperacion de contraseña con la misma identidad visual */
function construirHtmlDeRecuperacion({ nombre, urlDeRecuperacion }) {
    const nombreSeguro = escaparHtml(nombre || '')
    const urlSegura = escaparHtml(urlDeRecuperacion)
    const anioActual = new Date().getFullYear()

    const saludo = nombreSeguro
        ? `¡Hola, ${nombreSeguro}!`
        : '¡Hola!'

    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Restablece tu contraseña</title>
</head>
<body style="${ESTILOS_CORREO.body}">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
        Restablece la contraseña de tu cuenta de Slack. El enlace vence en 15 minutos.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${ESTILOS_CORREO.contenedor}">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${ESTILOS_CORREO.tarjeta}">
                    <tr>
                        <td style="${ESTILOS_CORREO.barraSuperior}">&nbsp;</td>
                    </tr>
                    <tr>
                        <td style="${ESTILOS_CORREO.celda}">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:28px;">
                                <tr>
                                    <td valign="middle" width="36">
                                        <img src="cid:${CID_DEL_LOGO_SLACK}" width="32" height="32" alt="Slack" style="display:block;border:0;outline:none;text-decoration:none;">
                                    </td>
                                    <td valign="middle" style="padding-left:10px;${ESTILOS_CORREO.marca}">
                                        Slack
                                    </td>
                                </tr>
                            </table>

                            <h1 style="${ESTILOS_CORREO.titulo}">Restablece tu contraseña</h1>

                            <p style="${ESTILOS_CORREO.parrafo}">${saludo}</p>

                            <p style="${ESTILOS_CORREO.parrafo}">
                                Recibimos una solicitud para restablecer la contraseña de tu cuenta de Slack.
                                Si fuiste vos, hacé clic en el siguiente botón para crear una nueva contraseña.
                            </p>

                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;">
                                <tr>
                                    <td align="left" bgcolor="#611F69" style="border-radius:12px;">
                                        <a href="${urlSegura}" target="_blank" style="${ESTILOS_CORREO.boton}">
                                            Restablecer mi contraseña
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="${ESTILOS_CORREO.parrafoSecundario}">
                                Si el botón no funciona, copia y pega este enlace en tu navegador:
                            </p>
                            <p style="${ESTILOS_CORREO.parrafoSecundario}">
                                <a href="${urlSegura}" target="_blank" style="${ESTILOS_CORREO.enlace}">${urlSegura}</a>
                            </p>

                            <div style="${ESTILOS_CORREO.cajaAviso}">
                                Este enlace vence en 15 minutos. Si no solicitaste este cambio, podés ignorar este mensaje
                                y tu contraseña actual no se modificará.
                            </div>

                            <hr style="${ESTILOS_CORREO.divisor}">

                            <p style="${ESTILOS_CORREO.textoFooter}">
                                Este correo se envió automáticamente, por favor no respondas a este mensaje.
                            </p>
                        </td>
                    </tr>
                </table>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${ESTILOS_CORREO.pie}">
                    <tr>
                        <td align="center">
                            &copy; ${anioActual} Slack &middot; Todos los derechos reservados.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`
}

/* Version en texto plano del correo de recuperacion */
function construirTextoDeRecuperacion({ nombre, urlDeRecuperacion }) {
    const saludo = nombre ? `¡Hola, ${nombre}!` : '¡Hola!'

    return [
        saludo,
        '',
        'Recibimos una solicitud para restablecer la contraseña de tu cuenta de Slack. Si fuiste vos, abrí este enlace para crear una nueva contraseña:',
        urlDeRecuperacion,
        '',
        'Este enlace vence en 15 minutos. Si no solicitaste este cambio, podés ignorar este mensaje y tu contraseña actual no se modificará.',
        '',
        'Este correo se envió automáticamente, por favor no respondas a este mensaje.'
    ].join('\n')
}

/* Version en texto plano para clientes de correo que no renderizan HTML */
function construirTextoDeVerificacion({ nombre, urlDeVerificacion }) {
    const saludo = nombre ? `¡Hola, ${nombre}!` : '¡Hola!'

    return [
        saludo,
        '',
        'Gracias por crear tu cuenta en Slack. Solo falta un paso: confirma tu correo electrónico para activar tu cuenta y empezar a trabajar con tu equipo.',
        '',
        'Verifica tu correo desde este enlace:',
        urlDeVerificacion,
        '',
        'Por tu seguridad, no compartas este enlace con nadie. Si no creaste esta cuenta, puedes ignorar este mensaje.',
        '',
        'Este correo se envió automáticamente, por favor no respondas a este mensaje.'
    ].join('\n')
}

class AuthService {
    /* Genera un token de verificacion firmado con los datos del usuario */
    generarTokenDeVerificacion(usuario) {
        return jwt.sign(
            {
                email: usuario.email,
                id: usuario._id
            },
            ENVIRONMENT.JWT_SECRET_KEY
        )
    }

    /* Genera el token y envia el correo electronico con el enlace de verificacion */
    async enviarCorreoDeVerificacion(usuario) {
        const token_de_verificacion = this.generarTokenDeVerificacion(usuario)
        const url_de_verificacion = `${ENVIRONMENT.URL_FRONTEND}/email-verified/${token_de_verificacion}`
        const datos_del_correo = {
            nombre: usuario.nombre,
            urlDeVerificacion: url_de_verificacion
        }

        await mailerTransport.sendMail({
            to: usuario.email,
            from: ENVIRONMENT.GMAIL_USERNAME,
            subject: 'Confirma tu correo y activa tu cuenta de Slack',
            text: construirTextoDeVerificacion(datos_del_correo),
            html: construirHtmlDeVerificacion(datos_del_correo),
            attachments: [
                {
                    filename: 'slack-logo.png',
                    path: RUTA_DEL_LOGO_SLACK,
                    cid: CID_DEL_LOGO_SLACK,
                    contentDisposition: 'inline'
                }
            ]
        })

        return token_de_verificacion
    }

    /*
        Genera un token de recuperacion firmado con los datos del usuario.
        - proposito: 'reset_password' -> evita que un token de verificacion sirva para
          cambiar la contraseña (y viceversa).
        - expiresIn: '15m' -> el enlace vence en 15 minutos.
    */
    generarTokenDeRecuperacion(usuario) {
        return jwt.sign(
            {
                email: usuario.email,
                id: usuario._id,
                proposito: 'reset_password'
            },
            ENVIRONMENT.JWT_SECRET_KEY,
            { expiresIn: '15m' }
        )
    }

    /* Genera el token y envia el correo con el enlace al frontend para cambiar la contraseña */
    async enviarCorreoDeRecuperacion(usuario) {
        const token_de_recuperacion = this.generarTokenDeRecuperacion(usuario)
        const url_de_recuperacion = `${ENVIRONMENT.URL_FRONTEND}/reset-password/${token_de_recuperacion}`
        const datos_del_correo = {
            nombre: usuario.nombre,
            urlDeRecuperacion: url_de_recuperacion
        }

        await mailerTransport.sendMail({
            to: usuario.email,
            from: ENVIRONMENT.GMAIL_USERNAME,
            subject: 'Restablece tu contraseña de Slack',
            text: construirTextoDeRecuperacion(datos_del_correo),
            html: construirHtmlDeRecuperacion(datos_del_correo),
            attachments: [
                {
                    filename: 'slack-logo.png',
                    path: RUTA_DEL_LOGO_SLACK,
                    cid: CID_DEL_LOGO_SLACK,
                    contentDisposition: 'inline'
                }
            ]
        })

        return token_de_recuperacion
    }
}

const authService = new AuthService()
export default authService
