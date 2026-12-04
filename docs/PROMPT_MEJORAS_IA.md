# Prompt para una IA: golpe de calidad a «ALMADÉN: MUNDO ABIERTO»

Eres un equipo senior de desarrollo de videojuegos web (Three.js, gráficos procedurales, diseño de juego y UX móvil). Te paso un juego 3D de mundo abierto ambientado en Almadén (Ciudad Real, España) y su Parque Minero. Te adjunto el `index.html` (un solo archivo, Three.js r128, ~250 KB). Tu misión: **analizarlo y devolverme (1) un `index.html` mejorado y (2) un PDF** con el informe de qué has cambiado y por qué.

## Restricciones obligatorias
- Un único `index.html` autocontenido; sin build ni dependencias nuevas salvo Three.js r128 por CDN (cdnjs). Debe seguir funcionando en GitHub Pages.
- Mantén todas las funciones actuales: coche/camión/dumper/moto/autobús, tren minero, mina subterránea, museo e inspección, Modo Historia con test, peatones, empujón, robo a peatones (V a pie), caballitos en moto (mantener V; bonus de dinero), sentarse en bancos, radio, mapa/GPS con diálogo al marcar destino (ir allí por GPS / teletransportarse / cancelar), personalizador de personaje, controles táctiles con joystick estático (solo en móvil, detectado por `IS_TOUCH`).
- Rendimiento: 60 fps en un móvil de gama media. Geometría estática fusionada, instancing, LOD, sin alocaciones por frame.
- Contenido apto para todos los públicos (sin sangre ni violencia gráfica). Personajes realistas de aspecto europeo.
- Idioma de la interfaz: español de España. No uses marcas ni personajes con copyright.

## Estado actual (resumen técnico)
- Escena procedural: calles, casas con balcones/chimeneas, parque minero, aparcamiento con autobuses, mina con segmentos de techo variable, museo.
- Humanos articulados (`makeHuman`, `GB` fusiona geometría con colores por vértice): cadera, torso, brazos y piernas con codos/rodillas, cara, pelo, casco con lámpara, chaleco, mochila, gafas, barba. Animación `animHuman` (caminar, sentarse, empujar, caer).
- Moto con piloto visible (usa el personaje elegido y casco), inclinación en curvas y caballito con pivote en la rueda trasera.
- Peatones (14) por aceras con estados caminar/parado/golpeado/levantarse/huir; robo con probabilidad y testigos que suben la búsqueda policial.
- Colisiones OBB y círculos con hash espacial; saltos sobre obstáculos bajos.
- Audio sintetizado (WebAudio) y radio con 4 emisoras generadas.

## Qué quiero que mejores (prioriza por impacto/coste)
1. **Realismo visual**: iluminación y sombras (cascadas o sombras suaves), cielo con ciclo día/noche y atmósfera, niebla volumétrica ligera, materiales PBR procedurales (enlucido, ladrillo, asfalto con grietas y marcas), reflejos en charcos, vegetación con viento, post-proceso barato (SSAO/bloom/tone mapping) con interruptor de calidad.
2. **Mapa**: acércalo a la realidad del Almadén real (casco histórico, Plaza de Toros hexagonal, calles en cuesta, Hospital de Mineros, Real Cárcel de Forzados, Puerta de Carlos IV, Parque Minero, castillo, cerros). Trazado más orgánico, desniveles, aceras con bordillos, mobiliario urbano, rotulación, tráfico ambiente y más peatones con rutinas.
3. **Figuras y vehículos**: más detalle en edificios (cornisas, tejas, rejas, persianas), vehículos con interior, ruedas y suspensión, faros y luces de freno; modelos de mina (castillete, vagonetas, galerías con apuntalado de madera).
4. **Personaje**: mejor topología (manos, cara con expresiones/parpadeo, ropa con pliegues falsos), más prendas y colores, peinados, accesorios; animaciones más naturales (inercia, pasos adaptados al terreno, correr, agacharse, trepar) y cámara cinematográfica opcional.
5. **Jugabilidad**: física de moto más completa (caballito con riesgo de volcar, derrapes, stoppie, trucos en el aire con puntuación), misiones secundarias en Modo Libre, economía (dinero ganado/robado, tiendas, ropa de pago, gasolina), sistema de búsqueda con policía más inteligente, coleccionables, logros, guardado en `localStorage`, dificultad ajustable, mini-juegos en la mina (vagonetas, detección de gas), modo foto.
6. **Contenido histórico**: tarjetas de inspección más ricas, línea temporal del mercurio, preguntas variadas con aleatorización, repaso de errores.
7. **UX y móvil**: menú pulido, ajustes (calidad, sensibilidad, volumen, idioma), joystick y botones configurables, accesibilidad (alto contraste, subtítulos), pantalla de carga con progreso.
8. **Calidad técnica**: modularizar el código dentro del mismo archivo, comentarios, evitar globales, perfilado (contador de draw calls/fps en modo debug), pruebas básicas.

## Entregables
1. `index.html` final listo para publicar.
2. `informe.pdf` (máx. 8 páginas) con: resumen de mejoras, capturas, decisiones técnicas, rendimiento medido, limitaciones y siguientes pasos.
3. Lista de cambios por prioridad y qué dejaste fuera (y por qué).

Si algo es ambiguo, elige la opción más razonable, indícalo en el informe y sigue adelante.
