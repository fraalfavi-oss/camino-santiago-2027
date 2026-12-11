# Camino de Santiago 2027
Formulario propio mobile-first. QR fijo: https://fraalfavi-oss.github.io/camino-santiago-2027/

## Activación
1. Crear una hoja Google Sheets privada. En Apps Script (Extensiones), copiar Code.gs y crear Formulario.html. El manifiesto appsscript.json es opcional.
2. En propiedades del proyecto configurar SHEET_ID con el ID de la hoja. Ejecutar prepararHoja y autorizar; crea la pestaña Inscripciones sin sobrescribir datos.
3. Confirmar necesidad de DNI y domicilio, tratamiento de menores y datos de emergencia; aprobar aviso con responsable, contacto, finalidades, bases legales, plazos, derechos, destinatarios y consentimiento explícito para parroquia opcional. Configurar AVISO_PRIVACIDAD e INSCRIPCIONES_ABIERTAS=SI solo tras aprobación.
4. Implementar como aplicación web, ejecutar como propietario, acceso Cualquier persona si la cuenta lo permite. Copiar URL /exec a config.js.
5. Settings > Pages > Deploy from a branch > main > /(root).
6. Probar inscripción ficticia en ventana privada, verificar fila, eliminar prueba y comprobar QR antes de distribuir.

No publicar la hoja, credenciales ni datos de inscritos en GitHub. Revisar cuotas y abuso; no hay CAPTCHA. La confirmación solo aparece tras escritura confirmada. Exportación Excel desde Sheets. Para cerrar, cambiar INSCRIPCIONES_ABIERTAS a NO. Sin coste dentro de cuotas gratuitas, sin garantía de permanencia de terceros.

## Actualización: formulario alojado en GitHub Pages
Sustituir Code.gs y Formulario.html en Apps Script por las versiones de main. Guardar y editar la implementación existente (Nueva versión), manteniendo el mismo enlace /exec. No crear una implementación nueva. El formulario público se muestra en index.html; un iframe oculto de Apps Script proporciona el aviso y recibe solicitudes mediante postMessage con origen y token verificados. El aviso y el estado de apertura se controlan en las propiedades privadas del script. Si el navegador bloquea el puente, se muestra un acceso alternativo al formulario de Apps Script; este sí puede mostrar la barra de Google. No se envían datos personales en la URL. Comprobar el puente en Chrome Android y Safari iOS, verificar que una prueba con DNI numérico aparece una sola vez en la hoja y eliminar la prueba. No declarar el flujo probado hasta realizar esta comprobación.
