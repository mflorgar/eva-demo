# Eva — demo web

Eva es la asistente personal de [María Flores](https://linkedin.com/in/mariafloresgarcia).
Esta es la **demo web**: un chat minimalista pensado para mostrar el tono y
la personalidad de Eva sin tener que instalar nada.

La versión completa (CLI + voz + tool calling con LangGraph) vive en
[otro repo](https://github.com/mflorgar/jarvis-agent) y corre localmente en
macOS. Esa versión sí maneja agenda, notas, recordatorios, revisión de
código, abre apps del Mac, busca en Chrome e integra con Apple Calendar.

## Cómo funciona

El frontend es un único `index.html` (HTML + CSS + JS embebidos, sin
build). La conversación de verdad la sirve una **Vercel Serverless
Function** en `/api/chat.js` que proxea a Google Gemini usando una API
key guardada en una **variable de entorno** del proyecto
(`GEMINI_API_KEY`). La key nunca llega al navegador.

Tres caminos posibles, en orden de prioridad:

1. **Por defecto** — el frontend llama a `/api/chat`, que usa la key del
   servidor. El visitante prueba Eva sin instalar nada ni pegar credenciales.
   Hay rate limit de 30 mensajes por hora por IP para evitar abuso.
2. **API key personal** (opcional) — el visitante puede pegar su propia
   key de Gemini en el icono del engranaje. En ese caso el frontend llama
   a Gemini directamente y la key del servidor ni se toca. La key del
   visitante vive solo en memoria de la pestaña.
3. **Modo demo offline** — si el servidor no está configurado y el
   visitante no pegó key, Eva responde con un banco de frases pregrabadas
   (regex en español e inglés).

## Toggles

- **Idioma ES | EN** — arriba a la derecha. Cambia toda la UI, los chips de
  sugerencias, el system prompt de Eva, el reconocimiento de voz y la
  voz de TTS.
- **Mute de voz** — icono de altavoz. Eva responde igual, pero deja de
  hablar.
- **Historial** — panel lateral con la conversación completa.

## Voz

- **STT** (transcripción de tu voz): usa la Web Speech API del
  navegador. Solo en Chrome o Edge. Sin instalar nada.
- **TTS** (Eva habla): usa `speechSynthesis` con la voz del sistema.
  Mute con el botón del altavoz.

## Probarla en local

No hay build ni dependencias para el frontend. Para probar la demo
completa con `/api/chat` necesitas la CLI de Vercel:

```bash
git clone https://github.com/mflorgar/eva-demo.git
cd eva-demo
echo "GEMINI_API_KEY=tu_key_de_gemini" > .env.local
npx vercel dev    # arranca el frontend + las funciones en localhost:3000
```

O, sin la serverless function, abrir solo el HTML estático (Eva caerá a
modo demo offline a menos que pegues una API key personal):

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Deploy en Vercel

1. Sube este directorio como repo en GitHub.
2. Importa en [vercel.com/new](https://vercel.com/new). Framework preset
   `Other`, build command vacío, output directory vacío. Vercel detecta
   `/api/chat.js` automáticamente como serverless function (Node).
3. En **Project → Settings → Environment Variables** añade:
   ```
   GEMINI_API_KEY = AIza...
   ```
   (Crea la key gratis en
   [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey).)
4. Deploy.

Tras el primer deploy, todas las visitas usan la key del servidor. Para
desactivar la key compartida, basta con borrar la env var: la demo cae a
modo offline / BYO key.

## Estructura

```
eva-demo/
├── index.html       # frontend completo (HTML + CSS + JS)
├── api/
│   └── chat.js      # serverless function que proxea a Gemini
├── vercel.json      # config mínima
├── .gitignore
└── README.md
```

## Qué reconoce el modo offline

Cuando no hay servidor ni API key personal, Eva responde por regex.
Cubre saludos, presentación, capacidades, preguntas sobre María, sobre
el modelo y el stack, despedidas, agradecimientos, peticiones de acciones
(con explicación de que esas viven en la versión local), chistes y
algunas tonterías de small talk. Todo en español e inglés. Cualquier
cosa fuera del banco cae a un mensaje invitando a usar la key.

## Por qué una demo separada

La versión local con voz real, LangGraph y tool calling **no tiene
sentido en un navegador**: no hay acceso a Calendar.app, ni al sistema de
archivos, ni a `open -a Calculator`. Esta demo se limita a lo que sí
funciona en un navegador: **conversación**, con voz ligera usando las
APIs nativas del browser.

## Licencia

MIT. Ver el repo principal para más contexto.

---

Hecho por [María Flores](https://linkedin.com/in/mariafloresgarcia) · 2026
