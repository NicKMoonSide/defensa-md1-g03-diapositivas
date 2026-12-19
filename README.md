# Defensa MD1 · Grupo 3: Planificador de horarios mediante coloración de grafos

Diapositivas web de la defensa del proyecto de fin de ciclo de **Matemática Discreta I** (ESPOCH · Carrera de Software · Línea 06).

16 diapositivas 16:9 en HTML, CSS y JavaScript, sin compilación. Las fórmulas se escriben en LaTeX y se renderizan con [KaTeX](https://katex.org) 0.16.47, incluido en `vendor/katex` (licencia MIT).

## Cómo verlas

- **VS Code:** clic derecho en `index.html` → *Open with Live Server*.
- **Python:** `python -m http.server 8000` y abrir `http://localhost:8000`.
- **Netlify:** arrastrar la carpeta a [app.netlify.com/drop](https://app.netlify.com/drop) o conectar este repositorio (sin comando de build, directorio de publicación `/`).

## Controles

| Tecla | Acción |
|---|---|
| ← → · espacio | Anterior / siguiente |
| Número (p. ej. `1` `2`) | Saltar a esa diapositiva |
| `F` | Pantalla completa |
| `O` | Vista general |
| Deslizar | Navegar en móvil |

La URL guarda la diapositiva actual (`#12`).

## Exportar a PDF

Abrir `index.html?print` e imprimir a PDF, o con Chrome:

```
chrome --headless=new --no-pdf-header-footer --print-to-pdf=MD1_G03_LINEA06_DIAPOSITIVAS.pdf "http://localhost:8000/index.html?print"
```

## Estructura

```
index.html        diapositivas
css/styles.css    estilo y animaciones
js/main.js        navegación, KaTeX, grafo animado
vendor/katex/     KaTeX local
```

## Integrantes

Fredy Cárdenas (Líder) · Giovanni Gavilanes (Matemático) · Joseph Cuñas (Algoritmos) · Geomayra Vilca (Full Stack / UI) · Danixa Rodas (QA) · William Tigasi (Documentador).
Docente: Lcda. Miriam Ávila, Mg.
