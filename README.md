# Portal Académico – Demo

Recreación de la interfaz de un portal de autoservicio estudiantil, hecha como ejercicio académico.
**No es el sistema oficial de Yachay Tech.** Es un sitio estático, sin backend: ningún dato se envía ni se guarda.

## Qué incluye

- Secciones: Inicio, Inscripciones, Clases, Finanzas, Calificaciones, Buscar y Mi Perfil, con sus subpáginas.
- Usuario de ejemplo `camilo.vasquez` con datos de ejemplo: plan Pregrado – Computación, cuenta en lista de suspensión y reporte de calificaciones del periodo 2026/SEMESTRE 02.
- Acceso con el botón **Entrar como demo** (sin contraseña).
- Interacciones: búsqueda de sección, carrito, pasos de Educación Continua, filtros de la Lista de Verificación, formularios de prueba e impresión del reporte.
- Diseño responsivo, navegación con teclado y estilos de impresión.

## Estructura

```
index.html        Página única
css/styles.css    Estilos
js/data.js        Datos de ejemplo
js/app.js         Rutas (#/pub/... y #/app/...) y vistas
```

## Ejecutar localmente

Abrir `index.html` en el navegador, o servir la carpeta:

```
python -m http.server 8000
```

y entrar a `http://localhost:8000`.

## Publicar en GitHub Pages

1. Subir el repositorio a GitHub.
2. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Elegir la rama **main** y la carpeta **/ (root)**, y guardar.
4. El sitio queda en `https://<usuario>.github.io/<repositorio>/`.
