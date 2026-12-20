# OpoLab · Fire Service Academy

Aplicación local de preparación académica para oposiciones de bombero. Incluye temario, banco de preguntas, sesiones, simulacros, repaso FSRS, cuaderno de errores, planificación, estadísticas y gestión de convocatorias. La biblioteca empieza vacía para que cada contenido proceda de tus fuentes.

## Abrir en el ordenador

Instala Node.js 20.19 o posterior. Desde esta carpeta ejecuta

```sh
npm ci
npm run dev
```

Abre la dirección local indicada en la terminal. Para preparar y comprobar la versión de producción

```sh
npm test
npm run build
npm run preview
```

La carpeta `dist` contiene la aplicación estática lista para alojar. Para instalarla en iPhone, publícala mediante HTTPS, ábrela en Safari y selecciona Compartir → Añadir a pantalla de inicio. Tras la primera carga completa de producción, el service worker guarda los archivos para el uso sin conexión. El modo de desarrollo no registra el service worker.

## Uso y datos

1. Registra una convocatoria con su fuente y fecha de actualización si corresponde.
2. En Temario, crea temas y subtemas o importa PDF, TXT y JSON. Un PDF escaneado se adjunta, pero requiere OCR externo para extraer texto.
3. Añade preguntas y tarjetas desde las pestañas de Temario. El banco admite CSV y JSON. Los identificadores de tema deben existir.
4. Entrena, realiza simulacros y utiliza el repaso. Los resultados se guardan en IndexedDB de este navegador.
5. Exporta una copia desde Ajustes periódicamente. Borrar los datos del navegador puede eliminar el progreso local.

El dominio es una estimación orientativa basada en precisión, variedad, seguridad, antigüedad y errores pendientes. Los errores requieren aciertos seguros en dos días distintos después del último fallo para considerarse recuperados. No hay predicciones de obtener plaza.

### Formatos de importación

Temas JSON, como lista de objetos con `title`, `block` y opcionalmente `notes`, `summary`, `concepts`, `source`.

Preguntas JSON, como lista de objetos con `topicId`, `text`, `options` (cuatro textos), `correct` (índice de 0 a 3), `explanation`, `reasons` (lista opcional), `difficulty` (1 a 3), `kind` (official, practice o ai), `source`, `page`. CSV utiliza `option0` a `option3` en lugar de `options`. Exporta el banco para obtener un ejemplo del formato.

## Publicación

Sube el contenido de `dist` a un alojamiento estático HTTPS, incluido GitHub Pages. La compilación utiliza rutas relativas para funcionar dentro de un subdirectorio. En cada actualización vuelve a ejecutar `npm run build` y publica el contenido nuevo. Los datos de IndexedDB permanecen asociados al origen y ruta del sitio. Antes de cambiar de dominio o ruta, exporta una copia.

## Sincronización opcional

La sincronización necesita un proyecto Supabase. Ejecuta `supabase/schema.sql` en su editor SQL, habilita el acceso por enlace de correo y configura las URL de redirección de tu sitio en Supabase Auth. Copia `.env.example` a `.env.local` y establece la URL y la clave pública anon. Reconstruye la aplicación. Nunca incluyas claves secretas o de administrador en variables VITE.

En Ajustes, inicia sesión y compara los datos. Puedes conservar los datos locales en la nube o restaurar los de la nube. La restauración descarga primero una copia local. La revisión de versión evita sobrescribir cambios concurrentes sin detectarlos. La sincronización es manual y requiere conexión.

## Tutor opcional

Configura `VITE_TUTOR_ENDPOINT` con la URL HTTPS de un servidor propio. El servidor debe proteger las claves y controlar autenticación, límites y acceso. La aplicación envía POST JSON con `action`, `prompt`, `topic` y `text`. Para explain, summary, compare, exercise y priorities espera `{"text":"..."}`. Para questions espera `{"questions":[...]}` con text, options, correct, explanation y difficulty. Para cards espera `{"cards":[...]}` con front y back. Las propuestas se muestran para revisión antes de incorporarlas. Sin servidor configurado no se generan respuestas.

El contenido del tema y sus documentos se envía al servidor al consultar. Verifica las referencias legales y técnicas con las fuentes oficiales.

## Estructura

`src/model.ts` define los datos y la validación. `src/engine.ts` concentra los cálculos y FSRS. `src/storage.ts` gestiona IndexedDB y copias. Las pantallas, formularios y sesiones se encuentran en módulos separados. Las pruebas unitarias están en `tests`.

## Publicación y sincronización con Firebase

El flujo de GitHub Actions compila, prueba y publica la web en GitHub Pages al actualizar main. En Settings > Pages, selecciona GitHub Actions como origen.

La sección Ajustes permite conectar la misma cuenta en ambos dispositivos y usar la misma frase de cifrado. Los datos se cifran en el navegador antes de guardarse en Firestore, en la colección opolabProgressV1. La frase no se almacena en la nube y debe recordarse. En caso de conflicto, la interfaz permite elegir la copia que se conserva. Exporta una copia antes de sustituir datos.

La configuración pública de Firebase se comparte con la web de estudio existente. Para habilitar la nueva colección, el administrador debe incorporar el bloque de firebase/opolab-rule.txt dentro de las reglas existentes de Firestore. No reemplaces las reglas existentes. Debe estar habilitado el acceso por correo y contraseña. Firestore limita el tamaño de cada documento, por lo que las copias con muchos adjuntos pueden superar el límite.

## Contenido inicial

Las referencias de convocatorias son históricas u orientativas según su etiqueta. Los resúmenes y preguntas de práctica son material original de estudio, no preguntas oficiales ni una predicción de futuras bases. Comprueba siempre los anexos y las modificaciones en los boletines oficiales.
