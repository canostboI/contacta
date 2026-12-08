/* =====================================================================
   Contacta — idioma (castellano / catalán)  · v1.21.0
   La app está escrita en castellano. Si el idioma elegido es el catalán,
   este archivo traduce lo que se ve en pantalla (textos, botones, avisos,
   placeholders y títulos) en el momento en que aparece.
   - Para cambiar o añadir una traducción: editar la lista CA (texto exacto)
     o, si el texto lleva números o nombres dentro, la lista PATRONES.
   - Los nombres de oficios y familias vienen de la base (columna nombre_ca).
   - Los datos de los proveedores no se traducen nunca.
   ===================================================================== */
(function () {
  'use strict';
  const CLAVE = 'contacta-idioma';
  let lang = '';
  try { lang = localStorage.getItem(CLAVE) || ''; } catch (_) {}
  if (lang !== 'es' && lang !== 'ca') lang = /^ca\b/i.test(navigator.language || '') ? 'ca' : 'es';
  document.documentElement.lang = lang;

  /* ---------- Textos exactos (castellano → catalán) ---------- */
  const CA = {
    // Generales
    'ahora': 'ara', 'Cancelar': 'Cancel·lar', 'Copiado': 'Copiat', 'Copiados': 'Copiats', 'Copiar': 'Copiar', 'Guardar': 'Desar',
    'Cerrar': 'Tancar', 'Aplicar': 'Aplicar', 'Volver': 'Tornar', 'Siguiente': 'Següent', 'Hecho': 'Fet', 'Crear': 'Crear',
    'Añadir': 'Afegir', 'Quitar': 'Treure', 'Borrar': 'Esborrar', 'Eliminar': 'Eliminar', 'Restaurar': 'Restaurar', 'Deshacer': 'Desfer',
    'Aceptar': 'Acceptar', 'Revisar': 'Revisar', 'Revisado': 'Revisat', 'Opcional': 'Opcional', 'Cargando…': 'Carregant…',
    'Todos': 'Tots', 'Menú': 'Menú', 'Sistema': 'Sistema', 'Buscar': 'Buscar',
    // Carga
    'Cargando proveedores…': 'Carregant proveïdors…', 'Sin conexión': 'Sense connexió',
    'La primera vez hace falta conexión para descargar los proveedores.': 'La primera vegada cal connexió per descarregar els proveïdors.',
    'No se han podido cargar los datos': "No s'han pogut carregar les dades", 'Reintentar': 'Tornar-ho a provar',
    'Tu cuenta está bloqueada. Habla con el administrador.': "El teu compte està bloquejat. Parla amb l'administrador.",
    'Contacta necesita JavaScript activado.': 'Contacta necessita JavaScript activat.',
    // Acceso
    'Entrar': 'Entrar', 'Crear cuenta': 'Crear compte', 'Recuperar contraseña': 'Recuperar la contrasenya',
    'Proveedores de Bosch Pascual, RECOP y Munné': 'Proveïdors de Bosch Pascual, RECOP i Munné',
    'Proveedores de Bosch Pascual, RECOP, Munné y Conscat': 'Proveïdors de Bosch Pascual, RECOP, Munné i Conscat',
    'Correo de empresa': "Correu d'empresa",
    'Solo con correo @boschpascual.com, @recop.net o @cmunne.com.': 'Només amb correu @boschpascual.com, @recop.net o @cmunne.com.',
    'Solo con correo @boschpascual.com, @recop.net, @cmunne.com o @conscat.cat.': 'Només amb correu @boschpascual.com, @recop.net, @cmunne.com o @conscat.cat.',
    '(mínimo 8 caracteres)': '(mínim 8 caràcters)', 'Contraseña': 'Contrasenya',
    '¿Es tu primera vez? Crear cuenta': 'És la primera vegada? Crear compte', 'He olvidado la contraseña': 'He oblidat la contrasenya',
    'Ya tengo cuenta: entrar': 'Ja tinc compte: entrar',
    'Usa tu correo de empresa: @boschpascual.com, @recop.net o @cmunne.com.': "Fes servir el correu d'empresa: @boschpascual.com, @recop.net o @cmunne.com.",
    'Usa tu correo de empresa: @boschpascual.com, @recop.net, @cmunne.com o @conscat.cat.': "Fes servir el correu d'empresa: @boschpascual.com, @recop.net, @cmunne.com o @conscat.cat.",
    'Aún no has confirmado tu correo. Busca el mensaje de confirmación en tu bandeja de entrada.': "Encara no has confirmat el correu. Busca el missatge de confirmació a la safata d'entrada.",
    'Correo o contraseña incorrectos.': 'Correu o contrasenya incorrectes.',
    'La contraseña debe tener al menos 8 caracteres.': 'La contrasenya ha de tenir almenys 8 caràcters.',
    'Ese correo ya tiene cuenta. Entra o recupera la contraseña.': 'Aquest correu ja té compte. Entra o recupera la contrasenya.',
    'Se han enviado demasiados correos. Prueba dentro de un rato.': "S'han enviat massa correus. Torna-ho a provar d'aquí a una estona.",
    'Te hemos enviado un correo para confirmar la cuenta': "T'hem enviat un correu per confirmar el compte",
    'Te hemos enviado un correo para cambiar la contraseña': "T'hem enviat un correu per canviar la contrasenya",
    'Mínimo 8': 'Mínim 8', 'Nueva contraseña': 'Contrasenya nova', 'Mínimo 8 caracteres': 'Mínim 8 caràcters', 'Contraseña cambiada': 'Contrasenya canviada',
    // Menú y barra
    'Ir al inicio': "Anar a l'inici", 'Mapa': 'Mapa', 'Inicio': 'Inici', 'Añadir proveedor': 'Afegir proveïdor', 'Papelera': 'Paperera',
    'Administración': 'Administració', 'Solo administradores': 'Només administradors', 'Mi cuenta / Salir': 'El meu compte / Sortir',
    'Abrir menú': 'Obrir el menú', 'Mi cuenta': 'El meu compte', 'Idioma': 'Idioma',
    // Inicio y filtros
    'Buscar oficio, empresa, persona, obra…': 'Busca ofici, empresa, persona, obra…', 'Borrar búsqueda': 'Esborrar la cerca',
    'Busca tu proveedor': 'Busca el teu proveïdor',
    'Busca, llama y comparte contactos y opiniones en un toque': 'Busca, truca i comparteix contactes i opinions en un toc',
    'Sin conexión: estás viendo los datos guardados. Para añadir o editar hace falta conexión.': 'Sense connexió: estàs veient les dades desades. Per afegir o editar cal connexió.',
    'Filtrar por provincia': 'Filtrar per província', 'Ver en el mapa y marcar una zona': 'Veure al mapa i marcar una zona',
    'Ordenar la lista': 'Ordenar la llista', 'Trabajado con nosotros': 'Hi hem treballat', 'Ver cerrados': 'Veure tancats',
    'Provincia': 'Província', 'Todas las provincias': 'Totes les províncies', 'Ordenar': 'Ordenar',
    'Orden: recomendados': 'Ordre: recomanats', 'Orden: más estrellas': 'Ordre: més estrelles', 'Orden: nombre A-Z': 'Ordre: nom A-Z',
    'Orden: más cercanos': 'Ordre: més propers', 'el punto elegido': 'el punt triat',
    'Todas las familias': 'Totes les famílies', 'Gira la rueda para filtrar los oficios': 'Gira la roda per filtrar els oficis',
    'Oficios': 'Oficis', 'Familia': 'Família', 'Familias': 'Famílies', 'Categorías': 'Categories', 'Otras coincidencias': 'Altres coincidències',
    'Proveedores': 'Proveïdors', 'Sin resultados': 'Sense resultats', 'Copiar todos': 'Copiar-los tots',
    'con los que hayamos trabajado': 'amb què hàgim treballat',
    // Zona y mapa
    'Aquí no hay ni un alma. Solo pasa una bola de paja.': 'Aquí no hi ha ni una ànima. Només hi passa una bola de palla.',
    'Silencio absoluto. Ni un paleta a la vista.': 'Silenci absolut. Ni un paleta a la vista.',
    'Zona virgen: ningún proveedor… de momento.': 'Zona verge: cap proveïdor… de moment.',
    'Por aquí solo hay grillos. Y no hacen reformas.': 'Per aquí només hi ha grills. I no fan reformes.',
    'Ni grúas, ni furgonetas, ni nadie. Tranquilidad total.': 'Ni grues, ni furgonetes, ni ningú. Tranquil·litat total.',
    'Radio': 'Radi', 'Zona': 'Zona', 'Toca el mapa donde está la obra.': "Toca el mapa on és l'obra.", 'Cargando mapa…': 'Carregant el mapa…',
    'Mi ubicación': 'La meva ubicació', 'Quitar zona': 'Treure la zona', 'Aún no has elegido un punto.': 'Encara no has triat cap punt.',
    'Este dispositivo no da la ubicación': 'Aquest dispositiu no dona la ubicació', 'Buscando tu ubicación…': 'Buscant la teva ubicació…',
    'No se ha podido obtener la ubicación': "No s'ha pogut obtenir la ubicació",
    'No se ha podido cargar el mapa. Hace falta conexión.': "No s'ha pogut carregar el mapa. Cal connexió.",
    'Todos los proveedores': 'Tots els proveïdors', 'Aplicar zona': 'Aplicar la zona',
    'Toca un número para ver quién hay, o toca el mapa para marcar una zona.': 'Toca un número per veure qui hi ha, o toca el mapa per marcar una zona.',
    // Listado
    'Ver ficha': 'Veure la fitxa', 'Arrastra al Excel (columna EMPRESA)': "Arrossega a l'Excel (columna EMPRESA)", 'Llamar': 'Trucar',
    'el nombre': 'el nom', 'la persona de contacto': 'la persona de contacte', 'el teléfono': 'el telèfon', 'el correo': 'el correu',
    'Cerrado': 'Tancat', 'Sin verificar': 'Sense verificar', 'Sin valoraciones': 'Sense valoracions',
    'Cambiar mi valoración': 'Canviar la meva valoració', 'Valorar este proveedor': 'Valorar aquest proveïdor',
    'Mi comentario': 'El meu comentari', 'Valorar': 'Valorar',
    'Sin conexión: para valorar hace falta conexión': 'Sense connexió: per valorar cal connexió', 'No se ha podido copiar': "No s'ha pogut copiar",
    'Copiado. Pégalo en la columna EMPRESA de la hoja del gremio.': "Copiat. Enganxa'l a la columna EMPRESA del full del gremi.",
    // Ficha
    'Este proveedor no existe': 'Aquest proveïdor no existeix', 'Puede que lo hayan eliminado.': "Potser l'han eliminat.",
    'Guardar en contactos': 'Desar als contactes', 'Compartir': 'Compartir', 'Valoraciones': 'Valoracions',
    'Nombre, oficios y empresa cerrada': 'Nom, oficis i empresa tancada', 'Más cambios': 'Més canvis',
    'Está en la papelera.': 'És a la paperera.', 'Ver papelera': 'Veure la paperera', 'Sin oficio': 'Sense ofici',
    'Empresa cerrada': 'Empresa tancada', 'Referencia': 'Referència', 'No se pudo confirmar que siga activa': "No s'ha pogut confirmar que continuï activa",
    'Valoración media': 'Valoració mitjana',
    'No pudimos confirmar que siga activa. Si hablas con ellos, edita o valora la ficha y la marca desaparece.': 'No vam poder confirmar que continuï activa. Si hi parles, edita o valora la fitxa i la marca desapareix.',
    'Nadie la ha valorado todavía.': "Encara no l'ha valorat ningú.", 'Añadir valoración': 'Afegir valoració', 'Eliminar proveedor': 'Eliminar proveïdor',
    '¿Borrar esta valoración?': 'Vols esborrar aquesta valoració?', 'Se quitará de la ficha.': 'Es traurà de la fitxa.', 'Valoración borrada': 'Valoració esborrada',
    'Persona de contacto': 'Persona de contacte', 'Móvil': 'Mòbil', 'Añadir otro móvil': 'Afegir un altre mòbil', 'Teléfono fijo': 'Telèfon fix',
    'Añadir otro fijo': 'Afegir un altre fix', 'Correo': 'Correu', 'Añadir otro correo': 'Afegir un altre correu', 'Web': 'Web', 'Población': 'Població',
    'Recomendado por': 'Recomanat per', 'Observaciones': 'Observacions', 'Llamar al': 'Trucar al', 'Escribir a': 'Escriure a', 'Abrir la web': 'Obrir la web',
    'Sin conexión: no se puede cambiar': 'Sense connexió: no es pot canviar', 'Toca para cambiar · se guarda solo': 'Toca per canviar · es desa sol',
    'Contacto': 'Contacte', 'Añadir observaciones': 'Afegir observacions', 'Sin conexión: no se ha guardado': "Sense connexió: no s'ha desat",
    'Cambio guardado': 'Canvi desat', 'Sin conexión: no se puede deshacer': 'Sense connexió: no es pot desfer', 'Cambio deshecho': 'Canvi desfet',
    'Comentario': 'Comentari', 'Comentario sin valorar: no cuenta para la nota.': 'Comentari sense valorar: no compta per a la nota.',
    'Sin comentario.': 'Sense comentari.', 'valoración': 'valoració', 'comentario': 'comentari',
    'Abre el archivo para guardarlo en tus contactos': "Obre l'arxiu per desar-lo als contactes", 'Enviar por correo': 'Enviar per correu',
    'móvil': 'mòbil', 'teléfono fijo': 'telèfon fix', 'correo': 'correu', 'web': 'web', 'persona de contacto': 'persona de contacte',
    'población': 'població', 'provincia': 'província', 'cif': 'cif', 'recomendado por': 'recomanat per', 'observaciones': 'observacions',
    'Empresa': 'Empresa', 'CIF': 'CIF', 'Estado': 'Estat', 'Activa': 'Activa', 'Cerrada': 'Tancada', 'Editar': 'Editar',
    // Valorar
    'Estrellas': 'Estrelles', '¿Qué tal fue? Calidad, plazos, precio…': 'Com va anar? Qualitat, terminis, preu…', 'Publicar': 'Publicar', 'Obra': 'Obra',
    '¿No has trabajado con ellos? Deja las estrellas en blanco y escribe solo el comentario: se verá en la ficha pero no contará para la nota.': 'No hi has treballat? Deixa les estrelles en blanc i escriu només el comentari: es veurà a la fitxa però no comptarà per a la nota.',
    'Valoración publicada': 'Valoració publicada', 'Comentario publicado': 'Comentari publicat',
    // Eliminar
    'Motivo': 'Motiu', 'Ha cerrado': 'Ha tancat', 'Se ha jubilado': "S'ha jubilat", 'El teléfono no existe': 'El telèfon no existeix',
    'Duplicado': 'Duplicat', 'No es un proveedor': 'No és un proveïdor', 'Otro': 'Altres',
    'Quedará 30 días en la papelera y cualquiera podrá recuperarlo.': 'Quedarà 30 dies a la paperera i qualsevol el podrà recuperar.',
    'Aparece en': 'Apareix a', 'Movido a la papelera': 'Mogut a la paperera', 'No existe': 'No existeix',
    // Alta y edición
    'correo@empresa.com': 'correu@empresa.com', '¿Quién lo recomienda?': 'Qui el recomana?', 'Observaciones para el equipo': "Observacions per a l'equip",
    'Datos': 'Dades', 'Nombre': 'Nom', 'Fijo': 'Fix', 'Puedes poner varios teléfonos o correos separados por «;».': 'Pots posar diversos telèfons o correus separats per «;».',
    'Más datos': 'Més dades', 'Recomendado': 'Recomanat', 'Notas': 'Notes', 'Editar proveedor': 'Editar proveïdor', 'Nuevo proveedor': 'Proveïdor nou',
    'Un PDF, un pantallazo, una foto o un texto copiado (WhatsApp, firma de correo, carta de presentación…). Puedes soltarlo aquí. Revisa los datos antes de guardar.': "Un PDF, una captura de pantalla, una foto o un text copiat (WhatsApp, signatura de correu, carta de presentació…). El pots deixar anar aquí. Revisa les dades abans de desar.",
    'Rellenar automáticamente': 'Emplenar automàticament', 'Importar datos': 'Importar dades', 'Rellenar con IA': 'Emplenar amb IA',
    '¿Has trabajado con él?': 'Hi has treballat?',
    'Contará como tu valoración. Valora el trabajo de la empresa, no a personas.': "Comptarà com la teva valoració. Valora la feina de l'empresa, no les persones.",
    'Lo verá todo el equipo de Bosch Pascual, RECOP y Munné.': "Ho veurà tot l'equip de Bosch Pascual, RECOP i Munné.",
    'Lo verá todo el equipo de Bosch Pascual, RECOP, Munné y Conscat.': "Ho veurà tot l'equip de Bosch Pascual, RECOP, Munné i Conscat.",
    'Oficio': 'Ofici', 'Elegir oficio': 'Triar ofici', 'Falta el nombre.': 'Falta el nom.', 'Elige al menos un oficio.': 'Tria almenys un ofici.',
    'Pon al menos un teléfono.': 'Posa almenys un telèfon.', 'Sin conexión: no se puede guardar ahora.': 'Sense connexió: ara no es pot desar.',
    'Cambios guardados': 'Canvis desats', 'Proveedor añadido': 'Proveïdor afegit', '¿Es alguno de estos?': "És algun d'aquests?",
    'Ya hay proveedores con el mismo teléfono, correo o un nombre parecido.': 'Ja hi ha proveïdors amb el mateix telèfon, correu o un nom semblant.',
    'No, crear nuevo': 'No, crear-ne un de nou', 'Si lo creas igualmente, el administrador lo revisará.': "Si el crees igualment, l'administrador el revisarà.",
    'En la papelera': 'A la paperera', 'Es este': 'És aquest', 'Ningún oficio coincide.': 'Cap ofici no coincideix.',
    '¿No está? Añadir oficio nuevo': 'No hi és? Afegir ofici nou', 'Escribe el nombre del oficio arriba': "Escriu el nom de l'ofici a dalt",
    'Oficio nuevo': 'Ofici nou', 'El administrador lo revisará. Antes, comprueba que no exista con otro nombre.': "L'administrador el revisarà. Abans, comprova que no existeixi amb un altre nom.",
    'Ese oficio ya existe': 'Aquest ofici ja existeix', 'Oficio creado': 'Ofici creat',
    'Buscar oficio (manyà, lampista…)': 'Busca ofici (paleta, rachola, lampista…)', 'Buscar oficio': 'Buscar ofici',
    // Importar datos
    'Ese archivo no se puede leer. Usa un PDF o una imagen.': 'Aquest arxiu no es pot llegir. Fes servir un PDF o una imatge.',
    'Sin conexión: leer archivos necesita internet.': 'Sense connexió: per llegir arxius cal internet.',
    'El archivo es demasiado grande (máx. 5 MB).': "L'arxiu és massa gran (màx. 5 MB).",
    'No ha llegado ningún archivo. Si viene de Outlook, guárdalo antes en el escritorio («Guardar como») y arrástralo desde allí.': "No ha arribat cap arxiu. Si ve d'Outlook, desa'l abans a l'escriptori («Desa com a») i arrossega'l des d'allà.",
    'Pega aquí un mensaje, una firma de correo o el texto de un email…': "Enganxa aquí un missatge, una signatura de correu o el text d'un correu…",
    'Rellenar': 'Emplenar', 'Suelta aquí un PDF o una imagen': 'Deixa anar aquí un PDF o una imatge', 'elige un archivo': 'tria un arxiu',
    '· también puedes pegar (Ctrl+V)': '· també pots enganxar (Ctrl+V)', 'Texto (opcional)': 'Text (opcional)',
    'Lo lee la IA. Si añades texto y archivo, los combina (por ejemplo, el cuerpo de un correo y su PDF). Solo se envía lo que pongas aquí.': "Ho llegeix la IA. Si hi afegeixes text i arxiu, els combina (per exemple, el cos d'un correu i el seu PDF). Només s'envia el que hi posis.",
    'Imagen pegada': 'Imatge enganxada', 'Añade un archivo o pega un texto.': 'Afegeix un arxiu o enganxa un text.',
    'No se puede abrir la imagen': 'No es pot obrir la imatge', 'No se puede abrir el archivo': "No es pot obrir l'arxiu", 'Unos segundos.': 'Uns segons.',
    'La IA no ha podido leerlo ahora.': "La IA no ho ha pogut llegir ara.", 'La IA no responde.': 'La IA no respon.',
    'Se ha rellenado sin IA.': "S'ha emplenat sense IA.", 'No se ha podido leer el archivo.': "No s'ha pogut llegir l'arxiu.",
    // Papelera
    'Restaurado': 'Restaurat',
    'Proveedores eliminados en los últimos 30 días. Cualquiera puede restaurarlos; después, solo el administrador.': "Proveïdors eliminats els darrers 30 dies. Qualsevol els pot restaurar; després, només l'administrador.",
    'Al restaurar, la ficha vuelve con sus oficios y valoraciones.': 'En restaurar-la, la fitxa torna amb els seus oficis i valoracions.',
    'Solo administrador': 'Només administrador', 'La papelera está vacía.': 'La paperera és buida.',
    'Se borra para siempre, con sus valoraciones. Queda una copia en el historial.': "S'esborra per sempre, amb les seves valoracions. En queda una còpia a l'historial.",
    'Borrar para siempre': 'Esborrar per sempre', 'Borrado definitivamente': 'Esborrat definitivament',
    // Cuenta
    'Datos descargados': 'Dades descarregades', 'Actualizar datos': 'Actualitzar les dades', 'Cambiar contraseña': 'Canviar la contrasenya',
    'Cerrar sesión': 'Tancar la sessió', 'Datos actualizados': 'Dades actualitzades',
    // Administración
    'Usuarios': 'Usuaris', 'Historial': 'Historial', 'Fusionar…': 'Fusionar…', 'No hay oficios nuevos.': 'No hi ha oficis nous.',
    'Ninguno pendiente.': 'Cap pendent.', 'Nada eliminado en los últimos 7 días.': "No s'ha eliminat res els darrers 7 dies.", 'Oficio aceptado': 'Ofici acceptat',
    'Un usuario bloqueado no puede entrar ni ver nada. Sus valoraciones se conservan.': 'Un usuari bloquejat no pot entrar ni veure res. Les seves valoracions es conserven.',
    'Bloqueado': 'Bloquejat', 'Bloquear': 'Bloquejar', '¿Bloquear a este usuario?': 'Vols bloquejar aquest usuari?', 'No podrá entrar en Contacta.': 'No podrà entrar a Contacta.',
    'Sin cambios todavía.': 'Encara no hi ha canvis.', 'Últimos cambios': 'Darrers canvis', '¿Deshacer este cambio?': 'Vols desfer aquest canvi?',
    'Resumen': 'Resum', 'Copiar todos los proveedores (para Excel)': 'Copiar tots els proveïdors (per a Excel)',
    'Copia la base entera con todas las columnas para pegarla en un Excel de copia de seguridad.': "Copia la base sencera amb totes les columnes per enganxar-la en un Excel de còpia de seguretat.",
    'Cerrados': 'Tancats', 'Fusionar oficio': 'Fusionar ofici', 'Fusionar': 'Fusionar', 'Oficio fusionado': 'Ofici fusionat',
    // Textos que se copian o se comparten
    'Proveedor de Contacta': 'Proveïdor de Contacta', 'Contacto: ': 'Contacte: ', 'Tel: ': 'Tel.: ', 'Email: ': 'Correu: ', 'Web: ': 'Web: ',
    'Proveedor: ': 'Proveïdor: '
  };

  /* ---------- Textos con números o nombres dentro ---------- */
  const pl = (n, uno, varios) => (Number(n) === 1 ? uno : varios);
  const VERBOS = { 'añadió': 'va afegir', 'editó': 'va editar', 'borró': 'va esborrar', 'eliminó': 'va eliminar', 'restauró': 'va restaurar', 'quitó': 'va treure' };
  const PATRONES = [
    [/^(\d+) de 5 estrellas$/, '$1 de 5 estrelles'],
    [/^(\d+) estrellas?$/, (_, n) => `${n} ${pl(n, 'estrella', 'estrelles')}`],
    [/^(\d+) proveedor(?:es)?$/, (_, n) => `${n} ${pl(n, 'proveïdor', 'proveïdors')}`],
    [/^(\d+) proveedor(?:es)? · Familia$/, (_, n) => `${n} ${pl(n, 'proveïdor', 'proveïdors')} · Família`],
    [/^proveedor(?:es)? a menos de (\d+) km de (.*)$/, (m, r, lloc) => `${m.startsWith('proveedores') ? 'proveïdors' : 'proveïdor'} a menys de ${r} km de ${T(lloc)}`],
    [/^A (\d+) km de el punto elegido$/, 'A $1 km del punt triat'],
    [/^(\d+) en el mapa(?: · (\d+) sin población)?\.$/, (_, n, s) => `${n} al mapa${s ? ` · ${s} sense població` : ''}.`],
    [/^Familias · (.*)$/, 'Famílies · $1'],
    [/^Ver (\d+) más$/, "Veure'n $1 més"],
    [/^(\d+) proveedores copiados\. Pégalos en la columna EMPRESA de la hoja del gremio\.$/, "$1 proveïdors copiats. Enganxa'ls a la columna EMPRESA del full del gremi."],
    [/^(\d+) proveedores copiados$/, '$1 proveïdors copiats'],
    [/^No hay proveedores aquí( con los que hayamos trabajado)?\.$/, (_, t) => `No hi ha proveïdors aquí${t ? ' amb què hàgim treballat' : ''}.`],
    [/^Nada coincide con «(.*)»\. ¿Lo conoces\? Añádelo para el resto del equipo\.$/, "Res no coincideix amb «$1». El coneixes? Afegeix-lo per a la resta de l'equip."],
    [/^Copiar (.+?): (.*)$/, (_, a, b) => `Copiar ${T(a)}: ${b}`],
    [/^Copiar (.+)$/, (_, a) => `Copiar ${T(a)}`],
    [/^Copiado: (.*)$/, 'Copiat: $1'],
    [/^Llamar a(l?) (.+)$/, (_, l, x) => `Trucar a${l} ${x}`],
    [/^Escribir a (.+)$/, 'Escriure a $1'],
    [/^\((\d+) valoraci(?:ón|ones)\)$/, (_, n) => `(${n} ${pl(n, 'valoració', 'valoracions')})`],
    [/^Sin valoraciones · (\d+) comentarios?$/, (_, n) => `Sense valoracions · ${n} ${pl(n, 'comentari', 'comentaris')}`],
    [/^Mi nota: (\d+)$/, 'La meva nota: $1'],
    [/^Añadido por (.*)$/, (_, r) => `Afegit per ${r.replace(' · Última edición ', ' · Darrera edició ')}`],
    [/^· Última edición (.*)$/, '· Darrera edició $1'],
    [/^Borrar (.+)$/, (_, a) => `Esborrar ${T(a)}`],
    [/^Valora el trabajo de la empresa, no a personas\. Se publica con tu nombre \((.*)\) y la fecha de hoy\.$/, "Valora la feina de l'empresa, no les persones. Es publica amb el teu nom ($1) i la data d'avui."],
    [/^¿Eliminar (.*)\?$/, 'Vols eliminar $1?'],
    [/^Aparece en (.*)\. Si solo quieres quitarle un oficio, usa «Editar»\.$/, (_, x) => `Apareix a ${x === 'ningún oficio' ? 'cap ofici' : x}. Si només li vols treure un ofici, fes servir «Editar».`],
    [/^(\d+) oficios$/, '$1 oficis'],
    [/^: (.*)\. Se eliminará de todos\. Si solo quieres quitarle un oficio, usa «Editar»\.$/, ": $1. S'eliminarà de tots. Si només li vols treure un ofici, fes servir «Editar»."],
    [/^Quitar (.+)$/, 'Treure $1'],
    [/^Datos rellenados\.(?: Oficio sugerido: (.*)\.| Elige el oficio\.) Revísalos antes de guardar\.$/, (_, o) => `Dades emplenades.${o ? ` Ofici suggerit: ${o}.` : " Tria l'ofici."} Revisa-les abans de desar.`],
    [/^Añadir oficio nuevo: «(.*)»$/, 'Afegir ofici nou: «$1»'],
    [/^Añadir oficio nuevo: «$/, 'Afegir ofici nou: «'],
    [/^Leyendo (el PDF|la imagen|el texto)…$/, (_, x) => `Llegint ${{ 'el PDF': 'el PDF', 'la imagen': 'la imatge', 'el texto': 'el text' }[x]}…`],
    [/^Te quedan (\d+) lecturas con IA hoy\.$/, (_, n) => `Et ${pl(n, 'queda', 'queden')} ${n} ${pl(n, 'lectura', 'lectures')} amb IA avui.`],
    [/^Quedan (\d+) días$/, (_, n) => `${pl(n, 'Queda', 'Queden')} ${n} ${pl(n, 'dia', 'dies')}`],
    [/^¿Borrar definitivamente (.*)\?$/, 'Vols esborrar definitivament $1?'],
    [/^(.*) · (\d+) proveedores$/, '$1 · $2 proveïdors'],
    [/^Oficios nuevos · (\d+)$/, 'Oficis nous · $1'],
    [/^Posibles duplicados · (\d+)$/, 'Possibles duplicats · $1'],
    [/^Eliminados esta semana · (\d+)$/, 'Eliminats aquesta setmana · $1'],
    [/^Creado por (.*)$/, 'Creat per $1'],
    [/^(\d+) usuarios$/, '$1 usuaris'],
    [/^La ficha «(.*)» volverá a como estaba antes\.$/, 'La fitxa «$1» tornarà a com estava abans.'],
    [/^«(.*)» pasará a ser un sinónimo del oficio que elijas, y sus proveedores se moverán allí\.$/, "«$1» passarà a ser un sinònim de l'ofici que triïs, i els seus proveïdors s'hi mouran."],
    [/^(añadió|editó|borró|eliminó|restauró|quitó) (.*)$/, (_, v, r) => `${VERBOS[v]} ${r.replace(/^una valoración \(/, 'una valoració (').replace(/^un comentario de /, 'un comentari de ').replace(/^el oficio /, "l'ofici ").replace(/ de «/, ' de «')}`],
    [/^No se ha podido (crear la cuenta|enviar el correo|guardar|borrar|eliminar|crear|restaurar): ?(.*)$/, (_, q, e) => `No s'ha pogut ${{ 'crear la cuenta': 'crear el compte', 'enviar el correo': 'enviar el correu', guardar: 'desar', borrar: 'esborrar', eliminar: 'eliminar', crear: 'crear', restaurar: 'restaurar' }[q]}: ${e}`]
  ];

  /* ---------- Traducir un texto ---------- */
  function T(s) {
    if (lang !== 'ca' || s == null) return s;
    const str = String(s);
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(str);
    const nucleo = m[2].replace(/\s+/g, ' ');
    if (!nucleo || !/[a-záéíóúñ]/i.test(nucleo)) return str;
    let r = Object.prototype.hasOwnProperty.call(CA, nucleo) ? CA[nucleo] : null;
    if (r == null && Object.prototype.hasOwnProperty.call(CA, str)) r = CA[str];
    if (r == null) for (const [re, rep] of PATRONES) { if (re.test(nucleo)) { r = nucleo.replace(re, rep); break; } }
    return r == null ? str : m[1] + r + m[3];
  }

  /* ---------- Traducir la pantalla mientras se pinta ---------- */
  const ATR = ['placeholder', 'title', 'aria-label', 'alt'];
  const NO = 'script,style,textarea,[data-no-tr]';
  const NO_ATR = 'script,style,[data-no-tr]';
  const saltar = (el) => !el || (el.closest && el.closest(NO));
  const saltarAtr = (el) => !el || (el.closest && el.closest(NO_ATR));
  function texto(n) { const v = n.nodeValue; const t = T(v); if (t !== v) n.nodeValue = t; }
  function atributos(el) {
    for (const a of ATR) { const v = el.getAttribute(a); if (v) { const t = T(v); if (t !== v) el.setAttribute(a, t); } }
  }
  function recorrer(raiz) {
    if (raiz.nodeType === 3) { if (!saltar(raiz.parentElement)) texto(raiz); return; }
    if (raiz.nodeType !== 1 || saltarAtr(raiz)) return;
    atributos(raiz);
    if (saltar(raiz)) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeType === 1 && n.matches(NO_ATR) ? NodeFilter.FILTER_REJECT : n.nodeType === 1 && n.matches('textarea') ? (atributos(n), NodeFilter.FILTER_REJECT) : NodeFilter.FILTER_ACCEPT)
    });
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) texto(n); else atributos(n); }
  }
  if (lang === 'ca') {
    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'childList') m.addedNodes.forEach(recorrer);
        else if (m.type === 'characterData') { if (!saltar(m.target.parentElement)) texto(m.target); }
        else if (m.type === 'attributes' && !saltarAtr(m.target)) {
          const v = m.target.getAttribute(m.attributeName); const t = T(v); if (v && t !== v) m.target.setAttribute(m.attributeName, t);
        }
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
    document.addEventListener('DOMContentLoaded', () => recorrer(document.body));
  }

  function cambiar(nuevo) {
    if (nuevo !== 'es' && nuevo !== 'ca') return;
    try { localStorage.setItem(CLAVE, nuevo); } catch (_) {}
    location.reload();
  }
  // Botón ES | CA (el mismo en la barra, el menú y la pantalla de acceso)
  const boton = (clase = '') => `<span class="idioma ${clase}" role="group" aria-label="Idioma" data-no-tr>` +
    ['es', 'ca'].map((l) => `<button type="button" data-idioma="${l}" class="${l === lang ? 'on' : ''}" aria-pressed="${l === lang}" title="${l === 'es' ? 'Castellano' : 'Català'}">${l.toUpperCase()}</button>`).join('') + '</span>';
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-idioma]');
    if (b && b.dataset.idioma !== lang) { e.preventDefault(); cambiar(b.dataset.idioma); }
  });

  window.I18N = { lang, T, cambiar, boton, locale: lang === 'ca' ? 'ca-ES' : 'es-ES' };
})();
