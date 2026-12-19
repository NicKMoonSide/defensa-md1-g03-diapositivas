# Defensa MD1 · Grupo 3: Planificador de horarios mediante coloración de grafos

Diapositivas web de la defensa del proyecto de fin de ciclo de **Matemática Discreta I** (ESPOCH · Carrera de Software · Línea 06).

**Ver en línea:** https://nickmoonside.github.io/defensa-md1-g03-diapositivas/

16 diapositivas de exposición más un anexo interactivo (17), en 16:9, con HTML, CSS y JavaScript, sin compilación. Las fórmulas se escriben en LaTeX y se renderizan con [KaTeX](https://katex.org) 0.16.47, incluido en `vendor/katex` (licencia MIT).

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

## Anexo interactivo (diapositiva 17)

Laboratorio para la ronda de preguntas, con la misma lógica que `src/core/coloring.py` del proyecto:

- Grafo construido con `P(u,v)` sobre `data/dataset_espoch_6_asignaturas.csv`; cada criterio (docente, PAO, aula, grupo) se puede desactivar.
- Coloreado manual (clic en un vértice): las aristas monocromáticas se marcan en rojo.
- Welsh-Powell y DSatur animados o paso a paso, con los mismos desempates que el código Python.
- Rotación `τ₁` en `(Z_k, +_k)` y comprobación de `ω(G) ≤ χ(G) ≤ Δ(G)+1`.
- Casos: ejemplo ESPOCH, corona `S⁰₄` (WP 4 franjas, DSatur 2), `K₅` y `C₅`.

## Captura del banco de pruebas

`img/captura_pytest.png` es la salida real de `pytest -q --cov=src/core --cov-fail-under=70` sobre [FredyFlow/planificador-horarios-grafos](https://github.com/FredyFlow/planificador-horarios-grafos): 107 pruebas pasadas y 98,11 % de cobertura del núcleo.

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
js/interactivo.js laboratorio de la diapositiva 17
img/              captura real de pytest
vendor/katex/     KaTeX local
```

## Integrantes

Fredy Cárdenas (Líder) · Giovanni Gavilanes (Matemático) · Joseph Cuñas (Algoritmos) · Geomayra Vilca (Full Stack / UI) · Danixa Rodas (QA) · William Tigasi (Documentador).
Docente: Lcda. Miriam Ávila, Mg.
