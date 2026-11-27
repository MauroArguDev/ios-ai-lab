# Guía de formato Markdown para ios-ai-lab

Esta guía explica cómo escribir los archivos `.md` del repo `ios-ai-lab`: el banco de preguntas, el registro, las notas de cada semana y los README. GitHub muestra estos archivos ya formateados, así que lo que escribas aquí es lo que va a ver cualquier reclutador que abra tu repo.

---

## 1. Cómo ver el resultado mientras escribes

- **VS Code:** abre el archivo y presiona `Cmd + K` y luego `V`. La vista previa se abre al lado y se actualiza mientras escribes. `Cmd + Shift + V` la abre en una pestaña aparte.
- **GitHub:** después del `git push`, abre el archivo en github.com. Si se ve distinto que en VS Code, manda lo que muestra GitHub.
- **Ortografía:** instala la extensión *Code Spell Checker* y agrégale el diccionario de español (*Spanish - Code Spell Checker*). Te subraya las palabras mal escritas en inglés y en español.

---

## 2. Lo básico

### Títulos

```markdown
# Título del archivo (solo uno por archivo)
## Sección
### Subsección
```

- Siempre va un espacio después de los `#`. `#Título` no se convierte en título.
- Deja una línea en blanco antes y después de cada título.
- No saltes niveles: después de un `##` viene un `###`, no un `####`.

### Párrafos y saltos de línea

Un párrafo nuevo necesita **una línea en blanco** entre los dos bloques de texto. Si solo presionas Enter una vez, Markdown une las dos líneas en un mismo párrafo.

```markdown
Este es el primer párrafo.

Este es el segundo párrafo.
```

### Negrita, cursiva y tachado

```markdown
**negrita**
*cursiva*
~~tachado~~
**_negrita y cursiva_**
```

- Los asteriscos van **pegados** al texto, sin espacios por dentro. `**My answer:**` funciona, pero `**My answer: **` no se pone en negrita.
- Si quieres un espacio después de la negrita, ponlo **fuera** de los asteriscos: `**My answer:** texto`.

### Código dentro de una línea

Para nombres de tipos, keywords, archivos o comandos dentro de una oración, usa una comilla invertida a cada lado:

```markdown
Usa `mutating` en el método. El archivo es `Package.swift`. Corre `swift test`.
```

### Bloques de código

Abre y cierra el bloque con tres comillas invertidas, y escribe el lenguaje justo después de las primeras. Con eso GitHub colorea la sintaxis.

````markdown
```swift
actor TokenStore {
    private var tokens: [String: String] = [:]
}
```
````

Los lenguajes que más vas a usar son `swift`, `bash`, `python`, `json` y `markdown`.

### Listas

```markdown
- Elemento
- Otro elemento
  - Subelemento (dos espacios de sangría)

1. Primer paso
2. Segundo paso
```

- Deja una línea en blanco antes de la lista. Si no la dejas, a veces la lista queda pegada al párrafo anterior y no se muestra como lista.
- Usa `-` en todas las listas del repo. Funciona igual que `*`, pero así todo queda consistente.

### Casillas de tareas

```markdown
- [ ] Pendiente
- [x] Hecho
```

GitHub las muestra como casillas. Úsalas en el README de cada semana.

### Tablas

```markdown
| Fecha | Prueba | Nota |
| --- | --- | --- |
| 2026-11-19 | Simulacro base | 3.4/10 |
```

- Cada fila debe tener el mismo número de `|` que el encabezado.
- La segunda fila (`| --- |`) es obligatoria.
- Deja una línea en blanco antes y después de la tabla.
- Para alinear a la derecha, usa `| ---: |`, que sirve para números.

### Enlaces

```markdown
[Understanding Swift Performance](https://developer.apple.com/wwdc16/416)
[Mi banco de preguntas](banco-preguntas.md)
[Notas de la semana 2](weeks/week-02/notes.md)
```

Para enlazar otro archivo del repo, usa la ruta relativa y GitHub la convierte en un enlace.

### Citas

```markdown
> Un actor no es un hilo.
```

Sirven para destacar una idea clave en tus notas.

### Separadores

Tres guiones en una línea sola (`---`), con una línea en blanco antes y otra después.

### Caracteres especiales

Si quieres que un símbolo se vea tal cual y no como formato, ponle una barra invertida antes: `\*`, `\#`, `\|`, `\_`.

Úsala **solo** cuando de verdad quieras el símbolo visible. Un error común es terminar con `Mistake I made:\*\*`, que muestra los asteriscos en vez de cerrar la negrita.

### Comentarios invisibles

```markdown
<!-- Esto no aparece en GitHub. Sirve para notas tuyas o pendientes. -->
```

---

## 3. Errores frecuentes (sacados de tu propio banco)

| Escribiste | Qué pasa | Correcto |
| --- | --- | --- |
| `**My answer: **texto` | No se pone en negrita | `**My answer:** texto` |
| `Mistake I made:\*\*` | Se ven los asteriscos | `**Mistake I made:**` |
| `My answer:` sin asteriscos | Queda distinto a las demás preguntas | `**My answer:**` |
| Una lista justo debajo de un párrafo | Se pega al párrafo | Deja una línea en blanco antes |
| Un bloque de código sin lenguaje | No se colorea | ` ```swift ` |
| Una tabla con una columna de menos en una fila | La tabla se rompe | El mismo número de `\|` en todas las filas |

---

## 4. Plantillas de cada archivo del repo

### Una pregunta del banco (`banco-preguntas.md`)

````markdown
## 17. Título corto del tema

**Question:** La pregunta completa, como te la haría un entrevistador.
**My answer:** Tu respuesta en inglés, con tus palabras.
**Mistake I made:** Qué fallaste la primera vez. Si no fallaste, escribe "None".
````

Si la respuesta tiene código, ponlo debajo de `**My answer:**` en un bloque ` ```swift `, dejando una línea en blanco antes y otra después.

### Una fila del registro (`registro.md`)

```markdown
| 2026-11-28 | Quiz semana 2 | 7/10 | copy-on-write, `isKnownUniquelyReferenced` |
```

### Notas de una sesión (`weeks/week-NN/notes.md`)

```markdown
## 2026-11-27 · Understanding Swift Performance

### Key ideas
- Structs live on the stack when possible; classes always allocate on the heap.
- A struct that holds references pays reference counting on every copy.
- ...

### Questions this answers
- Banco #6 (copy-on-write)

### Doubts
- How does witness table dispatch differ from vtable dispatch?
```

### README de una semana

Usa la plantilla que está en `templates/week-readme-template.md`.

---

## 5. Antes de cada commit

- [ ] La vista previa de VS Code se ve como esperabas
- [ ] No hay palabras subrayadas por el corrector
- [ ] Toda negrita abre y cierra bien
- [ ] Todos los bloques de código tienen su lenguaje
- [ ] Las tablas tienen el mismo número de columnas en todas las filas
