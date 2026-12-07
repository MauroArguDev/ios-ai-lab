const PLAN = {
  version: 1,
  title: "Senior iOS Engineer (AI/ML)",
  startDate: "2026-12-07",
  offerDeadline: "2027-09-07",
  github: { owner: "MauroArguDev", name: "ios-ai-lab", branch: "main", registro: "registro.md" },
  restDays: [
    { date: "2026-12-25", reason: "Navidad" },
    { date: "2027-01-01", reason: "Año nuevo" },
  ],
  rubric: ["Precisión técnica", "Profundidad", "Resolución en vivo", "Inglés", "Diseño"],
  testTypes: {
    quiz: { label: "Quiz", passMark: 7, scale: "score" },
    exam: { label: "Examen", passMark: 7, scale: "score" },
    simulacro: { label: "Simulacro", passMark: 8, scale: "rubric" },
    gate: { label: "Prueba de paso", scale: "checklist" }
  },
  phases: [
    {
      id: 1, name: "Swift senior", start: "2026-12-07", end: "2027-03-07",
      gate: ["8/10 en el simulacro de Swift", "Simulacro conductual completo en inglés", "30 problemas de NeetCode", "8 historias STAR listas"]
    },
    {
      id: 2, name: "ML on-device y system design móvil", start: "2027-03-08", end: "2027-06-06",
      gate: ["2 features de ML publicadas en Guldr", "3 entrevistas reales", "7/10 en el simulacro de system design"]
    },
    {
      id: 3, name: "LLMs por API y búsqueda de empleo", start: "2027-06-07", end: "2027-09-05",
      gate: ["Oferta que cumple tu objetivo salarial, o 3 procesos en etapa final"]
    },
    {
      id: 4, name: "Entrenar y optimizar modelos", start: "2027-09-06", end: "2027-12-05",
      gate: ["3 simulacros de ML system design con 8/10"]
    }
  ],
  topics: [
    { id: "p1-cow", phase: 1, weeks: "2", title: "Valor contra referencia y copy-on-write", how: "struct TransactionLog con private final class Storage, isKnownUniquelyReferenced y 3 tests", refs: [{ label: "WWDC16: Understanding Swift Performance", url: "https://developer.apple.com/videos/play/wwdc2016/416/" }] },
    { id: "p1-arc", phase: 1, weeks: "3", title: "ARC, ciclos de referencia, weak y unowned", how: "3 ciclos hechos a propósito con print en deinit; después, pasar Guldr por Instruments y corregir sus fugas", refs: [{ label: "WWDC21: ARC in Swift: Basics and beyond", url: "https://developer.apple.com/videos/play/wwdc2021/10216/" }, { label: "WWDC21: Detect and diagnose memory issues", url: "https://developer.apple.com/videos/play/wwdc2021/10180/" }] },
    { id: "p1-bigo", phase: 1, weeks: "3", title: "Big-O", how: "Calcular tiempo y espacio de cada problema de NeetCode; llenar la pregunta 15 del banco", refs: [{ label: "NeetCode: Big-O Notation – For Coding Interviews", url: "https://www.youtube.com/@NeetCode" }] },
    { id: "p1-protocols", phase: 1, weeks: "4", title: "Protocolos, associated types, some contra any", how: "Rehacer la capa de datos de Guldr detrás de un protocolo, con un fake en memoria para los tests", refs: [{ label: "WWDC22: Embrace Swift generics", url: "https://developer.apple.com/videos/play/wwdc2022/110352/" }, { label: "WWDC15: Protocol-Oriented Programming in Swift", url: "https://developer.apple.com/videos/play/wwdc2015/408/" }] },
    { id: "p1-generics", phase: 1, weeks: "5", title: "Genéricos avanzados, type erasure y result builders", how: "Un cliente de red genérico: protocolo Endpoint con Response: Decodable, async/await y mocks con URLProtocol", refs: [{ label: "WWDC22: Design protocol interfaces in Swift", url: "https://developer.apple.com/videos/play/wwdc2022/110353/" }, { label: "WWDC21: Write a DSL in Swift using result builders", url: "https://developer.apple.com/videos/play/wwdc2021/10253/" }, { label: "WWDC21: Use async/await with URLSession", url: "https://developer.apple.com/videos/play/wwdc2021/10095/" }] },
    { id: "p1-collections", phase: 1, weeks: "Ligera", title: "Colecciones, errores (typed throws) y Codable con Decimal", how: "Repaso en voz alta; decodificar montos de JSON a Decimal sin perder precisión", refs: [{ label: "The Swift Programming Language: Collection Types", url: "https://docs.swift.org/swift-book/documentation/the-swift-programming-language/collectiontypes/" }, { label: "The Swift Programming Language: Error Handling", url: "https://docs.swift.org/swift-book/documentation/the-swift-programming-language/errorhandling/" }] },
    { id: "p1-conc1", phase: 1, weeks: "6", title: "Concurrencia I: async/await, Task, async let, TaskGroup y cancelación", how: "Cargar varias fuentes en paralelo con TaskGroup y probar que la cancelación funciona", refs: [{ label: "WWDC21: Meet async/await in Swift", url: "https://developer.apple.com/videos/play/wwdc2021/10132/" }, { label: "WWDC21: Explore structured concurrency in Swift", url: "https://developer.apple.com/videos/play/wwdc2021/10134/" }] },
    { id: "p1-conc2", phase: 1, weeks: "7", title: "Concurrencia II: actors, @MainActor, Sendable y reentrancy", how: "Un caché como actor, con un bug de reentrancy hecho a propósito y su corrección", refs: [{ label: "WWDC21: Protect mutable state with Swift actors", url: "https://developer.apple.com/videos/play/wwdc2021/10133/" }, { label: "WWDC22: Eliminate data races using Swift Concurrency", url: "https://developer.apple.com/videos/play/wwdc2022/110351/" }] },
    { id: "p1-conc3", phase: 1, weeks: "8", title: "Concurrencia III: Swift 6 strict concurrency, AsyncSequence y AsyncStream", how: "Migrar un módulo de Guldr al modo Swift 6 y anotar cada error y su causa", refs: [{ label: "WWDC24: Migrate your app to Swift 6", url: "https://developer.apple.com/videos/play/wwdc2024/10169/" }, { label: "WWDC21: Meet AsyncSequence", url: "https://developer.apple.com/videos/play/wwdc2021/10058/" }, { label: "WWDC21: Swift concurrency: Behind the scenes", url: "https://developer.apple.com/videos/play/wwdc2021/10254/" }] },
    { id: "p1-swiftui", phase: 1, weeks: "9", title: "SwiftUI por dentro: identidad, ciclo de vida, dependencias y Observation", how: "Perfilar la vista más lenta de Guldr y explicar por qué se redibuja", refs: [{ label: "WWDC21: Demystify SwiftUI", url: "https://developer.apple.com/videos/play/wwdc2021/10022/" }, { label: "WWDC23: Demystify SwiftUI performance", url: "https://developer.apple.com/videos/play/wwdc2023/10160/" }, { label: "WWDC23: Discover Observation in SwiftUI", url: "https://developer.apple.com/videos/play/wwdc2023/10149/" }] },
    { id: "p1-testing", phase: 1, weeks: "10", title: "Testing y arquitectura: Swift Testing, inyección de dependencias y MVVM testeable", how: "Tests parametrizados para un ViewModel de Guldr, con dependencias inyectadas", refs: [{ label: "WWDC24: Meet Swift Testing", url: "https://developer.apple.com/videos/play/wwdc2024/10179/" }, { label: "WWDC24: Go further with Swift Testing", url: "https://developer.apple.com/videos/play/wwdc2024/10195/" }] },
    { id: "p1-perf", phase: 1, weeks: "11", title: "Performance: Instruments, hangs, tiempo de arranque y heap", how: "Medir el arranque y un hang de Guldr, corregir uno y documentar el antes y el después", refs: [{ label: "WWDC23: Analyze hangs with Instruments", url: "https://developer.apple.com/videos/play/wwdc2023/10248/" }, { label: "WWDC24: Analyze heap memory", url: "https://developer.apple.com/videos/play/wwdc2024/10173/" }] },
    { id: "p1-security", phase: 1, weeks: "12", title: "Seguridad y red en producción: Keychain, CryptoKit, pinning y caché offline", how: "Un wrapper de Keychain testeable y una nota sobre cómo harías pinning en una app bancaria", refs: [{ label: "WWDC19: Cryptography and Your Apps", url: "https://developer.apple.com/videos/play/wwdc2019/709/" }, { label: "Apple: Keychain services", url: "https://developer.apple.com/documentation/security/keychain-services" }] },
    { id: "p1-review", phase: 1, weeks: "13", title: "Repaso y prueba de paso de la Fase 1", how: "Banco completo en voz alta, simulacro de Swift y simulacro conductual", refs: [{ label: "banco-preguntas.md", url: "../../banco-preguntas.md" }] },

    { id: "p2-mlbasics", phase: 2, weeks: "14", title: "Qué es ML: supervisado, train/validation/test, overfitting y métricas", how: "Hacer los ejercicios del curso y explicar en inglés cada métrica con un ejemplo de Guldr", refs: [{ label: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course" }] },
    { id: "p2-gradient", phase: 2, weeks: "15", title: "Regresión, gradient descent, función de pérdida y redes neuronales", how: "Ver los videos y resolver a mano un paso de gradient descent", refs: [{ label: "3Blue1Brown: Neural networks", url: "https://www.3blue1brown.com/topics/neural-networks" }, { label: "3Blue1Brown: Essence of linear algebra", url: "https://www.3blue1brown.com/topics/linear-algebra" }] },
    { id: "p2-python", phase: 2, weeks: "16", title: "Python mínimo para ML: NumPy, pandas y Jupyter", how: "Explorar y limpiar un CSV de transacciones de prueba (sin datos reales)", refs: [{ label: "Kaggle Learn: Python y Pandas", url: "https://www.kaggle.com/learn" }] },
    { id: "p2-createml", phase: 2, weeks: "17", title: "Create ML: clasificador de texto", how: "Entrenar un modelo que categorice transacciones y medir su precision y recall", refs: [{ label: "WWDC22: Get to know Create ML Components", url: "https://developer.apple.com/videos/play/wwdc2022/10019/" }, { label: "Apple: Create ML", url: "https://developer.apple.com/documentation/createml" }] },
    { id: "p2-coreml", phase: 2, weeks: "18", title: "Core ML y Natural Language", how: "Integrar el clasificador en Guldr y publicar la feature 1 (categorización automática)", refs: [{ label: "WWDC24: Deploy machine learning and AI models on-device with Core ML", url: "https://developer.apple.com/videos/play/wwdc2024/10161/" }, { label: "WWDC23: Explore Natural Language multilingual models", url: "https://developer.apple.com/videos/play/wwdc2023/10042/" }] },
    { id: "p2-vision", phase: 2, weeks: "19", title: "Vision: reconocimiento de texto", how: "Escanear un recibo y extraer monto, fecha y comercio", refs: [{ label: "WWDC24: Discover Swift enhancements in the Vision framework", url: "https://developer.apple.com/videos/play/wwdc2024/10163/" }] },
    { id: "p2-fm", phase: 2, weeks: "20", title: "Foundation Models: guided generation, tool calling y seguridad del prompt", how: "Convertir el texto del recibo en un struct tipado y publicar la feature 2 (escaneo de recibos)", refs: [{ label: "WWDC25: Meet the Foundation Models framework", url: "https://developer.apple.com/videos/play/wwdc2025/286/" }, { label: "WWDC25: Deep dive into the Foundation Models framework", url: "https://developer.apple.com/videos/play/wwdc2025/301/" }, { label: "WWDC25: Explore prompt design & safety for on-device foundation models", url: "https://developer.apple.com/videos/play/wwdc2025/248/" }] },
    { id: "p2-coreai", phase: 2, weeks: "21", title: "Novedades de ML de WWDC26 (Core AI) y coremltools", how: "Convertir un modelo pequeño y comparar tamaño y latencia en el iPhone", refs: [{ label: "Sesiones de WWDC26 (confirmar títulos)", url: "https://developer.apple.com/videos/" }, { label: "coremltools", url: "https://apple.github.io/coremltools/docs-guides/" }] },
    { id: "p2-sd1", phase: 2, weeks: "22", title: "System design móvil I: requisitos, API, datos, arquitectura y offline", how: "Diseñar en 45 minutos una app bancaria offline-first, en voz alta y en inglés", refs: [{ label: "weeeBox/mobile-system-design", url: "https://github.com/weeeBox/mobile-system-design" }] },
    { id: "p2-sd2", phase: 2, weeks: "23", title: "System design móvil II: caché, sincronización, paginación, push y modularización", how: "Diseñar un feed paginado y un chat; grabarte y calificarte con la rúbrica", refs: [{ label: "weeeBox/mobile-system-design", url: "https://github.com/weeeBox/mobile-system-design" }] },
    { id: "p2-mlsd", phase: 2, weeks: "24", title: "System design de ML móvil: on-device contra servidor, privacidad y plan B", how: "Diseñar el escáner de recibos de Guldr para 10 millones de usuarios", refs: [{ label: "Chip Huyen: Machine Learning Systems Design", url: "https://github.com/chiphuyen/machine-learning-systems-design" }] },
    { id: "p2-portfolio", phase: 2, weeks: "25", title: "Portafolio: CV, README y posts", how: "Actualizar el CV con las 2 features, un post por feature y postularte", refs: [{ label: "Tech Interview Handbook: Resume", url: "https://www.techinterviewhandbook.org/resume/" }] },
    { id: "p2-review", phase: 2, weeks: "26", title: "Repaso y prueba de paso de la Fase 2", how: "Simulacro de system design y revisión de las entrevistas reales", refs: [{ label: "registro.md", url: "../../registro.md" }] },

    { id: "p3-llm", phase: 3, weeks: "27", title: "Cómo funciona un LLM: tokens, contexto, temperatura y embeddings", how: "Explicar en inglés, en 3 minutos, qué pasa entre el prompt y la respuesta", refs: [{ label: "Andrej Karpathy: Intro to Large Language Models", url: "https://www.youtube.com/@AndrejKarpathy" }, { label: "Jay Alammar: The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/" }] },
    { id: "p3-api", phase: 3, weeks: "28", title: "APIs de LLM: mensajes, streaming, salida estructurada, costo y latencia", how: "Un script de Python que llame a la API y mida tokens y latencia", refs: [{ label: "Claude API docs", url: "https://docs.claude.com" }, { label: "anthropics/courses", url: "https://github.com/anthropics/courses" }] },
    { id: "p3-fastapi", phase: 3, weeks: "29", title: "Backend con FastAPI: Pydantic, async, autenticación y deploy", how: "Un proxy que reciba la pregunta desde Guldr y llame al LLM", refs: [{ label: "FastAPI: Tutorial", url: "https://fastapi.tiangolo.com/tutorial/" }] },
    { id: "p3-streaming", phase: 3, weeks: "30", title: "Cliente Swift con streaming", how: "Mostrar la respuesta token a token en SwiftUI con AsyncThrowingStream", refs: [{ label: "WWDC21: Use async/await with URLSession", url: "https://developer.apple.com/videos/play/wwdc2021/10095/" }] },
    { id: "p3-tools", phase: 3, weeks: "31", title: "Tool use y agentes", how: "Dar al asistente herramientas como total por categoría y gastos del mes", refs: [{ label: "Claude docs: Tool use", url: "https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview" }, { label: "Anthropic: Building effective agents", url: "https://www.anthropic.com/engineering/building-effective-agents" }] },
    { id: "p3-rag", phase: 3, weeks: "32", title: "RAG y embeddings", how: "Responder preguntas sobre el historial de transacciones con recuperación", refs: [{ label: "Anthropic: Contextual Retrieval", url: "https://www.anthropic.com/news/contextual-retrieval" }, { label: "Hugging Face: Open-Source AI Cookbook", url: "https://huggingface.co/learn/cookbook" }] },
    { id: "p3-evals", phase: 3, weeks: "33", title: "Evals: dataset dorado, LLM-as-judge y regresiones", how: "50 casos de prueba que corren en GitHub Actions en cada PR", refs: [{ label: "Hamel Husain: Your AI Product Needs Evals", url: "https://hamel.dev/blog/posts/evals/" }, { label: "promptfoo docs", url: "https://www.promptfoo.dev/docs/intro/" }] },
    { id: "p3-prod", phase: 3, weeks: "34", title: "LLMs en producción: prompt injection, datos personales, costos y caché", how: "Filtro de datos personales, prompt caching y log de costos por petición", refs: [{ label: "OWASP Top 10 for LLM Applications", url: "https://genai.owasp.org/llm-top-10/" }, { label: "Claude docs: Prompt caching", url: "https://docs.claude.com/en/docs/build-with-claude/prompt-caching" }] },
    { id: "p3-aidev", phase: 3, weeks: "35", title: "Desarrollo asistido por IA: Claude Code, MCP y revisión", how: "Construir un servidor MCP pequeño y escribir un post sobre tu flujo", refs: [{ label: "Claude Code docs", url: "https://docs.claude.com/en/docs/claude-code/overview" }, { label: "modelcontextprotocol.io", url: "https://modelcontextprotocol.io" }] },
    { id: "p3-hybrid", phase: 3, weeks: "36", title: "Arquitectura híbrida: Foundation Models primero, API como plan B", how: "Diseñar y explicar cuándo responde el modelo on-device y cuándo el servidor", refs: [{ label: "Eugene Yan: Patterns for LLM-based Systems", url: "https://eugeneyan.com/writing/llm-patterns/" }] },
    { id: "p3-interviews", phase: 3, weeks: "37 a 39", title: "Entrevistas finales y negociación", how: "Simulacros por empresa, repaso de system design y preparación de la negociación", refs: [{ label: "Tech Interview Handbook: Negotiation", url: "https://www.techinterviewhandbook.org/negotiation/" }, { label: "levels.fyi", url: "https://www.levels.fyi" }] },

    { id: "p4-backprop", phase: 4, weeks: "40", title: "Backpropagation desde cero", how: "Escribir micrograd siguiendo el video, sin copiar y pegar", refs: [{ label: "Karpathy: Neural Networks: Zero to Hero", url: "https://karpathy.ai/zero-to-hero.html" }] },
    { id: "p4-pytorch", phase: 4, weeks: "41", title: "PyTorch básico y makemore", how: "Hacer makemore partes 1 y 2", refs: [{ label: "Karpathy: Neural Networks: Zero to Hero", url: "https://karpathy.ai/zero-to-hero.html" }] },
    { id: "p4-transformer", phase: 4, weeks: "42", title: "Transformer desde cero", how: "Construir el GPT pequeño del video y explicar la atención en voz alta", refs: [{ label: "Karpathy: Let's build GPT", url: "https://karpathy.ai/zero-to-hero.html" }, { label: "Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762" }] },
    { id: "p4-mlx", phase: 4, weeks: "43", title: "MLX: arrays, memoria unificada, mlx-lm y mlx-swift", how: "Correr un LLM pequeño en tu Mac y después en una app con mlx-swift", refs: [{ label: "WWDC25: Get started with MLX for Apple silicon", url: "https://developer.apple.com/videos/play/wwdc2025/315/" }, { label: "ml-explore/mlx-swift-examples", url: "https://github.com/ml-explore/mlx-swift-examples" }] },
    { id: "p4-quant", phase: 4, weeks: "44", title: "Cuantización: int8, int4 y palettization", how: "Cuantizar el mismo modelo a 8 y 4 bits y comparar tamaño, latencia y calidad", refs: [{ label: "WWDC24: Bring your machine learning and AI models to Apple silicon", url: "https://developer.apple.com/videos/play/wwdc2024/10159/" }, { label: "coremltools: Optimizing models", url: "https://apple.github.io/coremltools/docs-guides/source/opt-overview.html" }] },
    { id: "p4-lora", phase: 4, weeks: "45", title: "Fine-tuning con LoRA", how: "Afinar un modelo pequeño para categorizar transacciones y compararlo con Create ML", refs: [{ label: "LoRA (paper)", url: "https://arxiv.org/abs/2106.09685" }, { label: "mlx-lm: LoRA", url: "https://github.com/ml-explore/mlx-lm/blob/main/mlx_lm/LORA.md" }] },
    { id: "p4-deploy", phase: 4, weeks: "46", title: "Desplegar el modelo afinado on-device", how: "Medir el modelo afinado en el iPhone con un set de evaluación fijo", refs: [{ label: "Apple: Foundation Models adapter training", url: "https://developer.apple.com/apple-intelligence/foundation-models-adapter/" }] },
    { id: "p4-oss", phase: 4, weeks: "47 y 48", title: "Paquete open source en Swift", how: "Extraer algo reutilizable con tests, documentación y CI; publicarlo en Swift Package Index", refs: [{ label: "Swift Package Index: Add a package", url: "https://swiftpackageindex.com/add-a-package" }] },
    { id: "p4-talk", phase: 4, weeks: "49 y 50", title: "Charla técnica", how: "Preparar 20 minutos sobre ML on-device en iOS y darla en un meetup o en línea", refs: [{ label: "Swift.org: Community", url: "https://www.swift.org/community/" }] },
    { id: "p4-mlsd", phase: 4, weeks: "50 a 52", title: "ML system design", how: "3 simulacros de 60 minutos: recomendador on-device, búsqueda semántica en fotos y asistente híbrido", refs: [{ label: "Stanford CS329S: Machine Learning Systems Design", url: "https://stanford-cs329s.github.io/syllabus.html" }] }
  ],

  days: [
    { date: "2026-12-07", week: "2", phase: 1, topic: "p1-cow", kind: "study", title: "Valor contra referencia: video, parte 1", tasks: ["Banco: preguntas 1 y 2", "Primera mitad de Understanding Swift Performance, anotando cada término que no quede claro", "Buscar una explicación escrita de cada término anotado", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { date: "2026-12-08", week: "2", phase: 1, topic: "p1-cow", kind: "study", title: "Valor contra referencia: video, parte 2", tasks: ["Banco: preguntas 3 y 4", "Terminar el video", "Explicar en voz alta struct contra class con un ejemplo propio", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { date: "2026-12-09", week: "2", phase: 1, topic: "p1-cow", kind: "study", title: "TransactionLog con copy-on-write", tasks: ["Banco: preguntas 5 y 6", "TransactionLog: Storage con Decimal y append mutating con isKnownUniquelyReferenced", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { date: "2026-12-10", week: "2", phase: 1, topic: "p1-cow", kind: "study", title: "Tests de TransactionLog", tasks: ["Banco: pregunta 16", "TransactionLog: count y total", "Los 3 tests de TransactionLog", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { date: "2026-12-11", week: "2", phase: 1, topic: "p1-cow", kind: "study", title: "Revisión y entrega de la semana 2", tasks: ["Banco: repaso de 1 a 6", "Revisión con Claude y commit week-02", "Nota de la semana en notes.md", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { date: "2026-12-12", week: "2", phase: 1, topic: "p1-cow", kind: "test", title: "Quiz 2", tasks: ["Quiz 2: preguntas 1 a 6 y 16, valor contra referencia y copy-on-write", "Repasar los errores", "Anotar la nota en registro.md"], tests: [{ type: "quiz", label: "Quiz 2" }] },
    { date: "2026-12-13", week: "2", phase: 1, topic: "p1-cow", kind: "sunday", title: "Guldr y repaso semanal", tasks: ["Guldr (1 h): listar pantallas y flujos para Instruments", "Repaso semanal en registro.md", "Armar los días de la semana siguiente"] },

    { date: "2026-12-14", week: "3", phase: 1, topic: "p1-arc", kind: "study", title: "ARC y ciclos hechos a propósito", tasks: ["Banco: pregunta 7", "Video ARC in Swift", "3 ciclos (closure, delegate, padre-hijo) con print en deinit", "Entrevistas: video de Big-O de NeetCode"] },
    { date: "2026-12-15", week: "3", phase: 1, topic: "p1-arc", kind: "study", title: "Corregir los ciclos, weak contra unowned", tasks: ["Banco: pregunta 8", "Corregir los 3 ciclos", "[weak self] contra [self] y un caso donde unowned crashea", "Entrevistas: Contains Duplicate con su complejidad"] },
    { date: "2026-12-16", week: "3", phase: 1, topic: "p1-arc", kind: "study", title: "Memory Graph Debugger", tasks: ["Banco: pregunta 9", "Video Detect and diagnose memory issues", "Encontrar los ciclos del lunes con el Memory Graph", "Entrevistas: Valid Anagram"] },
    { date: "2026-12-17", week: "3", phase: 1, topic: "p1-arc", kind: "study", title: "Guldr en Instruments", tasks: ["Banco: pregunta 10", "Guldr en Instruments (Leaks y Allocations)", "Anotar cada fuga", "Entrevistas: llenar la pregunta 15 del banco"] },
    { date: "2026-12-18", week: "3", phase: 1, topic: "p1-arc", kind: "study", title: "Corregir las fugas de Guldr", tasks: ["Banco: repaso de 7 y 8", "Corregir las fugas y verificar con el Memory Graph", "Nota por fuga: cuál, causa y corrección", "Entrevistas: borrador de la historia STAR 1"] },
    { date: "2026-12-19", week: "3", phase: 1, topic: "p1-arc", kind: "test", title: "Quiz 3 y simulacro conductual", tasks: ["Quiz 3: preguntas 7 a 10 y ARC", "Simulacro conductual en inglés con la historia 1", "Anotar ambos en registro.md"], tests: [{ type: "quiz", label: "Quiz 3" }, { type: "simulacro", label: "Simulacro conductual" }] },
    { date: "2026-12-20", week: "3", phase: 1, topic: "p1-arc", kind: "sunday", title: "Guldr y post 1 del blog", tasks: ["Guldr (1 h): fugas pendientes", "Publicar el post Mi plan para ser Senior iOS Engineer (AI/ML)"] },

    { date: "2026-12-21", week: "4", phase: 1, topic: "p1-protocols", kind: "study", title: "Protocolos y associated types", tasks: ["Banco: pregunta 1", "Primera mitad de Embrace Swift generics", "Notas sobre protocolos y associated types", "Entrevistas: Two Sum"] },
    { date: "2026-12-22", week: "4", phase: 1, topic: "p1-protocols", kind: "study", title: "some contra any", tasks: ["Banco: pregunta 2", "Resto del video", "Ejercicio de some contra any y el costo de los existentials", "Entrevistas: Group Anagrams"] },
    { date: "2026-12-23", week: "4", phase: 1, topic: "p1-protocols", kind: "study", title: "Diseño de la capa de datos de Guldr", tasks: ["Banco: pregunta 14", "Video Protocol-Oriented Programming in Swift", "Nota de diseño del protocolo de datos de Guldr", "Entrevistas: borrador de la historia STAR 2"] },
    { date: "2026-12-24", week: "4", phase: 1, topic: "p1-protocols", kind: "minimum", title: "Mínimo de Nochebuena", tasks: ["Preguntas 1 y 2 en voz alta (30 min)"] },
    { date: "2026-12-26", week: "4", phase: 1, topic: "p1-protocols", kind: "test", title: "Quiz 4", tasks: ["Quiz 4: protocolos, genéricos y pregunta 14", "Repasar los errores"], tests: [{ type: "quiz", label: "Quiz 4" }] },
    { date: "2026-12-27", week: "4", phase: 1, topic: "p1-protocols", kind: "sunday", title: "Guldr y repaso semanal", tasks: ["Guldr (1 h)", "Repaso semanal en registro.md"] },

    { date: "2026-12-28", week: "Ligera", phase: 1, topic: "p1-collections", kind: "study", title: "Colecciones", tasks: ["Banco: preguntas que fallaste en los quizzes 2 a 4", "Capítulo Collection Types y la complejidad de cada operación", "Entrevistas: Valid Sudoku"] },
    { date: "2026-12-29", week: "Ligera", phase: 1, topic: "p1-collections", kind: "study", title: "Errores y Codable con Decimal", tasks: ["Banco: repaso de errores de los quizzes", "throws, typed throws y Result; Codable con Decimal", "Entrevistas: Longest Consecutive Sequence"] },
    { date: "2026-12-30", week: "Ligera", phase: 1, topic: "p1-collections", kind: "study", title: "EF SET e historia STAR 3", tasks: ["EF SET (unos 50 minutos)", "Borrador de la historia STAR 3"] },
    { date: "2026-12-31", week: "Ligera", phase: 1, topic: "p1-collections", kind: "minimum", title: "Mínimo de fin de año", tasks: ["30 minutos de banco o descanso"] },
    { date: "2027-01-02", week: "Ligera", phase: 1, topic: "p1-collections", kind: "test", title: "Quiz ligero", tasks: ["Quiz: colecciones, errores y Codable"], tests: [{ type: "quiz", label: "Quiz ligero" }] },
    { date: "2027-01-03", week: "Ligera", phase: 1, topic: "p1-collections", kind: "sunday", title: "Guldr y post 2 del blog", tasks: ["Guldr (1 h)", "Publicar el post 2"] },

    { date: "2027-01-04", week: "5", phase: 1, topic: "p1-generics", kind: "study", title: "Design protocol interfaces", tasks: ["Banco: pregunta 5", "Video Design protocol interfaces in Swift", "Primary associated types", "Entrevistas: Encode and Decode Strings"] },
    { date: "2027-01-05", week: "5", phase: 1, topic: "p1-generics", kind: "study", title: "Type erasure y result builders", tasks: ["Banco: pregunta 6", "Type erasure a mano (un AnyX)", "Video de result builders", "Entrevistas: Product of Array Except Self"] },
    { date: "2027-01-06", week: "5", phase: 1, topic: "p1-generics", kind: "study", title: "Cliente de red genérico", tasks: ["Banco: preguntas 7 y 8", "Protocolo Endpoint y send genérico con async/await", "Entrevistas: repetir Product of Array Except Self"] },
    { date: "2027-01-07", week: "4", phase: 1, topic: "p1-protocols", kind: "study", title: "Implementar el protocolo en Guldr", tasks: ["Banco: pregunta 3", "Implementar el protocolo y un fake en memoria", "Entrevistas: Top K Frequent Elements"] },
    { date: "2027-01-08", week: "4", phase: 1, topic: "p1-protocols", kind: "study", title: "Tests con el fake", tasks: ["Banco: pregunta 4", "Tests con el fake y nota de decisiones", "Entrevistas: repetir sin ayuda los 3 problemas"] },
    { date: "2027-01-09", week: "5", phase: 1, topic: "p1-generics", kind: "test", title: "Examen A", tasks: ["20 preguntas: banco 1 a 10 y semanas 2 a 5", "30 minutos de código", "Anotar la nota y los errores"], tests: [{ type: "exam", label: "Examen A" }] },
    { date: "2027-01-10", week: "5", phase: 1, topic: "p1-generics", kind: "sunday", title: "Tests del cliente de red y revisión mensual", tasks: ["Tests del cliente de red con URLProtocol", "Revisión mensual del plan con el resultado del Examen A"] },
  ],

  weekTemplate: [
    { kind: "study", step: "referencia, parte 1", tasks: ["Banco: 15 min en voz alta", "Primera mitad de la referencia y notas", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { kind: "study", step: "referencia, parte 2", tasks: ["Banco: 15 min en voz alta", "Terminar la referencia y empezar la práctica", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { kind: "study", step: "práctica", tasks: ["Banco: 15 min en voz alta", "Avanzar la práctica: {deliverable}", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { kind: "study", step: "práctica y tests", tasks: ["Banco: 15 min en voz alta", "Tests de la práctica", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { kind: "study", step: "entrega", tasks: ["Banco: 15 min en voz alta", "Terminar y hacer commit: {deliverable}", "Nota de la semana en notes.md", "Entrevistas: 30 min (NeetCode o STAR)"] },
    { kind: "test", step: "pruebas del sábado", tasks: ["Hacer la prueba y anotar la nota", "Repasar los errores"] },
    { kind: "sunday", step: "Guldr y repaso semanal", tasks: ["Guldr: 1 h", "Repaso semanal en registro.md (o post del blog cada dos semanas)", "Armar los días de la semana siguiente"] }
  ],

  weeks: [
    { week: "6", phase: 1, start: "2027-01-11", topic: "p1-conc1", deliverable: "carga en paralelo con TaskGroup y test de cancelación", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro de Swift" }] },
    { week: "7", phase: 1, start: "2027-01-18", topic: "p1-conc2", deliverable: "caché actor con el bug de reentrancy corregido", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "8", phase: 1, start: "2027-01-25", topic: "p1-conc3", deliverable: "un módulo de Guldr en modo Swift 6, con nota de errores", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro mixto" }] },
    { week: "9", phase: 1, start: "2027-02-01", topic: "p1-swiftui", deliverable: "perfil de la vista más lenta de Guldr", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "10", phase: 1, start: "2027-02-08", topic: "p1-testing", deliverable: "tests parametrizados de un ViewModel", tests: [{ type: "exam", label: "Examen B" }] },
    { week: "11", phase: 1, start: "2027-02-15", topic: "p1-perf", deliverable: "un hang de Guldr corregido, con el antes y el después", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro de Swift" }] },
    { week: "12", phase: 1, start: "2027-02-22", topic: "p1-security", deliverable: "wrapper de Keychain testeable", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "13", phase: 1, start: "2027-03-01", topic: "p1-review", deliverable: "historia 8, 30 problemas de NeetCode y EF SET", tests: [{ type: "simulacro", label: "Simulacro de Swift (prueba de paso)" }, { type: "simulacro", label: "Simulacro conductual (prueba de paso)" }, { type: "gate", label: "Prueba de paso de la Fase 1", phase: 1 }] },

    { week: "14", phase: 2, start: "2027-03-08", topic: "p2-mlbasics", deliverable: "ejercicios del Crash Course y explicación grabada de las métricas", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "15", phase: 2, start: "2027-03-15", topic: "p2-gradient", deliverable: "un paso de gradient descent resuelto a mano", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro técnico" }] },
    { week: "16", phase: 2, start: "2027-03-22", topic: "p2-python", deliverable: "notebook con el CSV de prueba limpio", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "17", phase: 2, start: "2027-03-29", topic: "p2-createml", deliverable: "clasificador con precision y recall medidos", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro técnico" }] },
    { week: "18", phase: 2, start: "2027-04-05", topic: "p2-coreml", deliverable: "feature 1 publicada en Guldr", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "19", phase: 2, start: "2027-04-12", topic: "p2-vision", deliverable: "escáner que extrae monto, fecha y comercio", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro técnico" }] },
    { week: "20", phase: 2, start: "2027-04-19", topic: "p2-fm", deliverable: "feature 2 publicada y primeras postulaciones", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "21", phase: 2, start: "2027-04-26", topic: "p2-coreai", deliverable: "comparación de tamaño y latencia de un modelo convertido", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro técnico" }] },
    { week: "22", phase: 2, start: "2027-05-03", topic: "p2-sd1", deliverable: "diseño grabado de una app bancaria offline-first", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "23", phase: 2, start: "2027-05-10", topic: "p2-sd2", deliverable: "diseño grabado de un feed y un chat", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro de system design", passMark: 7 }] },
    { week: "24", phase: 2, start: "2027-05-17", topic: "p2-mlsd", deliverable: "diseño del escáner para 10 millones de usuarios", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "25", phase: 2, start: "2027-05-24", topic: "p2-portfolio", deliverable: "CV actualizado y un post por feature", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro de system design", passMark: 7 }] },
    { week: "26", phase: 2, start: "2027-05-31", topic: "p2-review", deliverable: "3 entrevistas reales, 70 problemas de NeetCode y EF SET", tests: [{ type: "simulacro", label: "Simulacro de system design (prueba de paso)", passMark: 7 }, { type: "gate", label: "Prueba de paso de la Fase 2", phase: 2 }] },

    { week: "27", phase: 3, start: "2027-06-07", topic: "p3-llm", deliverable: "explicación grabada de 3 minutos en inglés", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "28", phase: 3, start: "2027-06-14", topic: "p3-api", deliverable: "script que mide tokens y latencia", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "29", phase: 3, start: "2027-06-21", topic: "p3-fastapi", deliverable: "proxy desplegado", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "30", phase: 3, start: "2027-06-28", topic: "p3-streaming", deliverable: "respuesta token a token en Guldr", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "31", phase: 3, start: "2027-07-05", topic: "p3-tools", deliverable: "asistente con 2 herramientas", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "32", phase: 3, start: "2027-07-12", topic: "p3-rag", deliverable: "preguntas sobre el historial con recuperación", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "33", phase: 3, start: "2027-07-19", topic: "p3-evals", deliverable: "50 casos corriendo en GitHub Actions", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "34", phase: 3, start: "2027-07-26", topic: "p3-prod", deliverable: "filtro de datos personales, caché y log de costos", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "35", phase: 3, start: "2027-08-02", topic: "p3-aidev", deliverable: "servidor MCP y post sobre tu flujo", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "36", phase: 3, start: "2027-08-09", topic: "p3-hybrid", deliverable: "diseño on-device más servidor, grabado", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "37", phase: 3, start: "2027-08-16", topic: "p3-interviews", deliverable: "simulacros por empresa", tests: [{ type: "simulacro", label: "Simulacro" }] },
    { week: "38", phase: 3, start: "2027-08-23", topic: "p3-interviews", deliverable: "110 problemas de NeetCode", tests: [{ type: "simulacro", label: "Simulacro" }] },
    { week: "39", phase: 3, start: "2027-08-30", topic: "p3-interviews", deliverable: "oferta o 3 procesos en etapa final", tests: [{ type: "gate", label: "Prueba de paso de la Fase 3", phase: 3 }] },

    { week: "40", phase: 4, start: "2027-09-06", topic: "p4-backprop", deliverable: "micrograd escrito por ti", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "41", phase: 4, start: "2027-09-13", topic: "p4-pytorch", deliverable: "makemore partes 1 y 2", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "42", phase: 4, start: "2027-09-20", topic: "p4-transformer", deliverable: "GPT pequeño y explicación de la atención", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "43", phase: 4, start: "2027-09-27", topic: "p4-mlx", deliverable: "LLM corriendo en una app con mlx-swift", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "44", phase: 4, start: "2027-10-04", topic: "p4-quant", deliverable: "comparación de 8 y 4 bits", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "45", phase: 4, start: "2027-10-11", topic: "p4-lora", deliverable: "modelo afinado comparado con Create ML", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "46", phase: 4, start: "2027-10-18", topic: "p4-deploy", deliverable: "evaluación del modelo en el iPhone", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "47", phase: 4, start: "2027-10-25", topic: "p4-oss", deliverable: "paquete con tests y CI", tests: [{ type: "quiz", label: "Quiz" }, { type: "simulacro", label: "Simulacro" }] },
    { week: "48", phase: 4, start: "2027-11-01", topic: "p4-oss", deliverable: "paquete publicado en Swift Package Index, con post", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "49", phase: 4, start: "2027-11-08", topic: "p4-talk", deliverable: "diapositivas y ensayo grabado", tests: [{ type: "quiz", label: "Quiz" }] },
    { week: "50", phase: 4, start: "2027-11-15", topic: "p4-talk", deliverable: "charla dada", tests: [{ type: "simulacro", label: "Simulacro de ML system design 1" }] },
    { week: "51", phase: 4, start: "2027-11-22", topic: "p4-mlsd", deliverable: "diseño de búsqueda semántica en fotos", tests: [{ type: "simulacro", label: "Simulacro de ML system design 2" }] },
    { week: "52", phase: 4, start: "2027-11-29", topic: "p4-mlsd", deliverable: "revisión del año en registro.md", tests: [{ type: "simulacro", label: "Simulacro de ML system design 3" }, { type: "gate", label: "Prueba de paso de la Fase 4", phase: 4 }] }
  ],

  neetcode: {
    categories: [
      { name: "Arrays & Hashing", total: 9 }, { name: "Two Pointers", total: 5 }, { name: "Sliding Window", total: 6 },
      { name: "Stack", total: 7 }, { name: "Binary Search", total: 7 }, { name: "Linked List", total: 11 },
      { name: "Trees", total: 15 }, { name: "Heap / Priority Queue", total: 7 }, { name: "Backtracking", total: 9 },
      { name: "Tries", total: 3 }, { name: "Graphs", total: 13 }, { name: "Advanced Graphs", total: 6 },
      { name: "1-D Dynamic Programming", total: 12 }, { name: "2-D Dynamic Programming", total: 11 },
      { name: "Greedy", total: 8 }, { name: "Intervals", total: 6 }, { name: "Math & Geometry", total: 8 },
      { name: "Bit Manipulation", total: 7 }
    ],
    milestones: [
      { count: 30, date: "2027-02-28" },
      { count: 70, date: "2027-05-30" },
      { count: 110, date: "2027-08-29" }
    ]
  },

  star: [
    { id: "star-1", title: "Migración de UIKit a SwiftUI (más de 75 pantallas)", due: "2026-12-18" },
    { id: "star-2", title: "Crash-free rate de 87% a 99%", due: "2026-12-23" },
    { id: "star-3", title: "Cambio de SwiftyRSA al framework Security", due: "2026-12-30" },
    { id: "star-4", title: "Migración de CocoaPods a SPM", due: "2027-01-20" },
    { id: "star-5", title: "Reconocimiento facial con Vision", due: "2027-02-03" },
    { id: "star-6", title: "Liderar el frontend de un producto completo", due: "2027-02-17" },
    { id: "star-7", title: "Un desacuerdo técnico", due: "2027-02-24" },
    { id: "star-8", title: "Un error propio", due: "2027-03-01" }
  ],

  efset: ["2026-12-30", "2027-03-07", "2027-06-06"],

  baseline: { date: "2026-11-19", score: 3.4, label: "Simulacro base" }
};

if (typeof module !== "undefined") module.exports = PLAN;
