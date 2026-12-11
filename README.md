# Camino de Santiago 2027
Formulario propio mobile-first. QR fijo: https://fraalfavi-oss.github.io/camino-santiago-2027/

## Activación
1. Crear una hoja Google Sheets privada. En Apps Script (Extensiones), copiar Code.gs y crear Formulario.html. El manifiesto appsscript.json es opcional.
2. En propiedades del proyecto configurar SHEET_ID con el ID de la hoja. Ejecutar prepararHoja_ y autorizar; crea la pestaña Inscripciones sin sobrescribir datos.
3. Confirmar necesidad de DNI y domicilio, tratamiento de menores y datos de emergencia; aprobar aviso con responsable, contacto, finalidades, bases legales, plazos, derechos, destinatarios y consentimiento explícito para parroquia opcional. Configurar AVISO_PRIVACIDAD e INSCRIPCIONES_ABIERTAS=SI solo tras aprobación.
4. Implementar como aplicación web, ejecutar como propietario, acceso Cualquier persona si la cuenta lo permite. Copiar URL /exec a config.js.
5. Settings > Pages > Deploy from a branch > main > /(root).
6. Probar inscripción ficticia en ventana privada, verificar fila, eliminar prueba y comprobar QR antes de distribuir.

No publicar la hoja, credenciales ni datos de inscritos en GitHub. Revisar cuotas y abuso; no hay CAPTCHA. La confirmación solo aparece tras escritura confirmada. Exportación Excel desde Sheets. Para cerrar, cambiar INSCRIPCIONES_ABIERTAS a NO. Sin coste dentro de cuotas gratuitas, sin garantía de permanencia de terceros.
