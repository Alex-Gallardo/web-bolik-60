# 17 · Copys

Textos listos para usar en el sitio, en los metadatos y en las publicaciones de lanzamiento. **Desarrollo los carga en el seed o en `content/`; no los inventa.** Todo lo que lleva **(validar)** es un dato que debe confirmar el área dueña antes del lanzamiento: mientras tanto se guarda con `isVerified = false` y no se muestra (cifras) o se muestra tal cual con el dato provisional (textos).

Voz (doc 02 §8): **tú**, cálido y directo, frases cortas, orgullo guatemalteco sin exagerar, cero signos de exclamación dobles.

## 1. Global

| Elemento | Texto |
|---|---|
| Marca en el header | Bolik |
| Menú | Productos · Dónde comprar · Escuelas · Mayoreo · Empresas · Nosotros |
| Botón principal del header | Cotizar |
| Buscador (placeholder) | Busca por producto, código o código de barras |
| Etiqueta del badge | {n} productos en tu cotización |
| Botón flotante | Escríbenos por WhatsApp |
| Pie, frase | Útiles para escribir la historia de Guatemala desde 1966. |
| Pie, columnas | Productos · Para ti (Familias, Escuelas, Librerías, Empresas) · Bolik (Nuestra historia, Preguntas frecuentes, Contacto) · Legal |
| Pie, datos | Industrias Bolik, S.A. **(validar razón social)** · 6a. Avenida 6-31, zona 2, San José Villa Nueva, Guatemala · +502 6628 2600 · Lunes a viernes, 7:30 a 16:30 **(validar horario)** · Facebook: facebook.com/universoBolik **(validar)** |
| Pie, legal | © {año} Bolik. Hecho en Guatemala. |
| Pie, columna Legal | Privacidad · Términos · Cookies (BD-112: «Cookies» se suma, el ticket nombra las tres) |
| Bajo el botón de enviar de los formularios | Al enviar aceptas la **Política de privacidad**. (enlace a `/legal/privacidad`; sin casilla, decisión del usuario, BD-112) |
| Páginas legales | Actualizado el {fecha} · Borrador en revisión por Legal. (desarrollo y staging) · Próximamente. (producción, mientras Legal no apruebe) · Los textos: `src/content/legal/*.md`, borradores para Legal (BD-112) |
| Saltar al contenido | Saltar al contenido |
| Splash | Sin texto: es decorativo (`aria-hidden`, docs/09 §3) y solo muestra el wordmark BOLIK® (BD-043). «Bolik, desde 1966» queda como frase de marca disponible. |

## 2. Inicio

### Hero de bienvenida (BD-057; antes el hero principal de BD-056)

`h1`: **De la materia prima a tu primer trazo.** («tu primer trazo.» en amarillo)
Chip: **60 años · Hecho en Guatemala**
Botones: Ver productos · Cotizar por mayor
*El texto «Útiles escolares y de oficina fabricados en Guatemala desde 1966.» salió del hero con BD-057 (decisión del usuario: hero minimalista); sigue como primera frase de la descripción de la home (§6).*
El logo, las decoraciones y el indicador de bajar no llevan texto (decorativos).

### Video por capítulos (sección 3)

Cada capítulo tiene su propio `h2`, el mismo texto corto de su pestaña (BD-084). Nombre de la sección, solo para el lector de pantalla: Así nace un Bolik.

| Capítulo | Pestaña | Rótulo | Título (`h2`) | Texto | CTA principal | CTA secundario |
|---|---|---|---|---|---|---|
| 1 | Planta | En la planta | **Así nace un Bolik** | En Villa Nueva fabricamos cada bolígrafo, crayón y marcador que llega a tus manos. Desde 1966. | Ver productos | Nuestra historia |
| 2 | Aula | En el aula | **Primeros trazos** | Útiles que aguantan todo el ciclo escolar: desde el primer garabato hasta el último examen. | Kits escolares | Bolik en tu escuela |
| 3 | Oficina | En la oficina | **Firmas que cuentan** | Bolígrafos que escriben parejo, firma tras firma, en la oficina y en el campo. | Ver bolígrafos | Personalizados con tu logo |
| 4 | Librería | En la librería | **De fábrica a tu mostrador** | ¿Vendes útiles? Compra directo de fábrica, por cajilla o por fardo. | Cotizar por mayor | Ser distribuidor |

### Franja de marca (bajo el hero y en `/nuestra-historia`, BD-059, BD-087)

Dos tandas que se turnan cada 4 segundos:

1. Hecho por manos guatemaltecas · 60 años escribiendo con Guatemala · De generación en generación
2. Planta de reciclaje propia · Del primer trazo a la oficina · Productos 100% reciclables

*Primera tanda aprobada por el usuario el 20 dic 2026; la segunda, el 29 dic 2026, con los datos de reciclaje que dio el usuario. En cada lugar, la frase de la primera tanda es la más larga: fija el ancho. Título solo para el lector de pantalla: Bolik en pocas palabras. Botón: Pausar las frases / Reanudar las frases.*

### Cifras (`SiteStat`)

*Desde BD-059 no salen en la franja de la home. «productos», al publicarse, completa el texto del catálogo destacado.*

| Cifra | Etiqueta | Estado |
|---|---|---|
| 60 | años escribiendo con Guatemala | Verificada (1966–2026) |
| 150+ | productos | **(validar)** |
| 1,800+ | puntos de venta | **(validar)** |
| 22 | departamentos con Bolik | **(validar)** |

### Soluciones · "Un Bolik para cada etapa"

| Tarjeta | Texto | Enlace | Color |
|---|---|---|---|
| Colegios | Útiles y actividades para que escribir sea divertido. | `/escuelas` | Amarillo (texto tinta) |
| Universidades | Bolígrafos con el logo de tu facultad o asociación. | `/empresas` | Navy |
| Empresas | Lapiceros personalizados para eventos y equipos. | `/empresas` | Azul |
| Librerías | Precio de fábrica por cajilla y fardo. | `/mayoreo` | Verde |
| Distribuidores | Lleva Bolik a tu municipio. | `/mayoreo#distribuidor` | Rojo |

### Catálogo destacado
- Título: **Encuentra lo que necesitas**
- Texto: Más de 150 útiles **(validar)** para la escuela, la oficina y la casa.
- Botón: Ver todo el catálogo

### Bolik Ultra
- Eyebrow: El favorito de Guatemala **(validar si se puede afirmar; alternativa: "Nuestro bolígrafo estrella")**
- Título: **Bolik Ultra**
- Texto: Bolígrafo hexagonal de punta mediana 1.0 mm con tinta de baja viscosidad: escribe suave y no se corre con el agua.
- Beneficios: Punta de última generación · Tapa ventilada · Resistente al agua y a la luz · Cuerpo hexagonal que no rueda
- Chips: Azul · PT00058 — Negro · PT00059 — Rojo · PT00060
- Botones: Ver ficha · Dónde comprar

### Bolik en tu escuela
- Título: **Bolik en tu escuela**
- Texto: Visitamos colegios con talleres de escritura, dibujo y creatividad. Tú pones las ganas; nosotros, los útiles.
- Botón: Lleva Bolik a tu escuela

### Mayoreo y empresas
- Librerías y distribuidores: **Compra directo de fábrica.** Precio por cajilla y fardo, ejecutivo por zona y preventa escolar. → Cotizar por mayor
- Empresas y universidades: **Tu logo, en manos de todos.** Bolígrafos personalizados para eventos, ferias y kits de bienvenida. → Cotizar personalizados

### Dónde comprar
- Título: **Bolik está cerca de ti**
- Texto: Encuéntranos en librerías, supermercados y cadenas de todo el país, o compra en línea.
- Selector: Elige tu departamento · Botón: Ver tiendas
- Subtítulo de los botones de tiendas: Compra en línea
- Botones: Comprar en Walmart · Comprar en La Torre · Ver todas las tiendas

### Kits escolares 2027
- Título: **Kits escolares 2027**
- Texto: Todo lo de la lista, en un solo paquete, por grado.
- Botón: Ver kits escolares

### Preguntas frecuentes
- Título: **Preguntas frecuentes**
- Botón: Ver todas las preguntas

### Historia
- Título: **60 años escribiendo con Guatemala**
- Botón: Conoce nuestra historia

### CTA final
- Título: **¿Compras por mayor?**
- Texto: Arma tu lista en minutos y recibe precio de fábrica en un día hábil.
- Botones: Armar mi cotización · Escribir por WhatsApp

## 3. Catálogo, categorías y ficha

| Lugar | Texto |
|---|---|
| `/productos` `h1` | Catálogo Bolik |
| Intro | Útiles escolares y de oficina fabricados en Guatemala. Filtra por uso o busca por código. |
| Filtros | Uso: Escolar · Oficina · Arte y manualidades · Promocional |
| Contador | {n} productos |
| Tarjeta, botón | Ver producto |
| Tarjeta, colores | Color: {color} · Colores: {a}, {b} y {c} (en minúscula; +{n} si no caben los puntos) |
| Tarjeta de categoría | 1 producto · {n} productos |
| Sin resultados con filtros | No hay productos con esos filtros. · Quitar filtros |
| Página de categoría, botones | Cotizar esta línea por mayor · Dónde comprar |
| Página de categoría, secciones | Preguntas frecuentes · Otras categorías |

Intros de categoría (2–3 frases, para SEO; el resto de cada intro lo completa el admin):

| Categoría | Intro |
|---|---|
| Bolígrafos | Bolígrafos y lapiceros Bolik de punta mediana y fina, fabricados en Guatemala. Para la escuela, la oficina y para personalizar con tu logo. |
| Lápices y lápices de colores | Lápices de grafito y de colores para dibujar, colorear y escribir desde preprimaria. |
| Crayones de cera | Crayones de cera de colores intensos, pensados para manos pequeñas. |
| Marcadores | Marcadores de pizarra, permanentes y fluorescentes para el aula y la oficina. |
| Pegamentos y silicón | Pegamento y silicón para tareas, manualidades y proyectos escolares. |
| Borradores y sacapuntas | Borradores y sacapuntas que acompañan todo el ciclo escolar. |
| Tijeras, reglas y geometría | Tijeras escolares, reglas y juegos de geometría para clase. |
| Artículos publicitarios | Bolígrafos y artículos con el logo de tu empresa o institución. |

> Las intros deben coincidir con lo que realmente se fabrica: **(validar cada categoría con el catálogo vigente)**.

### Ficha del Bolik Ultra (seed)

- `h1`: **Bolik Ultra**
- Tagline: Bolígrafo hexagonal de punta mediana 1.0 mm.
- Descripción: Bolígrafo fabricado con tintas elásticas para un deslizamiento suave en el papel. Su punta de níquel permite que la bola de carburo de tungsteno ruede mejor, trazo tras trazo.
- Datos clave (`keyFacts`):
  - Fabricado por Industrias Bolik, S.A. en Guatemala.
  - Bolígrafo de cuerpo hexagonal con punta mediana de 1.0 mm.
  - Tinta de baja viscosidad, resistente al agua y a la luz.
  - Colores: azul (PT00058), negro (PT00059) y rojo (PT00060).
  - Se vende en blister de 1, 3 y 5; cajilla de 12; fardo de 100 cajillas.
- Selector de color: Color: {color} · Código {sku}
- Selector de empaque: Presentación · Blister de 1 · Blister de 3 · Blister de 5 · Cajilla de 12 · Fardo (100 cajillas)
- Cantidad: ¿Cuántas {presentación} necesitas?
- Botones: **Agregar a mi cotización** · Preguntar por WhatsApp · Dónde comprar
- Sección medidas: Medidas y empaque
- Advertencia: Uso bajo supervisión de un adulto con niños menores de 3 años. Contiene partes pequeñas que pueden ser ingeridas o inhaladas. Evitar temperaturas superiores a 45 °C y la exposición directa al sol. Almacenar en un lugar seco y ventilado.
- Actualizado: Actualizado el {fecha}
- Relacionados: También te puede servir
- Interfaz de la ficha (BD-062): Datos clave del {producto} · Beneficios · Usos · Pestañas: Especificaciones · Medidas y empaque · Para distribuidores · Seguridad · Presentaciones · Códigos por color (Color · Código · Código de barras; «Por confirmar» si falta) · Total: {n} unidades · Cantidades sugeridas: Elegir {n} · Barra móvil: Agregar a cotización · WhatsApp · Cierre: el «CTA final» de la home (§2)
- Etiquetas de la ficha (BD-062): Migas de pan · Marca {marca} · Fotos del producto · Foto {n} de {total} · {Producto} {color}, sin foto todavía · Código de barras {código} (o «Código de barras por confirmar») · Medidas del {producto} en milímetros (Parte · Medida) · Medidas, peso y unidades de cada presentación (Presentación · Unidades · Contiene: {n} empaques · Medidas (largo × ancho × alto) · Peso) · Código SAP y código de barras de cada color del {producto} · Acciones del producto (barra móvil)
- Medidas, relacionados y dónde comprar (BD-063): Diagrama de medidas del {producto} · Elige una parte para ver su medida · Todas · Dónde comprar este producto (con el texto de «Dónde comprar» de §2) · Cadenas · Compra en línea · Comprar en {tienda} · Ver todas las tiendas · También te puede servir
- WhatsAppSheet: Escríbenos por WhatsApp · Vista previa del mensaje · Copiar · Abrir WhatsApp

## 4. Páginas por público

### `/escuelas`
- `h1`: **¡Aprender a escribir es una aventura!**
- Intro: Llevamos talleres de escritura, dibujo y creatividad a colegios y escuelas de Guatemala. Sin costo para la institución. *(validado por el usuario el 27 nov 2026, BD-105)*
- Cómo funciona: 1. Nos escribes · 2. Coordinamos la fecha · 3. Visitamos tu escuela · 4. Entregamos material para cada niño *(validado por el usuario el 27 nov 2026, BD-105)*
- Títulos de sección (BD-105): Cómo funciona · Actividades para escuelas · Preguntas frecuentes · Bolik en las escuelas (cifras, solo para el lector de pantalla) · Ver kits escolares (solo con kits activos, como en la home) · el botón del hero: Lleva Bolik a tu escuela
- Formulario, título: **Lleva Bolik a tu escuela**
- Campos: Nombre del colegio · Nivel (Preprimaria, Primaria, Básicos, Diversificado) · Alumnos aproximados · Departamento · Municipio · Tu nombre · Teléfono o correo · Mes preferido
- Botón: Enviar solicitud
- En el formulario (BD-076, aprobado el 24 nov 2026): «Teléfono o correo» son dos campos, Teléfono y Correo, con la ayuda «Déjanos al menos uno de los dos.» · Alumnos aproximados y Mes preferido llevan «(opcional)» · Mes preferido: los 12 meses, con «Elige un mes» · Botón cargando: Enviando tu solicitud…

### `/mayoreo`
- `h1`: **Compra Bolik por mayor, directo de fábrica**
- Beneficios: Precio por cajilla y por fardo · Un ejecutivo para tu zona *(publicado por decisión del usuario, 28 nov 2026, BD-106)* · Preventa para la temporada escolar · Cotización por WhatsApp
- Intro del hero (BD-106): el texto de la tarjeta de librerías de la home (§2), «Precio por cajilla y fardo, ejecutivo por zona y preventa escolar.» · Botones: Cotizar por mayor · Ser distribuidor
- Títulos de sección (BD-106): Beneficios de comprar por mayor (solo para el lector de pantalla) · Un ejecutivo para tu zona · Cómo cotizar · Presentaciones · Los más pedidos por librerías · Preguntas frecuentes · Botón de cada producto: Agregar a mi cotización
- Ejecutivos por zona (BD-106, de ejemplo, `sample_sales_executives`; no van a producción): Metropolitana, Central, Occidente, Oriente y Norte, con nombres inventados. Ventas define los reales.
- Pasos: 1. Agrega productos · 2. Envía tus datos · 3. Recibe tu precio en un día hábil
- Presentaciones: **Blíster** (1, 3 o 5 unidades, listo para colgar) · **Cajilla** (12 unidades) · **Fardo** (100 cajillas)
- Distribuidor, título: **Quiero ser distribuidor**
- Distribuidor, texto: ¿Tienes una librería, tienda o ruta de distribución? Cuéntanos de tu negocio.
- Campos: Nombre del negocio · Tipo (Librería, Tienda, Distribuidor, Otro) · NIT (opcional) · Departamento · Municipio · Tu nombre · Teléfono · Correo
- Botón: Enviar solicitud
- En el formulario (BD-076): teléfono y correo, al menos uno (la misma ayuda que en escuelas) · Botón cargando: Enviando tu solicitud…

### `/empresas`
- `h1`: **Bolígrafos personalizados con el logo de tu empresa**
- Intro: Para eventos, ferias, kits de bienvenida, universidades y campañas. Fabricados en Guatemala.
- Pasos: 1. Cotizas · 2. Nos envías tu logo · 3. Apruebas la muestra digital · 4. Producimos y entregamos
- Pedido mínimo: Pedido mínimo: {pedidoMinimo} unidades (`SiteSetting`)
- Pregunta del formulario: ¿Tienes tu logo listo? (Sí, en vector · Sí, en imagen · Todavía no) *(BD-107: en `/cotizacion`, opcional, solo con «Empresa» o «Colegio o universidad», decisión del usuario; en el correo a Ventas, la fila «Logo»)*
- Botón del hero y bajo el pedido mínimo (BD-107): **Cotizar personalizados** (el de la tarjeta de empresas de la home, §2)
- Títulos de sección (BD-107, los nombres de docs/06 §3.11): Usos · Productos personalizables · Cómo funciona · Preguntas frecuentes · Botón de cada producto: Agregar a mi cotización (agrega el pedido mínimo)
- Usos (BD-107, decisión del usuario): solo los títulos, Eventos · Ferias · Kits de bienvenida · Universidades, sin descripciones hasta que Mercadeo las escriba
- Pedido mínimo de ejemplo (BD-107, `sample_min_custom_order` = 500; no va a producción): Ventas define el real en el ajuste `min_custom_order` (se edita desde el admin con BD-121)

### `/kits-escolares`
- `h1`: **Kits escolares 2027**
- Intro: La lista completa del grado en un solo paquete.
- Botón por kit: Cotizar para mi colegio
- Sin kits publicados: **Próximamente.** Estamos preparando los kits del ciclo 2027.
- En cada kit (BD-108; las palabras de docs/06 §3.12): Precio sugerido: Q125.00 *(solo con `priceVisible`)* · Disponible en: *(sus librerías, «Librería Xela Centro (ejemplo), Quetzaltenango»)* · Niveles y contenido, los de la sección de la home (§2) · Toast al agregar: «1 kit de Kit Primaria Completa» (la plantilla de siempre; sin «Ver cotización», porque el botón ya abre la cotización)
- Meta: título «Kits escolares 2027 por grado» (docs/10 §1)

### `/nuestra-historia`
- `h1`: **60 años escribiendo con Guatemala**
- Intro: En junio de 1966 nació en Guatemala la Fábrica de Bolígrafos K-66. Hoy, como parte de Grupo K-66, seguimos fabricando en Villa Nueva los útiles con los que miles de guatemaltecos aprenden, trabajan y crean.
- Hitos: solo los verificados (`HistoryMilestone.isVerified`). 1966: Nace la Fábrica de Bolígrafos K-66. 2026: 60 años de Bolik. Los intermedios **(validar)**.
- Títulos de sección (BD-109): Nuestra historia (la línea de tiempo, solo para el lector de pantalla) · **Hecho en Guatemala** (docs/06) con el texto del capítulo Planta (§2) · Lista de pasos: Cómo se fabrica un Bolik (solo para el lector de pantalla) · CTA: **Ver productos** (decisión del usuario)
- Pasos de fabricación **de ejemplo** (BD-109, `sample_process_steps`; no van a producción, Mercadeo escribe los reales en el ajuste `process_steps`): **(ejemplo)** Materia prima: «Recibimos resinas, tintas y pigmentos, y revisamos cada lote antes de producir.» · Moldeado: «En Villa Nueva inyectamos los cuerpos y capuchones de cada bolígrafo.» · Ensamble y tinta: «Armamos cada pieza, cargamos la tinta y probamos que escriba parejo.» · Empaque: «Empacamos en blíster, cajilla y fardo, listos para la librería o el aula.»
- Meta: título «60 años de historia Bolik» (docs/10 §1)

### `/donde-comprar`
- `h1`: **Dónde comprar Bolik**
- Intro: Encuentra librerías, supermercados y cadenas con productos Bolik en tu departamento.
- Botón de ubicación: Usar mi ubicación
- Lista: {n} tiendas en {departamento}
- Tarjeta de tienda: Cómo llegar · Llamar · Comprar en línea (solo si la tienda tiene tienda en línea https)
- Tipo de tienda: Cadena · Librería · Distribuidor
- Tienda sin verificar por Ventas: Datos por confirmar (sin dirección; «Cómo llegar» busca por nombre y municipio)
- Lector de pantalla: «Cómo llegar a {tienda} (se abre en otra pestaña)», «Llamar a {tienda}», «Comprar en línea en {tienda}»
- En línea: Compra en línea en Walmart Guatemala y La Torre.
- Filtros (BD-080, aprobado el 26 nov 2026): Departamento · Todos los departamentos · Ver tiendas (solo sin JavaScript) · Buscar tienda por nombre
- Conteo: {n} tiendas en {departamento} (1 tienda en {departamento}); con todos los departamentos, {n} tiendas
- Mapa (BD-081, aprobado el 27 nov 2026): Ver mapa (móvil) · Mapa de tiendas (título; en escritorio solo para el lector de pantalla) · Cargando mapa… · Pin: «{departamento}: {n} tiendas» (1 tienda) · Zoom: Acercar · Alejar · Atribución: © OpenStreetMap
- Mapa que no cargó: No pudimos cargar el mapa. La lista de tiendas sigue disponible.
- Ubicación: Buscando tiendas cerca de ti… · Encontramos {n} tiendas cerca (1 tienda) · Permiso denegado o error: No pasa nada · Elige tu departamento en la lista para ver las tiendas. · A más de 150 km: No encontramos tiendas cerca de ti · Elige tu departamento en la lista para ver las tiendas.
- Sin resultados: No encontramos tiendas con ese nombre. Prueba con otro o elige «Todos los departamentos». · Quitar filtros
- Departamento sin tiendas (de §5): Aún no tenemos tiendas registradas en {departamento} · Escríbenos y te decimos dónde conseguir Bolik, o conviértete en distribuidor.
- Compra en línea, botones: Comprar en {tienda} (como en la ficha y la home)
- Enlaces por departamento: Busca por departamento
- Distribuidores (docs/06 §3.7): ¿Tienes una librería? Vende Bolik → `/mayoreo#distribuidor`
- `/donde-comprar/[dep]` `h1`: Dónde comprar Bolik en {departamento} (Guatemala: «Dónde comprar Bolik en el departamento de Guatemala», BD-082)
- `/donde-comprar/[dep]` (BD-082, aprobado el 27 nov 2026): Departamentos cercanos · Ver todas las tiendas · ¿No hay tienda cerca? Sé distribuidor Bolik → `/mayoreo#distribuidor` · Conteo: {n} tiendas en {departamento}

### `/preguntas-frecuentes`
- `h1`: **Preguntas frecuentes** · Entrada: la descripción de §6
- Temas (los grupos de §7, BD-110): Productos · Dónde comprar · Mayoreo · Empresas · Escuelas · General (al final, decisión del usuario) · Índice de temas: Temas (solo para el lector de pantalla)
- Buscador (BD-110, aprobado el 30 nov 2026): Busca en las preguntas · Sin resultados: **No encontramos «{texto}»** Prueba con otra palabra o revisa los grupos. · Conteo (solo para el lector de pantalla, con una búsqueda escrita): 1 pregunta · {n} preguntas
- Cierre (BD-110, decisión del usuario): **¿No encontraste tu respuesta?** · Botones: Armar mi cotización · Escribir por WhatsApp (los del CTA final de la home) · Escríbenos un mensaje → `/contacto` (BD-111, decisión del usuario)
- Meta: título «Preguntas frecuentes» (docs/10 §1)

### `/contacto`
- `h1`: **Hablemos**
- Accesos: ¿Quieres cotizar? → Armar cotización · ¿Eres un colegio? → Bolik en tu escuela
- Entrada: la descripción de §6 · Títulos de sección (BD-111, decisión del usuario): **Escríbenos** (formulario) · **Visítanos** (dirección, teléfono, horario y mapa) · Botones: Cómo llegar (Google Maps, el de las tarjetas de tienda) · Escribir por WhatsApp
- Meta: título «Contacto» (el nombre del pie)
- Asuntos: Información de productos · Cotización · Escuelas · Distribución · Otro
- Formulario (BD-076, aprobado el 24 nov 2026): Asunto («Elige un asunto») · Tu nombre · Teléfono · Correo (al menos uno) · Mensaje · Botón: **Enviar mensaje** (cargando: Enviando tu mensaje…)

### `/cotizacion`
- `h1`: **Mi cotización**
- Tipo de cliente: Librería o tienda · Empresa · Colegio o universidad · Otro
- Campos: Nombre de la institución (opcional para "Otro") · Tu nombre · Teléfono · Correo (al menos uno de los dos) · Departamento · Municipio · Notas ("¿Algo que debamos saber? Fechas, colores, entregas…")
- Botón: **Enviar cotización**
- Nota bajo el botón: No es una compra. Un ejecutivo te enviará precio y disponibilidad.

### `/cotizacion/enviada/[folio]`
- `h1`: **¡Recibimos tu cotización!**
- Texto: Tu número de seguimiento es **{folio}**. Un ejecutivo de {departamento} te contactará en un día hábil. *(Si el departamento ya no existe: «Un ejecutivo de ventas…», como el diálogo.)*
- Descripción (meta): Recibimos tu solicitud de cotización. Un ejecutivo de ventas te contactará en un día hábil con precios y disponibilidad. *(Del acuse, sin el folio.)* El título repite el h1.
- Botones: Escribir por WhatsApp con mi folio · Seguir viendo productos
- Migas: Inicio › Mi cotización › Enviada · Título de la lista: Productos de tu cotización
- Folio de otro navegador o inventado (BD-075, aprobado por el usuario): `h1` **Consulta tu cotización** · Texto: Por seguridad, el resumen solo se ve en el navegador desde donde la enviaste. Si necesitas ayuda con tu folio, escríbenos por WhatsApp. *(Sin número de WhatsApp, sin la segunda frase.)* Mismos botones, con el mensaje general de WhatsApp.

### 404 y 500
- 404: **Esta página se borró como lápiz.** Puede que la dirección haya cambiado. Busca un producto o vuelve al inicio. *(Con el buscador en la página desde BD-066.)*
- 500: **Algo salió mal de nuestro lado.** Ya lo estamos revisando. Intenta de nuevo o escríbenos por WhatsApp. *(Sin número de WhatsApp: «Inténtalo de nuevo en un momento o llámanos».)*

<a id="microcopy"></a>
## 5. Microcopy

La fuente única de toasts y diálogos es `src/content/feedback.ts` (starter). Esta tabla resume las reglas y los textos de interfaz que no son feedback.

| Situación | Texto |
|---|---|
| Botón cargando | Enviando… / Guardando… / Buscando… |
| Campo obligatorio | Este dato es necesario |
| Teléfono inválido | Escribe un teléfono de 8 dígitos, por ejemplo 5555 1234 |
| Correo inválido | Revisa tu correo, por ejemplo nombre@correo.com |
| Teléfono o correo | Déjanos al menos un teléfono o un correo |
| Cantidad mínima | La cantidad mínima es 1 |
| Cantidad máxima | Para más de 9,999, escríbenos por WhatsApp |
| NIT | Escribe tu NIT o "CF" |
| Número entero (alumnos aproximados, BD-076) | Escribe un número entre 1 y {max} |
| Solicitud que no se pudo enviar (BD-076) | No pudimos enviar tu solicitud · Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp. (sin número: «Revisa tu conexión e inténtalo de nuevo.») · Intentar de nuevo · Escribir por WhatsApp |
| Mensaje de contacto que no se pudo enviar (BD-076) | No pudimos enviar tu mensaje · el mismo texto y los mismos botones |
| Texto muy largo | Usa como máximo {max} caracteres |
| Cantidad, botones (lector de pantalla) | Quitar uno · Agregar uno |
| Teléfono, prefijo (lector de pantalla) | Código de país +502, Guatemala |
| Sin JavaScript (formularios) | Para enviar este formulario activa JavaScript o escríbenos por WhatsApp al {numero}. |
| Buscador vacío | Escribe al menos 2 letras |
| Buscador, sugerencias | Prueba con: Bolik Ultra · crayones · marcador de pizarra |
| Mapa cargando | Cargando mapa… |
| Imagen sin cargar (`alt`) | {Producto} {color}, vista {n} |
| Volver arriba | Volver arriba |
| Deshacer | Deshacer |
| Cerrar diálogo | Cerrar |
| Admin, tabla vacía | Todavía no hay {elementos}. |
| Admin, sin resultados | No encontramos {elementos} con esos filtros. |
| Admin, login: título y h1 | Panel de Bolik |
| Admin, login: campos y botón | Correo · Contraseña · Entrar |
| Admin, login: datos incorrectos | El correo o la contraseña no coinciden |
| Admin, login: demasiados intentos (cuenta bloqueada o límite por IP, BD-077) | Demasiados intentos fallidos · Por seguridad, espera 15 minutos antes de volver a intentarlo. Si olvidaste tu contraseña, pide a un administrador que la restablezca. |
| Admin, login: sin base de datos | El panel no está disponible en este momento. Inténtalo más tarde. |
| Admin, sin permiso | No tienes permiso para esa sección |
| Admin, inicio provisional (BD-114) | Hola, {nombre} · Cerrar sesión |
| Admin, al cerrar sesión | Cerraste sesión |

## 6. Metadatos

Los títulos están en doc 10 §1. Descripciones por defecto (140–160 caracteres; editables en el admin):

| Página | Meta description |
|---|---|
| `/` | Útiles escolares y de oficina fabricados en Guatemala desde 1966. Encuentra dónde comprar Bolik, cotiza por mayor o lleva Bolik a tu escuela. |
| `/productos` | Catálogo completo de Bolik: bolígrafos, lápices, crayones, marcadores y más, hechos en Guatemala. Filtra por uso y cotiza por mayor. |
| `/productos/boligrafos` | Bolígrafos y lapiceros Bolik hechos en Guatemala: Bolik Ultra y más. Mira colores y presentaciones, encuentra dónde comprar o cotiza por mayor. |
| `/productos/boligrafos/bolik-ultra` | Bolik Ultra: bolígrafo hexagonal de punta mediana 1.0 mm, tinta resistente al agua. Azul, negro y rojo. Encuentra dónde comprar o cotiza. |
| `/donde-comprar` | Encuentra librerías, supermercados y cadenas con productos Bolik en tu departamento, o compra en línea en Walmart y La Torre. |
| `/donde-comprar/[dep]` | Tiendas y librerías con productos Bolik en {departamento}: direcciones, teléfonos y cómo llegar. Útiles escolares hechos en Guatemala. |
| `/mayoreo` | Compra lapiceros y útiles escolares Bolik por mayor, directo de fábrica: precio por cajilla y fardo. Cotiza en minutos o hazte distribuidor. |
| `/empresas` | Lapiceros personalizados con el logo de tu empresa o universidad, fabricados en Guatemala por Bolik. Cotiza tu pedido para eventos y ferias. |
| `/escuelas` | Bolik en tu escuela: talleres de escritura, dibujo y creatividad para colegios de Guatemala. Solicita una visita para tus alumnos. |
| `/kits-escolares` | Kits escolares Bolik 2027 por grado: la lista completa en un solo paquete. Cotiza para tu colegio o encuentra dónde comprar. |
| `/nuestra-historia` | Desde 1966, Bolik fabrica en Guatemala los útiles con los que miles aprenden y trabajan. Conoce la historia de la Fábrica de Bolígrafos K-66. |
| `/preguntas-frecuentes` | Respuestas sobre productos Bolik, dónde comprar, compras por mayor, personalizados y visitas a escuelas. |
| `/contacto` | Contacta a Bolik: teléfono, WhatsApp y dirección de la planta en Villa Nueva, Guatemala. Escríbenos para cotizaciones e información. |

Texto alternativo de la imagen OG por defecto: "Bolik, útiles escolares y de oficina hechos en Guatemala".

## 7. Preguntas frecuentes (seed)

Primera oración = respuesta directa (doc 11 §5). Las marcadas **(validar)** no se publican hasta confirmarse. El «Grupo» es el tema de cada pregunta (`Faq.topic`, BD-110): su grupo en `/preguntas-frecuentes`.

| Grupo | Pregunta | Respuesta |
|---|---|---|
| Productos | ¿Dónde se fabrican los productos Bolik? | En Guatemala. Bolik fabrica y empaca sus productos en su planta de San José Villa Nueva desde 1966. |
| Productos | ¿Qué punta tiene el Bolik Ultra? | Punta mediana de 1.0 mm. Es de níquel con bola de carburo de tungsteno, y su tinta de baja viscosidad resiste el agua y la luz. |
| Productos | ¿En qué colores viene el Bolik Ultra? | Azul (código PT00058), negro (PT00059) y rojo (PT00060). |
| Productos | ¿Cuántos bolígrafos trae una cajilla? | 12 unidades. Un fardo trae 100 cajillas, es decir, 1,200 bolígrafos. |
| Dónde comprar | ¿Dónde compro productos Bolik? | En librerías, supermercados y cadenas de Guatemala; en línea, en Walmart Guatemala y La Torre. Busca tu departamento en la página Dónde comprar. |
| Dónde comprar | ¿Venden en El Salvador? | **(validar)** |
| Mayoreo | ¿Puedo comprar directo de fábrica? | Sí, para compras por mayor. Arma tu cotización en el sitio y un ejecutivo te enviará precio y disponibilidad en un día hábil. |
| Mayoreo | ¿Cuál es la compra mínima por mayor? | **(validar)** · De ejemplo (BD-106, `sample`, no va a producción): «Desde 10 cajillas, que puedes combinar entre productos y colores. Para precio por fardo, cotiza fardos completos.» |
| Mayoreo | ¿Cómo me hago distribuidor de Bolik? | Llena la solicitud en la página Mayoreo. Te responderemos en un máximo de 5 días hábiles. |
| Empresas | ¿Hacen lapiceros personalizados con logo? | Sí. Personalizamos bolígrafos para empresas, universidades y eventos; el pedido mínimo es de {pedidoMinimo} unidades. *(BD-107: publicada; {pedidoMinimo} sale del ajuste `min_custom_order` y, sin él, la pregunta no se muestra)* |
| Empresas | ¿Cuánto tarda un pedido personalizado? | **(validar)** |
| Escuelas | ¿Bolik visita escuelas? | Sí. Bolik en tu escuela lleva talleres de escritura y creatividad a colegios; solicita la visita desde la página Escuelas. |
| Escuelas | ¿La visita tiene costo? | No. La visita no tiene costo para la institución. *(validado por el usuario el 28 nov 2026, BD-105)* |
| Escuelas (ejemplo, `sample`, BD-105) | ¿Qué niveles pueden recibir la visita? · ¿Con cuánta anticipación debo pedir la visita? · ¿Cuánto dura un taller? | Textos de ejemplo para la demo (`faqs.json`); no van a producción. Mercadeo escribe los propios. |
| General | ¿Desde cuándo existe Bolik? | Desde junio de 1966, cuando nació en Guatemala la Fábrica de Bolígrafos K-66, hoy parte de Grupo K-66. |
| General | ¿El sitio vende en línea? | No. En el sitio puedes ver el catálogo, encontrar dónde comprar y pedir cotizaciones por mayor; para comprar en línea, usa Walmart Guatemala o La Torre. |

## 8. Correos

### Interno (a Ventas)
- Asunto: `Nueva cotización {folio} · {tipoCliente} · {departamento}`
- Cuerpo: Datos del cliente (nombre, institución, teléfono, correo, departamento, municipio), tabla de líneas (producto, color, código, presentación, cantidad), notas, origen (UTM y página), botón **Abrir en el admin**.

### Acuse (al cliente)
- Asunto: `Recibimos tu cotización {folio}`
- Cuerpo:
  > Hola, {nombre}:
  >
  > Recibimos tu solicitud de cotización **{folio}**. Un ejecutivo de ventas te contactará en un día hábil con precios y disponibilidad.
  >
  > Esto es lo que pediste: {tabla de líneas}
  >
  > ¿Necesitas algo antes? Escríbenos por WhatsApp al {numero} y menciona tu folio.
  >
  > Gracias por preferir Bolik, hecho en Guatemala desde 1966.

Escuelas y distribuidores siguen el mismo patrón con sus folios (`ESC`, `DIS`) y los plazos de `feedback.ts`. Textos aprobados el 24 nov 2026 (BD-076, `src/content/mail.ts`):

### Solicitudes (escuelas, distribuidores y contacto)
- Interno, escuelas (a `MAIL_SCHOOLS_TO` o, sin ella, `MAIL_SALES_TO`): asunto `Nueva solicitud de visita {folio} · {colegio} · {departamento}`.
- Interno, distribuidores (a `MAIL_DISTRIBUTORS_TO` o `MAIL_SALES_TO`): asunto `Nueva solicitud de distribuidor {folio} · {tipo} · {departamento}`.
- Interno, contacto (a `MAIL_SALES_TO`): asunto `Nuevo mensaje de contacto · {asunto}`.
- Cuerpo de los internos: «Recibida el {fecha} desde bolik66.com.», **Datos de la solicitud** (cada campo con su etiqueta), el mensaje en contacto, **Abrir en el admin** y el pie «Correo automático de bolik66.com.», con «Responder este correo le escribe al cliente.» solo si el visitante dejó correo.
- Acuse, escuelas: asunto `Recibimos tu solicitud de visita {folio}`.
  > Hola, {nombre}:
  >
  > Recibimos tu solicitud de visita **{folio}** para {colegio}. Te llamaremos en los próximos 3 días hábiles para agendar la visita.
  >
  > ¿Necesitas algo antes? Escríbenos por WhatsApp al {numero} y menciona tu folio.
  >
  > Gracias por preferir Bolik, hecho en Guatemala desde 1966.
- Acuse, distribuidores: asunto `Recibimos tu solicitud de distribuidor {folio}`, con «Recibimos tu solicitud de distribuidor **{folio}**. Está en revisión: te responderemos en un máximo de 5 días hábiles.» y el mismo saludo, WhatsApp y cierre.
- Contacto no lleva acuse (sin folio; así nadie usa el formulario para mandar correos a terceros). Un nombre o un colegio con forma de enlace no se repite en el acuse («Hola:», «para tu escuela»).

## 9. Publicaciones de lanzamiento

Textos listos para quien maneje las redes. Todos los enlaces llevan UTM: `?utm_source={red}&utm_medium=social&utm_campaign=lanzamiento_web_2027`.

### Facebook
**Post 1 · Lanzamiento**
> Estrenamos casa en internet. 🖊️
> En **bolik66.com** ya puedes ver todo nuestro catálogo, encontrar la librería más cercana en tu departamento y, si tienes negocio, cotizar por mayor en minutos.
> 60 años escribiendo con Guatemala, ahora también desde tu teléfono.
> 👉 bolik66.com

**Post 2 · Dónde comprar**
> ¿Dónde consigo Bolik en Xela, Cobán o Zacapa? 📍
> Entra a bolik66.com/donde-comprar, elige tu departamento y listo: tiendas, direcciones y cómo llegar.

### Instagram
**Carrusel (5 láminas)**
1. Nuevo bolik66.com
2. Todo el catálogo en tu teléfono
3. Encuentra tu librería más cercana
4. ¿Tienes negocio? Cotiza por mayor
5. Link en bio

Texto:
> Nuevo bolik66.com ✏️ Catálogo completo, tiendas cerca de ti y cotizaciones por mayor. Hecho en Guatemala desde 1966.
> #Bolik #HechoEnGuatemala #RegresoAClases #ÚtilesEscolares #Guatemala

**Reel (15 s)**
> Gancho: "¿Sabías que tu lapicero favorito se fabrica en Villa Nueva?" → tomas de la planta → pantalla del sitio en un teléfono → "Encuéntralo en bolik66.com".

### LinkedIn
> Bolik estrena sitio web.
> Después de 60 años fabricando útiles escolares y de oficina en Guatemala, lanzamos **bolik66.com**: catálogo con fichas técnicas, localizador de puntos de venta y cotizaciones en línea para librerías, distribuidores, empresas e instituciones educativas.
> Si tu empresa necesita bolígrafos personalizados o tu librería quiere comprar directo de fábrica, empieza aquí: bolik66.com/mayoreo
> #HechoEnGuatemala #Manufactura #Educación

### TikTok (guion de 20 s)
> 0–3 s: "POV: buscas útiles para el regreso a clases y no sabes dónde."
> 3–12 s: Pantalla del teléfono: bolik66.com → Dónde comprar → elegir departamento → aparece la tienda.
> 12–18 s: "Y si tienes librería, cotizas por mayor desde aquí."
> 18–20 s: Logo + "bolik66.com".
> Texto: Regreso a clases resuelto ✏️ #RegresoAClases #Guatemala #Bolik

### WhatsApp (difusión a clientes)
> Hola 👋 Te saluda Bolik.
> Estrenamos sitio web: ahora puedes armar tu cotización por mayor en minutos y recibir precio en un día hábil.
> 👉 bolik66.com/mayoreo
> Si tienes dudas, responde a este mensaje.

### Estado / historias (texto corto)
> Nuevo bolik66.com ✏️ Encuentra Bolik cerca de ti.

## 10. Mensajes de WhatsApp (BD-067)

Prellenados según dónde está el visitante (`content/whatsapp.ts`). Llevan lo que Ventas necesita para no volver a preguntar, sin datos personales.

| Contexto | Mensaje |
|---|---|
| General (flotante, menú, cierre de la home) | Hola, Bolik. Quiero información sobre sus productos y precios por mayor. |
| Ficha de producto | Hola, Bolik. Me interesa {producto} {color} ({SKU}), {presentación} × {cantidad}. ¿Me pueden dar precio y disponibilidad? {URL de la ficha} |
| Cotización sin enviar | Hola, Bolik. Quiero cotizar: • {producto} ({SKU}), {presentación} × {cantidad} … (hasta 10; «y N productos más») ¿Me pueden dar precio y disponibilidad? |
| Cotización enviada | Hola, Bolik. Envié la cotización {folio}. ¿Me pueden ayudar con el seguimiento? |
