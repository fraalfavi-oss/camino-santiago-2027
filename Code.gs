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
function doGet(){try{const c=config_(),t=HtmlService.createTemplateFromFile('Formulario');t.aviso=c.aviso;return t.evaluate().setTitle('Camino de Santiago 2027').addMetaTag('viewport','width=device-width, initial-scale=1');}catch(e){return HtmlService.createHtmlOutput('<h1>Inscripciones próximamente</h1>').addMetaTag('viewport','width=device-width, initial-scale=1');}}
function texto_(v,n){if(typeof v!=='string')return '';const t=v.trim();return t.length<=n?t:'';}
function celda_(v){return /^[\s]*[=+@\-]/.test(v)?"'"+v:v;}
function dniValido_(v){if(!/^(\d{8}|[XYZ]\d{7})[A-Z]$/.test(v))return false;const n=v.slice(0,-1).replace(/^X/,'0').replace(/^Y/,'1').replace(/^Z/,'2');return 'TRWAGMYFPDXBNJZSQVHLCKE'[Number(n)%23]===v.slice(-1);}
function telValido_(v){const n=v.replace(/\D/g,'');return /^\+?[0-9 ()-]{7,30}$/.test(v)&&n.length>=7&&n.length<=15;}
function registrar(datos){
 const c=config_();if(!datos||typeof datos!=='object'||datos.web)throw new Error('Solicitud no valida.');
 const nombre=texto_(datos.nombre,100),apellidos=texto_(datos.apellidos,140),direccion=texto_(datos.direccion,250),parroquia=texto_(datos.parroquia,140),edad=Number(datos.edad),dni=texto_(datos.dni,30).toUpperCase().replace(/[\s-]/g,''),tel=texto_(datos.telefono,30),contacto=texto_(datos.contacto,150),telEmergencia=texto_(datos.telEmergencia,30),ref=texto_(datos.ref,60);
 if(!nombre||!apellidos||direccion.length<3||!/^\d{1,3}$/.test(String(datos.edad))||!Number.isInteger(edad)||edad<0||edad>120||!dniValido_(dni)||!telValido_(tel)||!contacto||!telValido_(telEmergencia)||datos.privacidad!==true||(parroquia&&datos.consentimientoParroquia!==true)||!/^[a-zA-Z0-9-]{15,60}$/.test(ref))return {ok:false,mensaje:'Revisa los datos obligatorios, DNI/NIE y teléfonos.'};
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
