# ECC en Veilen 3D

Este proyecto usa una selección curada de **ECC** como apoyo para el agente.

- Origen: <https://github.com/affaan-m/ECC>
- Licencia: MIT
- Commit usado: `4adeee6732a12d1540f49a4d50a38ce8c97f9a53` (2026-11-19)

No se ejecutó el instalador de ECC ni se activaron hooks. Solo se copiaron skills en Markdown
y prompts de agentes, revisados antes de instalar.

## Skills instaladas (globales, `~/.claude/skills`)

| Skill | Para qué se usa en Veilen 3D |
| --- | --- |
| `product-lens` | Validar features y el journey antes de construir |
| `click-path-audit` | Auditar carrito, filtros y estados que se pisan |
| `seo` | Metadata, JSON-LD, sitemap, Core Web Vitals |
| `nextjs-turbopack` | Next.js 16 y bundler |
| `react-patterns` | Server/client boundaries, hooks, estado |
| `frontend-a11y` | Formularios, diálogos, foco, teclado |
| `security-review` | Auth, API routes, input, secretos |
| `verification-loop` | Cierre de tarea: build, lint, tests, diff |

## Agentes (prompts en `.ecc/agents/`)

- `code-reviewer.md`
- `security-reviewer.md`
- `performance-optimizer.md`

Se usan como instrucciones para subagentes de revisión; no se registran automáticamente en el
harness.

## Cómo se aplican

Ver `AGENTS.md` en la raíz del proyecto. La regla es: usar ECC para **verificar y revisar**, no
para reemplazar las convenciones de este repo.
