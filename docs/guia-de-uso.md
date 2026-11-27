# Guía de uso de ios-ai-lab

Cómo usar este repo día a día. Si una instrucción de aquí choca con el temario, manda el temario.

---

## 1. Preparación (una sola vez)

1. **Clona el repo en tu carpeta de trabajo.** En Terminal:

   ```bash
   cd ~/Documents/work
   git clone https://github.com/MauroArguDev/ios-ai-lab.git
   cd ios-ai-lab
   ```

2. **Revisa tu identidad de git**, para que tus commits cuenten en tu perfil de GitHub:

   ```bash
   git config user.name    # debe decir tu nombre
   git config user.email   # debe ser un email registrado en tu cuenta de GitHub
   ```

   Si alguno está vacío o equivocado: `git config --global user.email "tu@email.com"`.

3. **Comprueba que compila:**

   ```bash
   swift build
   swift test
   ```

   Tiene que terminar sin errores, aunque todavía no haya tests.

4. **Apaga el autocompletado predictivo de Xcode** mientras haces ejercicios. Está en *Xcode › Settings › Text Editing › Editing*, en la opción *Predictive code completion*. Lo vuelves a activar para el trabajo en Devsu.

5. **En VS Code**, instala *Code Spell Checker* y su diccionario de español, para escribir los `.md`.

---

## 2. Qué hay en cada carpeta

```
ios-ai-lab/
├── Package.swift            ← define un target y un test target por semana
├── README.md                ← la cara pública del repo, en inglés
├── banco-preguntas.md       ← tu banco de preguntas
├── registro.md              ← todas tus notas, con su fecha
├── weeks/
│   └── week-02/
│       ├── README.md        ← metas y checklist de la semana
│       ├── notes.md         ← tus notas de cada sesión
│       ├── Sources/         ← tus ejercicios
│       └── Tests/           ← sus tests
├── templates/               ← plantillas para semanas nuevas
├── scripts/new-week.sh      ← crea la carpeta de una semana nueva
├── docs/                    ← esta guía y la de formato Markdown
└── .github/workflows/       ← corre swift test en cada push
```

---

## 3. Un bloque de roadmap, paso a paso

**Al empezar (1 minuto):**

```bash
cd ~/Documents/work/ios-ai-lab
open Package.swift           # abre el paquete en Xcode
```

Para los `.md`, abre la carpeta en VS Code con `code .`.

**Durante el bloque:**

- **Si ves un video:** escribe tus notas en `weeks/week-NN/notes.md`, siguiendo la plantilla. La sesión más reciente va arriba.
- **Si haces ejercicios:** escribe el código en `weeks/week-NN/Sources/` y sus tests en `weeks/week-NN/Tests/`. Puedes crear tantos archivos `.swift` como quieras dentro de esas dos carpetas.
- **Para correr los tests:** usa `Cmd + U` en Xcode, o en Terminal:

  ```bash
  swift test --filter Week02Tests
  ```

**Al cerrar (los últimos 10 a 15 minutos):**

1. Marca en el `README.md` de la semana lo que terminaste.
2. Si te salió una pregunta nueva, agrégala a `banco-preguntas.md`.
3. Haz commit y push:

   ```bash
   git add .
   git status                  # revisa que no se cuele nada raro
   git commit -m "week-02: copy-on-write TransactionLog with tests"
   git push
   ```

**Formato del mensaje de commit:** `week-NN: qué hiciste`, en inglés y en presente. Por ejemplo:

- `week-02: notes on Understanding Swift Performance`
- `week-03: fix retain cycle in delegate example`
- `bank: add questions 17 to 19`
- `log: quiz week 2`

Haz un commit por cada bloque, aunque sea pequeño. El historial de commits también es evidencia pública de tu constancia.

---

## 4. El sábado

1. Pídeme "quiz de la semana NN" y respóndelo sin IA ni documentación.
2. Anota la nota en `registro.md`, en una fila nueva de la tabla.
3. Llena la sección *Result* del `README.md` de la semana.
4. Pasa al banco lo que fallaste en el quiz.
5. Haz commit con un mensaje como `log: quiz week 2` y push.

El domingo, llena la sección de revisión semanal de `registro.md`.

---

## 5. Empezar una semana nueva

El lunes, antes de cualquier otra cosa:

```bash
./scripts/new-week.sh 04
swift build
```

El script crea `weeks/week-04/` con su README, sus notas y sus archivos iniciales, y agrega `Week04` y `Week04Tests` al `Package.swift`. Después llena el README de la semana con el tema, el recurso y la práctica que dice el temario. Si tenías Xcode abierto, ciérralo y vuelve a abrir `Package.swift` para que aparezcan los nuevos targets.

Actualiza también la lista *Progress* del `README.md` principal.

---

## 6. Revisión conmigo

Cuando termines un ejercicio, pégame el código o el archivo y escribe "revisa este código". Te digo qué está mal y por qué, pero no te doy la solución escrita. La corrección la haces tú y la subes en un commit aparte, con un mensaje como `week-02: fix after review`.

---

## 7. Tests en GitHub

Cada vez que haces push, GitHub Actions corre `swift build` y `swift test` en una Mac. Puedes ver el resultado en la pestaña **Actions** del repo:

- **Verde:** todo compila y los tests pasan.
- **Rojo:** abre el run para ver qué falló, corrígelo en tu Mac y vuelve a hacer push.

No dejes la rama `main` en rojo de un día para otro: el repo es público.

---

## 8. Problemas frecuentes

| Problema | Solución |
| --- | --- |
| `no such module 'Testing'` | Necesitas Xcode 16 o posterior. Revisa cuál usa Terminal con `xcode-select -p` |
| Una semana nueva no aparece en Xcode | Cierra Xcode y vuelve a abrir `Package.swift` |
| `swift test` dice que no hay tests | Normal mientras no escribas ninguno con `@Test` |
| Errores de concurrencia que no ves en el trabajo | El paquete usa el modo de lenguaje de Swift 6. Corrígelos, que esa es justo la práctica que necesitas |
| `git push` rechazado | Corre `git pull --rebase` y luego otra vez `git push` |
| Se coló un archivo que no querías subir | Agrégalo a `.gitignore` y corre `git rm --cached archivo` |

---

## 9. Reglas del repo

- Los ejercicios los escribes tú. La IA solo revisa.
- Nunca subas código ni datos del trabajo (Devsu y sus clientes). Este repo es público.
- Nunca subas llaves de API. `.env` y `Secrets.xcconfig` ya están en `.gitignore`.
- Los archivos públicos (README, notas, banco) van en inglés. `registro.md` y las guías de `docs/` pueden ir en español.
