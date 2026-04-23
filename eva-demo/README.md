# Eva — demo web

Eva es la asistente personal de [María Flores](https://linkedin.com/in/mariafloresgarcia).
Esta es la **demo web**: un chat minimalista pensado para mostrar el tono y
la personalidad de Eva sin tener que instalar nada.

La versión completa (CLI + voz + tool calling con LangGraph) vive en
[otro repo](https://github.com/mflorgar/jarvis-agent) y corre localmente en
macOS. Esa versión sí maneja agenda, notas, recordatorios, revisión de
código, abre apps del Mac, busca en Chrome e integra con Apple Calendar.

## Dos modos

**Modo demo** (por defecto): Eva responde con frases locales pregrabadas.
Sirve para que cualquiera la pruebe sin tener que meter una API key.

**Modo conectado**: pegas tu API key gratuita de Google Gemini y Eva
conversa de verdad contigo. La key vive solo en memoria de la pestaña,
nunca se persiste en disco ni se envía a ningún backend propio.

## Extras

- **Voz** (solo en Chrome o Edge): el botón del micrófono usa la Web
  Speech API del navegador para transcribir lo que dices y pasárselo a
  Eva. No requiere instalar nada ni descargar modelos.
- **TTS**: Eva te contesta hablando, usando la voz del sistema.
- **Historial**: panel lateral con la conversación completa.

## Probarla online

Demo publicada en Vercel: https://eva-mflorgar.vercel.app
*(reemplazar con la URL real tras el deploy)*

## Probarla en local

No hay build ni dependencias. Es un único HTML con el CSS y el JS
embebidos.

```bash
git clone https://github.com/mflorgar/eva-demo.git
cd eva-demo
open index.html           # macOS
# o
xdg-open index.html       # Linux
```

Mejor servida con un server local (algunos navegadores restringen
`file://`):

```bash
cd eva-demo
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Conectar tu propia API key de Gemini

1. Entra en
   [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
   y crea una key gratuita (no requiere tarjeta).
2. En la demo, pulsa el icono del engranaje arriba a la derecha.
3. Pega la key, guarda.
4. La etiqueta de `modo demo` pasa a `conectada` y ya puedes hablar con
   Eva real. Modelo por defecto: `gemini-2.5-flash`.

La key solo se guarda en la variable `state.apiKey` de JavaScript
mientras la pestaña está abierta. Cierras pestaña → key olvidada. No usa
`localStorage`, ni cookies, ni nada persistente.

## Deploy en Vercel

Como es estático, Vercel lo sirve sin ninguna configuración.

Opción A: desde el dashboard

1. Sube este directorio como repo en GitHub (por ejemplo `eva-demo`).
2. Entra en [vercel.com/new](https://vercel.com/new), importa el repo.
3. Deja todo por defecto: framework preset `Other`, build command vacío,
   output directory vacío.
4. Deploy. En ~30 segundos tienes URL pública.

Opción B: con la CLI de Vercel

```bash
npm i -g vercel
cd eva-demo
vercel              # primer deploy, te pide login y nombre de proyecto
vercel --prod       # promociona a producción
```

## Estructura

```
eva-demo/
├── index.html       # demo completa (HTML + CSS + JS en un archivo)
├── README.md        # este archivo
├── .gitignore
└── vercel.json      # config mínima para Vercel
```

## Qué reconoce el modo demo

Por regex básico:

- *hola*
- *¿cómo estás?*
- *gracias*
- *¿qué puedes hacer?*
- *¿qué día es hoy?*
- *cuéntame un chiste*
- *¿quién eres?* / *¿cómo te llamas?*
- *adiós*

Cualquier otra cosa cae a un mensaje que te invita a añadir la API key.

## Por qué una demo separada

La versión local con voz real, LangGraph y tool calling **no tiene
sentido en un navegador**: no hay acceso a Calendar.app, ni al sistema de
archivos, ni a `open -a Calculator`. Esta demo se limita a lo que sí
funciona en un navegador: **conversación básica**, con voz ligera usando
las APIs nativas del browser.

## Licencia

MIT. Ver el repo principal para más contexto.

---

Hecho por [María Flores](https://linkedin.com/in/mariafloresgarcia) · 2026
