const CABECERAS=['Fecha de registro','Referencia','Nombre','Apellidos','Direccion','Parroquia (opcional)','Edad','DNI/NIE','Telefono','Contacto de emergencia','Telefono de emergencia','Consentimiento parroquia','Aviso de privacidad leido','Estado'];
function prepararHoja_(){
 const p=PropertiesService.getScriptProperties(), id=p.getProperty('SHEET_ID');
 if(!id)throw new Error('Configura SHEET_ID en propiedades del proyecto.');
 const ss=SpreadsheetApp.openById(id); ss.setSpreadsheetTimeZone('Europe/Madrid');
 const s=ss.getSheetByName('Inscripciones')||ss.insertSheet('Inscripciones');
 if(s.getLastRow()===0){s.getRange(1,1,1,CABECERAS.length).setValues([CABECERAS]).setFontWeight('bold').setBackground('#102d45').setFontColor('#ffffff').setWrap(true);}
 if(JSON.stringify(s.getRange(1,1,1,CABECERAS.length).getValues()[0])!==JSON.stringify(CABECERAS))throw new Error('Cabeceras incompatibles. No se modifican datos existentes.');
 s.setFrozenRows(1);s.setRowHeight(1,42);s.setColumnWidths(1,CABECERAS.length,175);s.setColumnWidth(5,320);s.setColumnWidth(10,240);s.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm:ss');s.getRange('B2:F').setNumberFormat('@');s.getRange('H2:N').setNumberFormat('@');
}
function config_(){const p=PropertiesService.getScriptProperties();const c={id:p.getProperty('SHEET_ID'),aviso:p.getProperty('AVISO_PRIVACIDAD')};if(!c.id||!c.aviso||p.getProperty('INSCRIPCIONES_ABIERTAS')!=='SI')throw new Error('Inscripciones no habilitadas.');return c;}
function doGet(e){if(e && e.parameter && e.parameter.bridge==='1' && /^[a-zA-Z0-9-]{15,80}$/.test(e.parameter.token||''))return puente_(e.parameter.token);try{const c=config_(),t=HtmlService.createTemplateFromFile('Formulario');t.aviso=c.aviso;return t.evaluate().setTitle('Camino de Santiago 2027').addMetaTag('viewport','width=device-width, initial-scale=1');}catch(e){return HtmlService.createHtmlOutput('<h1>Inscripciones próximamente</h1>').addMetaTag('viewport','width=device-width, initial-scale=1');}}
function texto_(v,n){if(typeof v!=='string')return '';const t=v.trim();return t.length<=n?t:'';}
function celda_(v){return /^[\s]*[=+@\-]/.test(v)?"'"+v:v;}
function dniValido_(v){return /^[A-Z0-9]{1,30}$/.test(v)&&/\d/.test(v);}
function telValido_(v){const n=v.replace(/\D/g,'');return /^\+?[0-9 ()-]{7,30}$/.test(v)&&n.length>=7&&n.length<=15;}
function registrar(datos){
 const c=config_();if(!datos||typeof datos!=='object'||datos.web)throw new Error('Solicitud no valida.');
 const nombre=texto_(datos.nombre,100),apellidos=texto_(datos.apellidos,140),direccion=texto_(datos.direccion,250),parroquia=texto_(datos.parroquia,140),edad=Number(datos.edad),dni=texto_(datos.dni,30).toUpperCase().replace(/[\s-]/g,''),tel=texto_(datos.telefono,30),contacto=texto_(datos.contacto,150),telEmergencia=texto_(datos.telEmergencia,30),ref=texto_(datos.ref,60);
 if(!nombre||!apellidos||direccion.length<3||!/^\d{1,3}$/.test(String(datos.edad))||!Number.isInteger(edad)||edad<0||edad>120||!dniValido_(dni)||!telValido_(tel)||!contacto||!telValido_(telEmergencia)||datos.privacidad!==true||(parroquia&&datos.consentimientoParroquia!==true)||!/^[a-zA-Z0-9-]{15,60}$/.test(ref))return {ok:false,mensaje:'Revisa los campos obligatorios y los teléfonos.'};
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{const s=SpreadsheetApp.openById(c.id).getSheetByName('Inscripciones');if(!s||JSON.stringify(s.getRange(1,1,1,CABECERAS.length).getValues()[0])!==JSON.stringify(CABECERAS))throw new Error('Configuracion de hoja incorrecta.');
 const rows=s.getLastRow();if(rows>1&&s.getRange(2,2,rows-1,1).createTextFinder(ref).matchEntireCell(true).findNext())return {ok:true,ref};
 s.appendRow([new Date(),ref,celda_(nombre),celda_(apellidos),celda_(direccion),celda_(parroquia),edad,dni,celda_(tel),celda_(contacto),celda_(telEmergencia),parroquia?'Si':'No aplica','Si','Recibida']);SpreadsheetApp.flush();return {ok:true,ref};
 }finally{lock.releaseLock();}
}

// Ejecutar desde el editor antes de abrir las inscripciones.
function prepararHoja() {
  if (PropertiesService.getScriptProperties().getProperty('INSCRIPCIONES_ABIERTAS') === 'SI') {
    throw new Error('Cierra las inscripciones antes de preparar la hoja.');
  }
  prepararHoja_();
  Logger.log('Hoja Inscripciones preparada correctamente.');
}

const ORIGEN_WEB = 'https://fraalfavi-oss.github.io';

function puente_(token) {
  let estado = { abierto: false, aviso: '' };
  try { const c = config_(); estado = { abierto: true, aviso: c.aviso }; } catch(e) {}
  const inicial = JSON.stringify({ token, estado, origen: ORIGEN_WEB }).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body><script>const cfg=' + inicial + ';' +
    'const enviar=(tipo,datos)=>window.top.postMessage({canal:"camino2027",token:cfg.token,tipo,...datos},cfg.origen);' +
    'window.addEventListener("message",e=>{const d=e.data;if(e.source!==window.top||e.origin!==cfg.origen||!d||d.canal!=="camino2027"||d.token!==cfg.token||d.tipo!=="registrar")return;' +
    'google.script.run.withSuccessHandler(r=>enviar("resultado",{solicitud:d.solicitud,resultado:r})).withFailureHandler(()=>enviar("resultado",{solicitud:d.solicitud,resultado:{ok:false,mensaje:"No se ha podido confirmar la inscripción. Inténtalo nuevamente."}})).registrar(d.datos);});' +
    'enviar("listo",{estado:cfg.estado});</script></body></html>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
