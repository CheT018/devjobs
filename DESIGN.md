---
name: DevJobs
description: Sistema visual editorial-técnico para un portal de empleo de ingeniería de software en tema oscuro y claro.
colors:
  obsidian-ground: "#0c1017"
  obsidian-surface: "#131923"
  obsidian-elevated: "#171f2c"
  obsidian-hover: "#1c2636"
  obsidian-recessed: "#101620"
  obsidian-ink-primary: "#f3f6fa"
  obsidian-ink-secondary: "#c2cddb"
  obsidian-ink-muted: "#8d9cb0"
  obsidian-field-border: "#64768f"
  obsidian-button-bg: "#232f40"
  obsidian-button-hover: "#2e3d52"
  signal-cobalt-dark: "#3898ff"
  signal-cobalt-fill-dark: "#0d66d0"
  signal-cobalt-hover-dark: "#0a53ab"
  signal-cobalt-ink-dark: "#6cb4ff"
  emerald-dark: "#16824b"
  rose-dark: "#fb7185"
  paper-ground: "#f4f5f7"
  paper-surface: "#ffffff"
  paper-hover: "#f8fafc"
  paper-ink-primary: "#111827"
  paper-ink-secondary: "#334155"
  paper-ink-muted: "#526071"
  paper-field-border: "#738296"
  paper-button-bg: "#e6ebf2"
  paper-button-hover: "#d7e0ec"
  editorial-cobalt-light: "#0b5ed7"
  editorial-cobalt-hover-light: "#084bb0"
  emerald-light: "#166534"
  crimson-light: "#be123c"
  pure-white: "#ffffff"
typography:
  display:
    fontFamily: "'Bricolage Grotesque', 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "'Bricolage Grotesque', 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "clamp(1.625rem, 3vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.16
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Bricolage Grotesque', 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  subtitle:
    fontFamily: "'Bricolage Grotesque', 'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  label:
    fontFamily: "'IBM Plex Sans', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  mono:
    fontFamily: "'IBM Plex Mono', ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.signal-cobalt-fill-dark}"
    textColor: "{colors.pure-white}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.signal-cobalt-hover-dark}"
  button-applied:
    backgroundColor: "{colors.emerald-dark}"
    textColor: "{colors.pure-white}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  input-search:
    backgroundColor: "{colors.obsidian-recessed}"
    textColor: "{colors.obsidian-ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "6px 6px 6px 14px"
  tag-tech:
    backgroundColor: "{colors.obsidian-hover}"
    textColor: "{colors.obsidian-ink-secondary}"
    typography: "{typography.mono}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  card-ledger:
    backgroundColor: "{colors.obsidian-surface}"
    textColor: "{colors.obsidian-ink-primary}"
    rounded: "{rounded.xl}"
    padding: "24px 32px"
---

# Design System: DevJobs

## Overview

**Creative North Star: "El Índice Editorial-Técnico" (The Technical Ledger)**

DevJobs adopta la claridad de un directorio editorial de ingeniería: jerarquía tipográfica nítida, contraste de tinta y papel en tema claro, obsidiana grafito serena en tema oscuro, filetes divisorios precisos y un único color de acento reservado para acciones decisivas y señales activas. La interfaz prioriza la lectura rápida de ofertas técnicas, el filtrado sin fricción y la trazabilidad del estado en la URL frente a cualquier ornamento superfluo.

Tanto en escritorio como en móvil de 360 px, la densidad está calibrada para que un desarrollador o evaluador técnico escanee título, empresa, ubicación, nivel, modalidad y stack en un vistazo. El tema oscuro es el entorno de trabajo habitual, pero el sistema respeta `prefers-color-scheme: light` cuando no existe una preferencia guardada en `localStorage` y mantiene paridad estricta de contraste WCAG AA en ambos modos.

Se descartan explícitamente los recursos visuales genéricos de plantilla de curso: cabeceras con fotografías de stock traslúcidas, grillas de tres tarjetas simétricas de icono más texto como relleno de portada, elevación invertida en tema claro (tarjetas más oscuras que el lienzo) y etiquetas con identificadores sin formatear.

**Key Characteristics:**
- Tipografía expresiva para titulares (`Bricolage Grotesque`) emparejada con prosa técnica legible (`IBM Plex Sans`) y monoespaciado funcional (`IBM Plex Mono`).
- Elevación positiva coherente en los dos temas: en claro las superficies suben hacia blanco puro sobre papel mineral; en oscuro las capas ascienden desde obsidiana profunda hacia pizarra elevada.
- Contraste verificado ≥ 4.5:1 para todo texto y ≥ 3:1 para límites de controles, bordes interactivos, estados de éxito e indicadores de carga.
- Iconografía homogénea en trazo lineal Tabler de `24×24` y grosor `2px`.

## Colors

Una paleta sobria de tinta y pizarra con un único acento cobalto técnico, acompañada de verde esmeralda para candidaturas confirmadas y carmesí para favoritos.

### Primary
- **Signal Cobalt (oscuro)** (`signal-cobalt-dark` / `signal-cobalt-fill-dark` / `signal-cobalt-ink-dark`): reservado para la acción principal (Buscar, Aplicar), filtros activos, página actual en paginación y enlaces técnicos interactivos.
- **Editorial Cobalt (claro)** (`editorial-cobalt-light` / `editorial-cobalt-hover-light`): homólogo de alto contraste sobre superficies claras (`≥ 5.8:1` con texto blanco en botones y `≥ 7.9:1` en tinta de acento).

### Secondary
- **Forest Emerald** (`emerald-dark` en oscuro, `emerald-light` en claro): comunica únicamente el estado «Aplicado» en candidaturas confirmadas, con contraste garantizado tanto frente a su texto blanco (`≥ 4.8:1`) como frente a la tarjeta que lo contiene (`≥ 3.4:1`).
- **Signal Rose / Editorial Crimson** (`rose-dark` en oscuro, `crimson-light` en claro): reservado exclusivamente para el estado activo del botón de favoritos.

### Neutral
- **Escala oscura (Obsidian Ledger):** fondo `obsidian-ground`, contenedor de listados `obsidian-surface`, tarjetas/paneles elevados `obsidian-elevated`, campos rehundidos `obsidian-recessed`, tintas `obsidian-ink-primary` / `obsidian-ink-secondary` / `obsidian-ink-muted` y bordes interactivos `obsidian-field-border` (`≥ 3.5:1` sobre cualquier superficie oscura).
- **Escala clara (Archival Paper):** lienzo `paper-ground`, superficies y tarjetas elevadas en `paper-surface` (blanco puro con elevación real sobre el papel), tintas `paper-ink-primary` / `paper-ink-secondary` / `paper-ink-muted` y bordes interactivos `paper-field-border` (`≥ 3.5:1` sobre lienzo y tarjeta).

### Named Rules
**The One Signal Rule.** El azul cobalto representa acción primaria o criterio activo y no debe cubrir más del 10 % de la pantalla. En `/search`, el énfasis cobalto se concentra en una única superficie (los chips de filtros activos removibles), mientras que los selectores mantienen tinta y borde neutros reforzados y las etiquetas coincidentes en las tarjetas usan un marcador circular cobalto discreto sin relleno repetido.

**The Positive Elevation Rule.** En ambos temas, una superficie interactiva o contenedor elevado siempre tiene mayor luminosidad que el lienzo de fondo. Nunca se colocan tarjetas más oscuras que el fondo en tema claro.

**The Accessible Boundary Rule.** Todo campo de texto, selector, botón secundario y pista de carga mantiene un contraste mínimo de 3:1 contra su superficie adyacente (WCAG 1.4.11).

## Typography

**Display Font:** `Bricolage Grotesque` (fallback `'IBM Plex Sans', system-ui, sans-serif`)
**Body Font:** `IBM Plex Sans` (fallback `system-ui, sans-serif`)
**Label/Mono Font:** `IBM Plex Mono` (fallback `ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace`)

**Character:** `Bricolage Grotesque` aporta autoridad editorial y carácter técnico en titulares y marca; `IBM Plex Sans` garantiza lectura descansada en fichas largas en español (tildes, eñes y signos de apertura nítidos); `IBM Plex Mono` queda estrictamente reservada a tecnología, código en Markdown y contadores tabulares.

### Hierarchy
- **Display** (`700`, `clamp(2.25rem, 5vw, 3.5rem)`, `1.08`, `-0.03em`): titular principal de portada (`/`) y estados destacados de página completa.
- **Headline** (`700`, `clamp(1.625rem, 3vw, 2.25rem)`, `1.16`, `-0.025em`): `<h1>` de buscador, detalle de oferta y «Guardados».
- **Title** (`600–700`, `1.25rem`, `1.3`, `-0.015em`): encabezados de sección (`<h2>`) y títulos destacados de bloques.
- **Subtitle** (`600`, `1.125rem`, `1.3`, `-0.015em`): títulos de ofertas en tarjetas (`<h3>`), encabezados compactos y metadatos principales del detalle.
- **Body** (`400`, `1rem`, `1.65`): resúmenes de oferta, descripciones y contenido Markdown (medida acotada a `35rem` en detalle y `56ch` en listados ≈ 65–72 caracteres por línea, con `text-wrap: pretty` en `<p>` y `<li>`).
- **Label** (`500–600`, `0.875rem`, `1.4`): controles de navegación, botones, filtros, metadatos de empresa/ubicación y avisos de estado.
- **Mono** (`400–500`, `0.75rem`, `1.4`): etiquetas de tecnología formateadas (`React`, `Node.js`, `TypeScript`), código inline y cifras tabulares (`font-variant-numeric: tabular-nums`).

### Named Rules
**The Honest Hierarchy Rule.** `<h1>` es siempre el texto más prominente de la vista; ningún `<h2>` de sección puede superarlo en tamaño ni peso visual.

**The Functional Mono Rule.** La fuente monoespaciada identifica exclusivamente tecnologías, fragmentos de código y datos numéricos; nunca se utiliza como adorno sobre párrafos o subtítulos.

## Layout

El sistema combina dos anchos máximos según la tarea de la vista:
- **Contenedor de catálogo y navegación:** `1280px` (`80rem`) con margen lateral adaptable (`1rem` en móvil, `1.5rem–2rem` en escritorio).
- **Columna de lectura editorial (Detalle de oferta):** medida fija de lectura `35rem` acompañada en escritorio (`>= 1024px`) por una ficha resumen sticky de `18rem` (empresa, ubicación, modalidad, nivel, acciones y nota de guardado local) separada por `3rem`. En `< 1024px` las acciones pasan a una barra inferior sticky compacta accesible al pulgar con `env(safe-area-inset-bottom)`.

El lienzo principal usa estructura flex vertical completa (`#root` y `main` con `flex: 1`) para garantizar pie de página pegado al borde inferior en vistas cortas como «Guardados» vacío o la página de ruta no encontrada.

La barra de filtros en `/search` se organiza en cuadrícula de 2 columnas en `< 640px` para evitar desbordamientos en 360 px y pasa a fila horizontal flexible a partir de `640px`, acompañada de una tira de criterios activos removibles. En la portada (`/`), la composición editorial en dos columnas reúne buscador, accesos rápidos agrupados e índice vivo del catálogo junto a una muestra real de ofertas por encima del pliegue en `1280×800`, cerrada por una banda horizontal con filetes divisorios reales en lugar de tarjetas clónicas.

## Elevation & Depth

La profundidad combina capas tonales con sombras discretas de desplazamiento vertical y desenfoque suave (sin halos de color sin desplazamiento ni sombras rígidas).

- **Nivel 0 (Lienzo):** `obsidian-ground` / `paper-ground`, plano con una luz ambiental mínima en la zona superior.
- **Nivel 1 (Contenedor de catálogo / Tarjeta):** `obsidian-surface` / `paper-surface` con borde hairline de `1px` y sombra estructural suave (`0 1px 2px` + `0 6px 18px -12px`).
- **Nivel 2 (Cabecera sticky, barra de búsqueda principal, panel lateral de detalle):** superficie elevada con borde definido y sombra sutil al hacer scroll.
- **Nivel 3 (Aviso flotante `UndoToast`):** `obsidian-elevated` / `paper-surface` con borde interactivo y sombra pronunciada (`0 12px 28px -8px`) para separarse limpiamente del contenido.

### Named Rules
**The Subtle Lift Rule.** Las tarjetas del listado permanecen planas dentro de su contenedor común; al pasar un puntero fino (`@media (hover: hover) and (pointer: fine)`) responden con un cambio tonal suave de superficie y acento en el título, nunca con saltos de layout.

## Shapes

Geometría sobria y consistente inspirada en papelería técnica:
- **Contenedores mayores (listado, bloques de portada):** radio amplio (`16px` / `1rem`).
- **Barras de búsqueda, paneles laterales y avisos flotantes:** radio medio-alto (`12px` / `0.75rem`).
- **Botones, selectores y navegación:** radio estándar (`8px` / `0.5rem`), con botones interiores anidados calculados por diferencia de relleno (`6px` / `0.375rem`).
- **Etiquetas de tecnología y nivel/modalidad:** radio compacto (`4px` / `0.25rem` o `6px` / `0.375rem`) que las distingue visualmente de los botones de acción.
- **Accesos rápidos de portada y contadores:** cápsulas limpias (`9999px`) con altura táctil cómoda.

## Components

### Buttons
Botones táctiles con altura mínima accesible (`2.75rem` en controles interactivos), tipografía clara y escala sutil al pulsar (`scale(0.98)` desactivada bajo `prefers-reduced-motion`).
- **Primary:** fondo cobalto (`signal-cobalt-fill-dark` / `editorial-cobalt-light`), texto blanco, peso `600`, padding `0.75rem 1.25rem`, radio `8px`; reservado a las acciones decisivas («Buscar» en portada y «Aplicar ahora» en detalle).
- **Applied (Success):** superficie tonal esmeralda con borde (`--success-soft`, `--success-text` y `--success`); comunica explícitamente el estado y la retirada («Aplicado · Retirar») sin depender de `:hover`, conserva el verde en `:focus-visible` y tras el clic inicial, y en puntero fino vira a superficie neutra al reingresar el cursor para señalar la retirada.
- **Tonal / Secondary:** fondo sutil de acento o neutro con borde de contraste `≥ 3:1`; «Aplicar» en tarjetas de listado usa `.tonal` para respetar *The One Signal Rule*, y «Copiar enlace» usa borde secundario discreto.
- **Favorite:** botón con icono de corazón Tabler de `20×20` (`strokeWidth="2"`), borde visible y transición inmediata a relleno carmesí/rosa al activarse.

### Inputs / Fields
Campos de búsqueda y selectores de filtro con borde accesible (`≥ 3.5:1`) y foco inequívoco.
- **Search bar:** contenedor con icono de lupa Tabler (`strokeWidth="2"`), campo sin bordes internos y `:focus-within` visible (`border-color` acento + `outline: 2px solid var(--focus-ring)` con `outline-offset: 2px`).
- **Filter selects:** `<select>` nativo estilizado con flecha SVG adaptada al tema; cuando un filtro tiene valor seleccionado (`data-active="true"`), adopta tinta primaria, borde neutro reforzado y peso `600`, delegando el tinte cobalto a los chips activos removibles para evitar saturación visual.

### Chips / Tags
- **Etiquetas de oferta (`JobTags`):** lista semántica de enlaces clicables hacia `/search` que combinan o alternan criterios cuando ya se está en el buscador. En reposo, nivel y modalidad usan superficie neutra con borde hairline y las tecnologías usan fondo neutro con nombres formateados en `IBM Plex Mono` (máximo 4 + indicador `+N` en tarjetas; stack completo en detalle). Las etiquetas que coinciden con un filtro activo mantienen la superficie neutra y muestran un punto cobalto discreto con tinta primaria y peso `600`.
- **Accesos rápidos de portada:** cápsulas de stack técnico hacia filtros reales de la API (`React`, `TypeScript`, `Node.js`, `Python`), mientras modalidad y nivel se consultan con cifras reales en el Índice del catálogo.

### Cards / Containers
- **JobCard:** fila editorial clicable completa mediante enlace estirado sobre el titular, dentro de un contenedor común separado por filetes sutiles. Columna principal flexible (`flex: 1; min-width: 0`) con medida de descripción de `56ch` y recorte limpio a 3 líneas en móvil (`< 640px`), metadatos de empresa y ubicación, etiquetas interactivas compactas (área táctil extendida de forma invisible en puntero grueso) y pareja compacta de acciones (`Aplicar`, `Favorito`).
- **Catálogo en portada:** índice lateral con reparto real por modalidad y nivel consultado a la API y lista compacta de 4 ofertas reales con enlace directo al detalle, precarga al acercar el puntero y acceso inmediato al buscador completo.
- **Estados vacíos y de error (`StatusState`):** componente unificado para rutas no encontradas, errores de carga, páginas fuera de rango y búsquedas o pestañas vacías con acciones consistentes.

### Navigation
- **Header sticky:** marca `DevJobs` con icono `</>` Tabler `24×24`, enlaces «Empleos» y «Guardados» (con contador tabular de ofertas únicas en una sola fila desde `360px` y resaltado contextual al consultar una oferta) y conmutador de tema oscuro/claro fuera de `<nav>`.
- **Tabs de Guardados:** pestañas «Favoritos» y «Candidaturas» con subrayado inferior cobalto en la pestaña activa y contadores `tabular-nums`.
- **Pagination:** en escritorio muestra botones numerados con ancho estable, puntos suspensivos cuando hay más de 7 páginas y `span[role="link"][aria-disabled="true"]` en extremos deshabilitados; por debajo de `640px` se compacta a una sola fila (`<` · `Página X de Y` · `>`) con objetivos táctiles `≥ 44×44px`.
- **Indicador de recarga:** barra de progreso superior indeterminada de `2px` en acento sobre el contenedor de resultados mientras se actualiza una búsqueda o página existente.

## Do's and Don'ts

### Do:
- **Do** usar siempre los tokens semánticos de `:root` y `:root[data-theme='light']` para colores, bordes, superficies y focos; comprobar contraste `≥ 4.5:1` en texto y `≥ 3:1` en controles.
- **Do** mantener toda la iconografía en formato Tabler `viewBox="0 0 24 24"`, `fill="none"`, `strokeWidth="2"`, `strokeLinecap="round"`, `strokeLinejoin="round"`.
- **Do** aplicar `font-variant-numeric: tabular-nums` en contadores de resultados, pestañas, cabecera y paginación.
- **Do** formatear las tecnologías con sus nombres oficiales (`Node.js`, `JavaScript`, `PostgreSQL`) mediante la utilidad centralizada y enlazarlas a `/search`.
- **Do** respetar `prefers-reduced-motion: reduce` con alternativas estables o pulsos suaves en cada transición y barra de carga.

### Don't:
- **Don't** introducir fotografías genéricas de stock como fondo del hero ni bloques de tres tarjetas clónicas de icono y texto.
- **Don't** usar tarjetas más oscuras que el fondo en tema claro ni bordes semitransparentes por debajo de 3:1 en campos interactivos.
- **Don't** añadir encabezados tipo kicker o eyebrow por encima de `<h1>`, gradientes sobre texto ni métricas o salarios ficticios ajenos al esquema real de ofertas.
- **Don't** depender de colores hexadecimales fijos en módulos CSS de componentes ni romper los atributos `data-modality`, `data-level` o roles accesibles verificados en pruebas.
