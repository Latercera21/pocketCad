// ===== Idioma: español (por defecto) / inglés. Se detecta del navegador; el botón 🌐 del menú Archivo lo cambia. =====
(function(){
  const EN = {
  // --- títulos (tooltips) ---
  'Acercar':'Zoom in','Agregar punto de control':'Add control point','Agregar vértice (tocá una arista)':'Add vertex (tap an edge)','Alejar':'Zoom out',
  'Apertura de la pinza (cm). La figura crece este valor':'Dart opening (cm). The shape grows by this value','Aplicar cierre':'Apply closing','Aplicar corte':'Apply cut',
  'Aplicar medida':'Apply measure','Aplicar pinza':'Apply dart','Aplicar transformación':'Apply transformation','Archivo (exportar/importar)':'File (export/import)',
  'Arrastra para rotar':'Drag to rotate','Asignar el valor de cm actual a un lado/segmento':'Assign the current cm value to a side/segment','Asignar hilo a figura':'Assign grain to a piece',
  'Base: toca un lado y pásalo a horizontal (X) o vertical (Y)':'Base: tap a side and make it horizontal (X) or vertical (Y)','Bloquear el fondo (no se mueve al arrastrar)':'Lock the background (it does not move when dragging)',
  'Bloquear/desbloquear':'Lock/unlock','Borra el caché de archivos viejos y recarga (no borra tus dibujos)':'Clears old cached files and reloads (your drawings are kept)',
  'Calibrar: toca 2 puntos de una medida conocida y escribe los cm reales':'Calibrate: tap 2 points of a known measure and type the real cm','Cambiar cuál trozo se desplaza (por defecto el más pequeño)':'Change which part moves (the smallest by default)',
  'Cambiar longitud':'Change length','Cargar foto (JPG/PNG) o PDF como fondo':'Load a photo (JPG/PNG) or PDF as background',
  'Compás: 1) punto centro, 2) punto que gira (misma figura), 3) punto guía; la figura gira sin deformarse hasta que el punto 2 queda en la línea centro→guía. Arrastrar dentro de una pieza la mueve':'Compass: 1) center point, 2) rotating point (same shape), 3) guide point; the shape rotates rigidly until point 2 lies on the center→guide line. Dragging inside a piece moves it',
  'Confirmar':'Confirm','Confirmar el eje (si el lado ya era eje, se quita)':'Confirm the axis (if the side was already an axis, it is removed)','Convertir un vértice (duro o no) en punto de curva: toca el vértice; los dos lados que lo tocan pasan a curva suave':'Turn a vertex (hard or not) into a curve point: tap the vertex; the two sides touching it become a smooth curve',
  'Cortar figura con línea(s)':'Cut a shape with line(s)','Costura (margen de costura, modifica la arista)':'Seam allowance (modifies the edge)',
  'Costura para el 3D: toca el lado A de una pieza y luego el lado B que se cose con él; ✓ crea la costura (un solo lado ya cosido + ✓ la quita)':'3D seam: tap side A of a piece, then side B sewn to it; ✓ creates the seam (one already-sewn side + ✓ removes it)',
  'Crear costura entre los dos lados / quitar la del lado elegido':'Create a seam between the two sides / remove the chosen side\'s seam','Crear círculo':'Create circle','Crear línea':'Draw line',
  'Crear líneas de costura en los lados que toques (sin margen)':'Create stitch lines on the sides you tap (no margin)','Crear polígono':'Create polygon','Curva multipunto: varios puntos, todos sobre la curva':'Multi-point curve: several points, all on the curve',
  'Curvar arista':'Curve edge','Curvar las patas de la nueva pinza (cm de panza). 0 = rectas':'Curve the legs of the new dart (cm of belly). 0 = straight','Curvar las patas de la pinza (cm de panza). 0 = rectas; negativo = hacia adentro':'Curve the dart legs (cm of belly). 0 = straight; negative = inward',
  'Curva→Recta':'Curve→Straight','Cuántas tallas hacia abajo':'How many sizes down','Cuántas tallas hacia arriba':'How many sizes up','Cuánto acortar (-) o alargar (+) los lados que se unen en el punto tocado':'How much to shorten (-) or lengthen (+) the sides meeting at the tapped point',
  'Dejar el lado elegido horizontal':'Make the chosen side horizontal','Dejar el lado elegido vertical':'Make the chosen side vertical','Desdoblar':'Unfold','Desdoblar / Copiar / Reflejar':'Unfold / Copy / Mirror','Deshacer':'Undo',
  'Dibujar una curva nueva tocando puntos seguidos, con snap':'Draw a new curve by tapping consecutive points, with snap','Dirección del hilo: horizontal o vertical':'Grain direction: horizontal or vertical',
  'Dirección horizontal (el vértice se mueve en X)':'Horizontal direction (the vertex moves in X)','Dirección vertical (el vértice se mueve en Y)':'Vertical direction (the vertex moves in Y)',
  'Distancia de la línea punteada al lado: + hacia adentro de la pieza, − hacia afuera, 0 sobre el lado':'Distance from the dotted line to the side: + inside the piece, − outside, 0 on the side',
  'Dividir segmento por la mitad exacta (en vez de al lugar donde tocás)':'Split the segment at its exact middle (instead of where you tap)','Duplicar':'Duplicate','Editar vértice':'Edit vertex',
  'Eje de simetría para la tizada tubular: toca un lado recto de una pieza cerrada; ese lado irá pegado a un borde en el nesting':'Symmetry axis for tubular marker: tap a straight side of a closed piece; that side will sit against an edge in nesting',
  'Elegir dirección X/Y por vértice':'Choose X/Y direction per vertex','Eliminar figura':'Delete shape','Eliminar todo':'Delete all','Eliminar vértice (tocá un vértice)':'Delete vertex (tap a vertex)',
  'Escalar por arrastre: selecciona figuras (toca o arrastra un cuadro); esquinas = escalar proporcional, lados = estirar, interior = mover':'Scale by dragging: select shapes (tap or drag a box); corners = proportional scale, sides = stretch, inside = move',
  'Estirar manualmente el lado':'Stretch the side manually','Exportar DXF (para otros programas de patronaje/CAD)':'Export DXF (for other pattern/CAD programs)','Exportar JSON':'Export JSON',
  'Exportar PDF a escala real 1:1 (A4/A3 por hojas o una hoja a medida)':'Export PDF at real 1:1 scale (A4/A3 tiled or one custom sheet)','Exportar SVG':'Export SVG','Girar el fondo (grados)':'Rotate the background (degrees)',
  'Girar el otro lado del molde al cerrar':'Rotate the other side of the pattern when closing','Grados':'Degrees','Guía: copia paralela de uno o varios lados a una distancia':'Guide: parallel copy of one or more sides at a distance',
  'Imagen o PDF de fondo para calcar':'Background image or PDF for tracing','Importar (reconoce JSON o DXF automáticamente)':'Import (recognizes JSON or DXF automatically)','Ingresar coordenadas exactas':'Enter exact coordinates',
  'Invertir el sentido de la costura (cuál punto se une con cuál). Los números 1 y 2 lo muestran':'Flip the seam direction (which point joins which). Numbers 1 and 2 show it','Invertir hacia qué lado se crea la guía':'Flip which side the guide is created on',
  'Líneas de costura (punteadas): crear o quitar':'Stitch lines (dotted): create or remove','Marcar/desmarcar el vértice tocado como esquina dura (no se funde con curvas vecinas)':'Mark/unmark the tapped vertex as a hard corner (it does not blend with neighboring curves)',
  'Medida propia por vértice: toca un vértice de los lados elegidos y escribe cuánto se corre (dX/dY en cm) en CADA talla; entra en la vista previa y en las tallas':'Own measure per vertex: tap a vertex of the chosen sides and type how far it shifts (dX/dY in cm) in EACH size; it appears in the preview and sizes',
  'Modo oscuro/claro':'Dark/light mode','Mostrar/ocultar fondo':'Show/hide background','Mover arista/lado':'Move edge/side','Mover figura':'Move shape','Opacidad':'Opacity','Pegar el primer punto sobre el segundo':'Snap the first point onto the second',
  'Pinza o dart (crear / transformar)':'Dart (create / transform)','Poner nombre a una pieza: activa y toca una pieza cerrada':'Name a piece: activate and tap a closed piece',
  'Poner talla (S, M, L…) a una pieza: activa y toca una pieza cerrada. La talla es distinta del nombre':'Set size (S, M, L…) on a piece: activate and tap a closed piece. Size is different from name',
  'Profundidad de la pinza (cm), de la boca a la punta':'Dart depth (cm), from mouth to tip','Promediar con los lados vecinos, sin número propio':'Average with neighboring sides, no own number',
  'Quitar costura: toca uno de sus lados y presiona 🗑':'Remove seam: tap one of its sides and press 🗑','Quitar fondo':'Remove background','Quitar las líneas de costura que toques':'Remove the stitch lines you tap','Quitar punto de control':'Remove control point',
  'Qué porcentaje de la pinza original se traslada al destino':'What percentage of the original dart moves to the destination','Reflejar':'Mirror','Restablecer vista':'Reset view','Rotar':'Rotate',
  'Sentido del hilo: activa y toca una pieza cerrada (tocar de nuevo la quita)':'Grain direction: activate and tap a closed piece (tap again to remove)','Snap':'Snap','Snap a arista':'Snap to edge',
  'Tallas (gradación, conserva la base bloqueada)':'Sizes (grading, keeps the base locked)','Transformar pinza: trasladar la abertura a otro lado del contorno':'Transform dart: move the opening to another side of the outline',
  'Un toque mide el lado completo entre puntos duros (activo) o tramo por tramo (apagado)':'One tap measures the full side between hard points (on) or segment by segment (off)','Unir / Crear figura':'Join / Create shape',
  'Unir: toca el punto a mover y luego el punto al que se pega; ✓ aplica':'Join: tap the point to move, then the point it snaps to; ✓ applies','Ver piezas cerradas en 3D':'View closed pieces in 3D','Zoom +/-':'Zoom +/-',
  'Rotación horizontal: toca un lado y la pieza gira hasta dejarlo horizontal':'Horizontal rotation: tap a side and the piece turns until it is horizontal','Rotación vertical: toca un lado y la pieza gira hasta dejarlo vertical':'Vertical rotation: tap a side and the piece turns until it is vertical','Giro: toca el punto de giro; luego arrastra una pieza hacia donde quieras girarla (se aplica al soltar)':'Turn: tap the pivot; then drag a piece toward where you want it to turn (applies on release)','Giro por grados: toca el punto de giro y luego la pieza; ✓ aplica':'Turn by degrees: tap the pivot, then the piece; ✓ applies','Grados (+ horario, − antihorario)':'Degrees (+ clockwise, − counter-clockwise)','Aplicar los grados':'Apply degrees','Giro':'Turn','Rotar vertical: toca una pieza y queda vertical':'Rotate vertical: tap a piece and it becomes vertical','Rotar horizontal: toca una pieza y queda horizontal':'Rotate horizontal: tap a piece and it becomes horizontal','Giro: toca un vértice (centro) y arrastra otro vértice hacia donde quieras girar; se aplica al soltar':'Turn: tap a vertex (center) and drag another vertex where you want to turn; applies on release','Giro por grados: toca un vértice (centro) y luego un vértice de la pieza; ✓ aplica':'Turn by degrees: tap a vertex (center), then a vertex of the piece; ✓ applies','Rotar ↕ · toca una pieza: queda vertical':'Rotate ↕ · tap a piece: it becomes vertical','Rotar ↔ · toca una pieza: queda horizontal':'Rotate ↔ · tap a piece: it becomes horizontal','Giro · toca un vértice (centro de giro)':'Turn · tap a vertex (pivot)','Giro · arrastra otro vértice hacia donde quieras girar':'Turn · drag another vertex where you want to turn','Giro ° · toca un vértice (centro)':'Turn ° · tap a vertex (pivot)','Giro ° · toca un vértice de la pieza':'Turn ° · tap a vertex of the piece','Giro ° · pulsa ✓ para aplicar':'Turn ° · press ✓ to apply','Horiz':'Horiz','Vert':'Vert',
  // --- textos de botones ---
  'Alto:':'Height:','Ancho:':'Width:','Cierre %:':'Close %:','Curva:':'Curve:','Dividir':'Split','Prof:':'Depth:','Pág':'Page','Radio:':'Radius:','Trazar':'Trace','o circunf.:':'or circ.:',
  '↻ Transformar':'↻ Transform','🔄 Act':'🔄 Upd','∥ Guía':'∥ Guide','┄ Cos…':'┄ Stitch…','⌒pt':'⌒pt','⟂ Eje':'⟂ Axis','⟷ Lado':'⟷ Side','⤡ Escalar':'⤡ Scale','⧉ Copiar':'⧉ Copy','🏷 Nombre':'🏷 Name','💾 DXF':'💾 DXF',
  '📂 Cargar':'📂 Load','📂 Imp':'📂 Imp','📍 Coord…':'📍 Coord…','📏 Base':'📏 Base','📏 Calibrar':'📏 Calibrate','📖 Desdo…':'📖 Unfold…','🔄 Actualizar':'🔄 Update','🔠 Talla':'🔠 Size','🧭 Compás':'🧭 Compass',
  '🧲 Unir':'🧲 Join','🧵 Hilo':'🧵 Grain','🪞 Reflej…':'🪞 Mirror…','🪡 Coser':'🪡 Sew','Hilo':'Grain','Nombre':'Name','Talla':'Size','Compás':'Compass','Coser':'Sew','Unir':'Join','Eje':'Axis','Escalar':'Scale','Lado':'Side','Copiar':'Copy',
  // --- modos ---
  'Fondo (imagen/PDF para calcar)':'Background (image/PDF for tracing)','Crear polígono':'Create polygon','Crear línea':'Draw line','Mover figura':'Move shape','Editar vértice':'Edit vertex','Curva → Recta':'Curve → Straight',
  'Eliminar figura':'Delete shape','Cambiar longitud':'Change length','Mover arista':'Move edge','Copiar':'Copy','Asignar hilo':'Assign grain','Costura (margen)':'Seam allowance','Tallas (gradación)':'Sizes (grading)','Cortar figura':'Cut shape',
  'Bloquear/Desbloquear':'Lock/Unlock','Pinza (dart)':'Dart','  +  mover piezas':'  +  move pieces','Copia paralela: toca lados, pon cm, ✓':'Parallel copy: tap sides, enter cm, ✓','Snap a arista: pega al borde':'Snap to edge: sticks to border','∥ Copia':'∥ Copy','Copia paralela: duplica uno o varios lados a una distancia, sin tocar el original':'Parallel copy: duplicates one or more sides at a distance, original untouched','Costura: toca lados, pon cm (+ adentro, − afuera), ✓':'Stitch: tap sides, enter cm (+ in, − out), ✓','Costura: toca las punteadas a quitar, ✓':'Stitch: tap dotted lines to remove, ✓',
  'Dibujar línea':'Draw line','Curvar línea: arrastra un lado':'Curve line: drag a side',
  'Editar vértice (clave): mover, agregar, quitar y curvar puntos':'Edit vertex (key): move, add, delete and curve points',
  'Snap (clave): guía para líneas exactas horizontales/verticales y pegar a puntos':'Snap (key): guide for exact horizontal/vertical lines and snapping to points',
  'Crear patrón: une líneas en una pieza cerrada':'Create pattern: join lines into a closed piece',
  'Curvar · arrastra un lado':'Curve · drag a side','Editar vértice · mover, agregar, quitar':'Edit vertex · move, add, delete',
  'Crear patrón · une líneas en una pieza':'Create pattern · join lines into a piece',
  'Snap · guía horizontal / vertical':'Snap · horizontal / vertical guide','Snap a arista · pega a los bordes':'Snap to edge · sticks to borders',
  'Rehacer':'Redo','Todo':'All','Snap a arista: pega los puntos al borde de otra pieza':'Snap to edge: sticks points to another piece\'s border',
  'Medida':'Measure','Cant.':'Qty.','Valor en cm':'Value in cm','Zoom':'Zoom',
  'Medida: escribe los cm y toca un lado seleccionado para fijarle esa medida; cambia el valor y toca otro lado para darle otra':'Measure: type the cm and tap a selected side to set it; change the value and tap another side to give it a different one',
  'Medida: pon cm y toca un lado':'Measure: set cm, tap a side','Dir: elige X o Y y toca un vértice':'Dir: choose X or Y and tap a vertex',
  // --- modales ---
  'Los dos lados no pueden compartir aristas.':'The two sides cannot share edges.','Se eliminarán todas las figuras.':'All shapes will be deleted.','Ej: 25.5 o 25,5':'E.g. 25.5 or 25,5','Escribe la medida real en cm entre los dos puntos.':'Type the real measure in cm between the two points.',
  'Formato incorrecto.':'Wrong format.','Ingresa ancho y alto en cm.':'Enter width and height in cm.','Ingresa el radio o la circunferencia en cm.':'Enter the radius or circumference in cm.','Introduce una distancia en cm distinta de 0.':'Enter a distance in cm other than 0.',
  'Introduce una distancia positiva en cm.':'Enter a positive distance in cm.','La línea de corte no intersecta ninguna figura cerrada correctamente.':'The cut line does not properly intersect any closed shape.','La línea de corte no tiene puntos suficientes.':'The cut line does not have enough points.',
  'No hay acciones para deshacer.':'Nothing to undo.','No hay figuras cerradas para mostrar.':'No closed shapes to show.','No hay figuras para exportar.':'No shapes to export.','No se pudo cerrar la figura.':'Could not close the shape.','No se pudo leer la imagen.':'Could not read the image.',
  'No se pudo realizar el corte parcial.':'Could not perform the partial cut.','No se pudo realizar el corte.':'Could not perform the cut.','Primero selecciona un vértice.':'Select a vertex first.','Reconoce JSON o DXF automáticamente. ¿Subir archivo o pegar texto?':'Recognizes JSON or DXF automatically. Upload a file or paste text?',
  'Selecciona al menos un lado.':'Select at least one side.','Selecciona al menos una línea de corte.':'Select at least one cut line.','Selecciona al menos una línea.':'Select at least one line.','Selecciona solo una arista para aplicar un valor.':'Select only one edge to apply a value.',
  'Solo puedes seleccionar lados de la misma figura.':'You can only select sides of the same shape.','Toca la punta de una pinza y arrastra hacia el contorno destino.':'Tap a dart tip and drag toward the target outline.','Toca primero el punto que se va a mover y luego el punto al que se pega.':'Tap the point to move first, then the point it snaps to.',
  'Toca primero los dos puntos de la medida conocida.':'First tap the two points of the known measure.','Toca primero un punto del contorno donde ubicar la pinza.':'First tap a point on the outline where the dart goes.','Toca un lado recto de una pieza cerrada y luego ✓.':'Tap a straight side of a closed piece, then ✓.',
  '¿Quitar la imagen de fondo?':'Remove the background image?','Cancelar':'Cancel','Guardar':'Save','Quitar':'Remove','Eliminar todo':'Delete all','Hoja única':'Single sheet','A4 por hojas':'A4 tiled','A3 por hojas':'A3 tiled','✓ Importar':'✓ Import','✕ Cancelar':'✕ Cancel','✕ Cerrar':'✕ Close',
  '💾 Descargar':'💾 Download','📂 Archivo':'📂 File','📋 Copiar':'📋 Copy','📋 Pegar':'📋 Paste','🧩 Una por nombre':'🧩 One per name','🧵 Tizada completa':'🧵 Full marker','Costura 3D':'3D seam','Nombre de la pieza':'Piece name','Sentido de la costura':'Seam direction',
  'Talla de la pieza':'Piece size','¿Eliminar todo?':'Delete all?','Aviso':'Notice','Calibrar':'Calibrate','Deshacer':'Undo','Eje de simetría':'Symmetry axis','Exportar PDF (escala real 1:1)':'Export PDF (real 1:1 scale)','Fondo':'Background',
  'Importar tizada Optitex (.MRK)':'Import Optitex marker (.MRK)','Importar':'Import','Líneas de costura':'Stitch lines','No se pudo aplicar':'Could not apply','Pegar (JSON o DXF)':'Paste (JSON or DXF)','Pinza':'Dart','Talla no aplicada':'Size not applied','Valor inválido':'Invalid value','Valor invAlido':'Invalid value',
  'Selecciona al menos una arista (o fija medidas con 📍 XY).':'Select at least one edge (or set measures with 📍 XY).','Primero toca el vértice al que le quieres dar su propia medida.':'First tap the vertex you want to give its own measure.',
  'Para invertir el sentido: elige los lados A y B y presiona ⇄ antes de ✓, o toca un lado ya cosido y presiona ⇄.\nLas letras A, B y C muestran qué punto se une con cuál (la misma letra se une con la misma letra).':'To flip the direction: choose sides A and B and press ⇄ before ✓, or tap an already-sewn side and press ⇄.\nLetters A, B and C show which point joins which (the same letter joins the same letter).',
  'Toca el lado A y luego el lado B (los dos lados que se cosen entre sí) y presiona ✓.\nPara quitar una costura: toca solo uno de sus lados y ✓.':'Tap side A, then side B (the two sides sewn together) and press ✓.\nTo remove a seam: tap only one of its sides and ✓.',
  'Al imprimir elige tamaño real / 100% (sin "ajustar a la página"). Cada hoja trae una regla de 5 cm para comprobar la escala.':'When printing choose actual size / 100% (not "fit to page"). Each sheet has a 5 cm ruler to check the scale.',
  'Foto cargada a tamaño aproximado. Usa 📏 Calibrar: toca dos puntos de una medida conocida y escribe los cm reales.':'Photo loaded at approximate size. Use 📏 Calibrate: tap two points of a known measure and type the real cm.',
  'La costura quedó demasiado deformada (varias puntas cruzándose a la vez) para este margen. Deshacé (Ctrl+Z) y probá con un valor más chico.':'The seam allowance became too distorted (several tips crossing) for this margin. Undo (Ctrl+Z) and try a smaller value.',
  'No se encontraron figuras reconocibles en el DXF (revisá que tenga una sección ENTITIES con LINE/POLYLINE/LWPOLYLINE/ARC/CIRCLE/SPLINE).':'No recognizable shapes found in the DXF (check it has an ENTITIES section with LINE/POLYLINE/LWPOLYLINE/ARC/CIRCLE/SPLINE).',
  'Una punta o pinza muy cerrada se recortó automáticamente en el punto donde se cruzaba a sí misma, para que la figura quede válida.':'A very sharp tip or dart was trimmed automatically where it crossed itself, so the shape stays valid.',
  'Tocar para aplicar':'Tap to apply'
  };
  const PRE = { 'No se pudo abrir el PDF: ':'Could not open the PDF: ','No se pudo leer el .MRK: ':'Could not read the .MRK: ','No se pudo leer el DXF: ':'Could not read the DXF: ','La talla ':'Size ','PDF cargado a su medida real (':'PDF loaded at real size (' };

  // --- añadidos (fix40): textos nuevos, etiquetas dinámicas, errores de pinza, etc. ---
  Object.assign(EN, {
    'Paralela':'Parallel','∥ Paralela':'∥ Parallel','Tramos':'Segments','Coord…':'Coord…','Recta':'Straight','Importar':'Import',
    'Línea paralela: toca lados, pon cm, ✓':'Parallel line: tap sides, enter cm, ✓',
    'Línea paralela: crea una línea guía paralela a uno o varios lados, a una distancia, sin tocar el original':'Parallel line: creates a guide line parallel to one or more sides, at a distance, original untouched',
    'Invertir hacia qué lado se crea la paralela':'Flip which side the parallel is created on',
    'Tramos: mide cada segmento interior (entre puntos de curva) en vez del lado completo entre puntos duros':'Segments: measures each inner segment (between curve points) instead of the full side between hard points',
    'Calibrar: toca 2 puntos de una medida conocida':'Calibrate: tap 2 points of a known measure','Eje de simetría para la tizada tubular':'Symmetry axis for the tubular marker','⟂ eje':'⟂ axis',
    'Compás: toca el punto CENTRO (desde donde se gira)':'Compass: tap the CENTER point (what it turns around)',
    'Compás: toca el punto que va a girar (de la misma figura)':'Compass: tap the point that will turn (same shape)',
    'Compás: toca el punto GUÍA (cualquier vértice). Toca otro guía para repetir':'Compass: tap the GUIDE point (any vertex). Tap another guide to repeat',
    'Compás: el punto que gira debe ser de la misma figura que el centro':'Compass: the turning point must belong to the same shape as the center',
    'Escalar: esquinas = proporcional · lados = estirar · dentro = mover':'Scale: corners = proportional · sides = stretch · inside = move','Escalar: toca o encierra figuras':'Scale: tap or box-select shapes',
    'Curva → Recta: toca una curva':'Curve → Straight: tap a curve',
    'Vertical: toca una pieza':'Vertical: tap a piece','Horizontal: toca una pieza':'Horizontal: tap a piece','Giro: toca el centro':'Turn: tap the pivot','Giro: arrastra otro vértice':'Turn: drag another vertex',
    'Grados: toca el centro':'Degrees: tap the pivot','Grados: toca un vértice':'Degrees: tap a vertex','Grados: ✓ aplicar':'Degrees: ✓ apply','Pieza bloqueada':'Piece locked','Escribe los grados (≠ 0)':'Type the degrees (≠ 0)',
    'Unir: toca el punto a mover':'Join: tap the point to move','Unir: ahora toca el punto destino':'Join: now tap the destination point','Unir: ✓ para pegar':'Join: ✓ to snap',
    '⌒pt: toca el vértice que quieres convertir en punto de curva':'⌒pt: tap the vertex you want to turn into a curve point','⌒pt: punto convertido en punto de curva':'⌒pt: point turned into a curve point',
    '➖pt: ese lado solo tiene 2 puntos, no hay punto interior que quitar':'➖pt: that side has only 2 points, there is no inner point to remove','➖pt: ese es un extremo (punto duro); para quitarlo usa ➖v en Editar vértices':'➖pt: that is an end point (hard point); to remove it use ➖v in Edit vertex',
    '➖pt: punto quitado':'➖pt: point removed','➖pt: toca más cerca de un punto de una curva multipunto':'➖pt: tap closer to a point of a multi-point curve',
    'Costura 3D: toca el lado A y luego el lado B, ✓':'3D seam: tap side A, then side B, ✓','Para quitar una costura: toca uno de sus lados y luego 🗑':'To remove a seam: tap one of its sides, then 🗑',
    'Nombre de pieza: toca una pieza cerrada':'Piece name: tap a closed piece','Hilo: toca una pieza cerrada (tocar otra vez la quita)':'Grain: tap a closed piece (tap again to remove it)','Talla: toca una pieza cerrada':'Size: tap a closed piece',
    '(sin talla)':'(no size)','(sin nombre)':'(no name)','sin hilo':'no grain','Nombre de cada pieza':'Name of each piece',
    'Toca primero los lados donde quieres línea de costura.':'First tap the sides where you want a stitch line.','Toca primero las líneas punteadas que quieres quitar.':'First tap the dotted lines you want to remove.',
    'Crear pinza':'Create dart','Crear pinza: toca un punto del contorno':'Create dart: tap a point on the outline','Pinza: toca un punto del contorno':'Dart: tap a point on the outline','Toca la punta de la pinza':'Tap the dart tip','Toca el borde destino':'Tap the destination edge',
    'Línea central: arrastra su punto para curvar · ✓':'Center line: drag its point to curve it · ✓','Transformar: punta de la pinza → borde destino':'Transform: dart tip → destination edge',
    'No se pudo ubicar la pinza aquí':'Could not place the dart here','No se encontró el lado opuesto del molde':'Opposite side of the pattern not found','La pinza es más profunda que el molde en este punto':'The dart is deeper than the pattern at this point',
    'Pinza demasiado cerca del lado opuesto':'Dart too close to the opposite side','Toca un punto del contorno':'Tap a point on the outline','La pinza no cabe en este lado':'The dart does not fit on this side','Pinza demasiado angosta':'Dart too narrow',
    'No se pudo crear la pinza aquí':'Could not create the dart here','Ingresa profundidad y ancho (cm)':'Enter depth and width (cm)','Toca un punto del contorno de un molde.':'Tap a point on a pattern outline.','Figura no encontrada':'Shape not found',
    'La figura debe estar cerrada y ser un contorno simple':'The shape must be closed and a simple outline','Vértice no encontrado':'Vertex not found','Faltan vértices en el contorno':'The outline is missing vertices','Pinza degenerada':'Degenerate dart',
    'Esta pinza no tiene abertura':'This dart has no opening','El porcentaje debe ser mayor que 0':'The percentage must be greater than 0','Elige un punto del contorno distinto de las patas de la pinza':'Pick an outline point other than the dart legs','Destino no válido.':'Invalid destination.',
    'El patrón es demasiado grande para una sola hoja PDF. Usa A4 o A3 por hojas.':'The pattern is too large for a single PDF sheet. Use A4 or A3 tiled.',
    'Hay una versión nueva':'A new version is available','Actualizar':'Update','Crear una pinza nueva en el contorno':'Create a new dart on the outline',
    'Transformar pinza: toca la punta de la pinza, luego el borde destino; arrastra el punto de la línea de corte para curvarla; ✓ aplica':'Transform dart: tap the dart tip, then the destination edge; drag the cut line point to curve it; ✓ applies',
    'Girar el otro lado del molde al cerrar':'Rotate the other side of the pattern when closing','Medida propia por vértice':'Own measure per vertex',
    'Actualizar: borra el caché de archivos viejos y recarga (no borra tus dibujos)':'Update: clears old cached files and reloads (your drawings are kept)',
    'Aplicar cierre: crea la pieza con las líneas elegidas':'Apply closing: creates the piece from the chosen lines',
    'Curva→Recta: toca una curva para volverla recta':'Curve→Straight: tap a curve to make it straight',
    'Trazar curva: toca puntos seguidos y dibuja una curva nueva por ellos (usa Snap si está activo)':'Trace curve: tap consecutive points and draw a new curve through them (uses Snap if active)',
    'Medida de la línea (cm). Negativo = hacia el otro lado':'Line length (cm). Negative = the other way',
    'Dirección de la línea: vertical o horizontal (toca para cambiar)':'Line direction: vertical or horizontal (tap to switch)',
    'Crear la línea con esta medida, a partir del último punto tocado (o del centro de la pantalla)':'Create the line with this length, starting from the last tapped point (or the screen center)',
    'Estirar: toca una línea y arrastra uno de sus extremos; crece o se acorta sin cambiar su dirección (funciona con Snap)':'Stretch: tap a line and drag one of its ends; it grows or shrinks without changing direction (works with Snap)',
    'Estirar: toca una línea y arrastra un extremo':'Stretch: tap a line and drag an end','Estirar manualmente el lado':'Stretch the side by hand',
    '⇔ Sumar':'⇔ Add','Crear pinza sumando ancho':'Create dart adding width',
    'Sumar ancho: en vez de quitar la cuña del contorno, la pinza agrega su ancho al molde (un lado se desplaza el ancho de la pinza, como agregar un rectángulo) y ahí se hace el corte':'Add width: instead of removing the wedge from the outline, the dart adds its width to the pattern (one side shifts by the dart width, like adding a rectangle) and the cut is made there',
    'Curvar':'Curve','Aplicar color':'Apply color','Restablecer el color por defecto':'Reset to default color','Brillo':'Brightness','Cerrar':'Close',
    'Color: elige el color de las líneas nuevas (↺ vuelve al color por defecto)':'Color: pick the color of new lines (↺ returns to the default)',
    'Color de figuras: activa, toca una figura cerrada, elige el color y ✓ (si tiene talla, cambia toda la talla)':'Shape color: enable, tap a closed shape, pick the color and ✓ (if it has a size, the whole size changes)',
    'Color: toca una figura cerrada':'Color: tap a closed shape',
    'ej: 25.5':'e.g. 25.5','ej: 2':'e.g. 2','ej: 40':'e.g. 40','ej: 30':'e.g. 30','ej: 10':'e.g. 10','ej: 62.8':'e.g. 62.8','cm reales':'real cm','＋ Crear':'＋ Create','Crear':'Create',
    '±cm lado':'±cm side','Apertura de la pinza (cm), medida sobre el contorno':'Dart opening (cm), measured along the outline'
  });
  // reglas de frase completa (con números u otros datos variables)
  const RX = [
    [/^La talla ([+-]?\d+) quedó demasiado deformada \(varias puntas cruzándose a la vez\) y no se pudo generar\. Se guardaron las tallas anteriores válidas en esta dirección\.$/, (m,n)=>'Size '+n+' became too distorted (several tips crossing at once) and could not be generated. The previous valid sizes in this direction were kept.'],
    [/^No se pudo abrir el PDF: ([\s\S]*)\. Alternativa: conviértelo a imagen \(PNG\/JPG\) y cárgalo como foto\.$/, (m,e)=>'Could not open the PDF: '+e+'. Alternative: convert it to an image (PNG/JPG) and load it as a photo.'],
    [/^PDF cargado a su medida real \(([^)]*) cm la hoja\)\. Si el molde venía a escala, ya mide lo correcto; verifícalo con 📏 Calibrar\.$/, (m,d)=>'PDF loaded at real size ('+d+' cm the sheet). If the pattern was drawn to scale it already measures correctly; check it with 📏 Calibrate.'],
    [/^(\d+) piezas colocadas \((\d+) nombres distintos\)\. Los contornos son los de la vista previa del marcador \(polígonos\)\.$/, (m,a,b)=>a+' pieces placed ('+b+' different names). The outlines are those of the marker preview (polygons).'],
    [/^fila (\d+), col (\d+)$/, (m,r,c)=>'row '+r+', col '+c],
    [/^Hay una versión nueva \(v(.*)\)$/, (m,v)=>'A new version is available (v'+v+')'],
    [/^(-?[\d.]+)° · ancho ([\d.]+) cm$/, (m,a,w)=>a+'° · width '+w+' cm'],
    [/^Giró (-?[\d.]+)°$/, (m,a)=>'Turned '+a+'°'],
    [/^Compás: giró (-?[\d.]+)°\. Toca otro punto guía para repetir$/, (m,a)=>'Compass: turned '+a+'°. Tap another guide point to repeat'],
    [/^Talla: (.*)$/, (m,t)=>'Size: '+(t==='(sin talla)'?'(no size)':t)],
    [/^Nombre de pieza: (.*)$/, (m,t)=>'Piece name: '+(t==='(sin nombre)'?'(no name)':t)],
    [/^(Costura: toca lados, pon cm \(\+ adentro, − afuera\), ✓)  \((\d+) lado\/s\)$/, (m,a,n)=>'Stitch: tap sides, enter cm (+ in, − out), ✓  ('+n+' side(s))'],
    [/^Costura: toca las punteadas a quitar, ✓  \((\d+)\)$/, (m,n)=>'Stitch: tap dotted lines to remove, ✓  ('+n+')'],
    [/^Costura (\d+) quitada$/, (m,n)=>'Seam '+n+' removed'],
    [/^Costura (\d+): A ([\d.]+) cm · B ([\d.]+) cm(?:  ⚠ ([\d.]+)% de diferencia| ✓)$/, (m,id,a,b,p)=>'Seam '+id+': A '+a+' cm · B '+b+' cm'+(p?'  ⚠ '+p+'% difference':' ✓')],
    [/^Costura (\d+): sentido (INVERTIDO|normal) \(letras iguales se unen\)$/, (m,id,d)=>'Seam '+id+': direction '+(d==='normal'?'normal':'FLIPPED')+' (same letters join)'],
    [/^Costura 3D: sentido (INVERTIDO|normal) \(A↔A, B↔B, C↔C\) · ✓ para crear$/, (m,d)=>'3D seam: direction '+(d==='normal'?'normal':'FLIPPED')+' (A↔A, B↔B, C↔C) · ✓ to create'],
    [/^Costura 3D: (.*?)(?:  ·  costura (\d+): 🗑 quitar, ⇄ invertir)?$/, (m,l,id)=>'3D seam: '+(l.replace(/toca el lado A y luego el lado B, ✓/,'tap side A, then side B, ✓'))+(id?'  ·  seam '+id+': 🗑 remove, ⇄ flip':'')]
  ];
  const MOVE_SUF = '  +  mover piezas';
  let lang = 'es';
  try { lang = localStorage.getItem('pcLang') || ''; } catch(e){}
  if (lang!=='es' && lang!=='en') lang = ((navigator.language||'es').toLowerCase().indexOf('es')===0) ? 'es' : 'en';
  window.pcLang = lang;
  window.T = function(s){
    if (window.pcLang!=='en' || typeof s!=='string') return s;
    if (EN[s]!==undefined) return EN[s];
    const k = s.trim(); if (EN[k]!==undefined) return s.replace(k, EN[k]);
    if (s.length > MOVE_SUF.length && s.slice(-MOVE_SUF.length) === MOVE_SUF) return window.T(s.slice(0, -MOVE_SUF.length)) + '  +  move pieces';
    for (let i = 0; i < RX.length; i++) { const m = s.match(RX[i][0]); if (m) return RX[i][1].apply(null, m); }
    for (const p in PRE) if (s.indexOf(p)===0) return PRE[p] + s.slice(p.length);
    return s;
  };
  // ---- DOM estático: guardamos el original en español para poder volver ----
  function walk(root){
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let n; while ((n = w.nextNode())) {
      if (n.__es === undefined) n.__es = n.nodeValue;
      const es = n.__es, k = es.trim();
      if (!k) continue;
      n.nodeValue = (window.pcLang==='en' && EN[k]!==undefined) ? es.replace(k, EN[k]) : es;
    }
    root.querySelectorAll('[title],[placeholder]').forEach(el=>{
      ['title','placeholder'].forEach(a=>{
        if (!el.hasAttribute(a) && el['__es_'+a]===undefined) return;
        if (el['__es_'+a]===undefined) el['__es_'+a] = el.getAttribute(a);
        const es = el['__es_'+a];
        el.setAttribute(a, window.pcLang==='en' && EN[es]!==undefined ? EN[es] : es);
      });
    });
  }
  window.applyLang = function(){
    document.documentElement.lang = window.pcLang;
    walk(document.body);
    const b = document.getElementById('langBtn'); if (b) b.textContent = '🌐 ' + (window.pcLang==='en' ? 'ES' : 'EN');
    if (typeof mode!=='undefined' && mode!=='none' && typeof MODE_LABELS!=='undefined' && typeof showActiveLabel==='function') showActiveLabel(MODE_LABELS[mode]||mode);
  };
  window.toggleLang = function(){
    window.pcLang = window.pcLang==='en' ? 'es' : 'en';
    try { localStorage.setItem('pcLang', window.pcLang); } catch(e){}
    applyLang();
  };
  // ---- envolver los mensajes dinámicos ----
  const _sm = window.showModal;
  if (_sm) window.showModal = function(o){
    if (o && window.pcLang==='en') {
      o = Object.assign({}, o);
      if (o.title) o.title = T(o.title);
      if (o.body) o.body = T(o.body);
      if (o.nameLabel) o.nameLabel = T(o.nameLabel);
      if (o.buttons) o.buttons = o.buttons.map(b=>Object.assign({}, b, {label: T(b.label)}));
    }
    return _sm(o);
  };
  const _sl = window.showActiveLabel;
  if (_sl) window.showActiveLabel = function(t){ return _sl(T(t)); };
  window.addEventListener('load', applyLang);
})();
