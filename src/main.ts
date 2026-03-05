import './style.css'

interface ISpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  onstart: (() => void) | null
  onend: (() => void) | null
  onresult: ((event: any) => void) | null
}

const app = document.querySelector<HTMLDivElement>('#app')!

app.innerHTML = `
  <div class="container">
    <h1>Voice Converter</h1>

    <div class="selectors">
      <select id="languageSelect"></select>
      <select id="voiceTypeSelect">
        <option value="female">Female</option>
        <option value="male">Male</option>
        <option value="child">Child</option>
      </select>
      <select id="voiceSelect"></select>
    </div>

    <textarea id="textArea" placeholder="Your speech will appear here..."></textarea>

    <div class="file-section">
  <input id="fileNameInput" type="text" placeholder="Enter file name (without extension)" />
</div>

<div class="buttons">
  <button id="startBtn">Start</button>
  <button id="stopBtn" disabled>Stop</button>
  <button id="speakBtn">Speak</button>
  <button id="copyBtn">Copy Text</button>
  <button id="downloadBtn">Download MP3</button>
  <button id="clearBtn">Clear</button>
</div>

    <p id="status" class="status"></p>
  </div>
`

// Get elements
const textArea = document.getElementById('textArea') as HTMLTextAreaElement
const startBtn = document.getElementById('startBtn') as HTMLButtonElement
const stopBtn = document.getElementById('stopBtn') as HTMLButtonElement
const speakBtn = document.getElementById('speakBtn') as HTMLButtonElement
const clearBtn = document.getElementById('clearBtn') as HTMLButtonElement
const status = document.getElementById('status') as HTMLParagraphElement
const languageSelect = document.getElementById('languageSelect') as HTMLSelectElement
const voiceTypeSelect = document.getElementById('voiceTypeSelect') as HTMLSelectElement
const voiceSelect = document.getElementById('voiceSelect') as HTMLSelectElement
const downloadBtn = document.getElementById('downloadBtn') as HTMLButtonElement
const fileNameInput = document.getElementById('fileNameInput') as HTMLInputElement
const copyBtn = document.getElementById('copyBtn') as HTMLButtonElement

// Speech Recognition Setup
const SpeechRecognition =
  (window as any).SpeechRecognition ||
  (window as any).webkitSpeechRecognition

if (!SpeechRecognition) {
  alert("Speech Recognition not supported in this browser")
  throw new Error("SpeechRecognition not supported")
}

const recognition: ISpeechRecognition = new SpeechRecognition()

recognition.continuous = false
recognition.lang = 'en-US'
recognition.interimResults = false

recognition.onstart = () => {
  status.textContent = "Listening..."
  startBtn.disabled = true
  stopBtn.disabled = false
}

recognition.onend = () => {
  status.textContent = ""
  startBtn.disabled = false
  stopBtn.disabled = true
}

recognition.onresult = (event: any) => {
  const transcript = event.results[0][0].transcript
  textArea.value = transcript
}

const languages = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'ur-PK', label: 'Urdu (Pakistan)' },
  { code: 'hi-IN', label: 'Hindi (India)' }
]

languages.forEach(lang => {
  const option = document.createElement('option')
  option.value = lang.code
  option.textContent = lang.label
  languageSelect.appendChild(option)
})

languageSelect.value = 'en-US'
recognition.lang = languageSelect.value

languageSelect.addEventListener('change', () => {
  recognition.lang = languageSelect.value
  loadVoices()
})

// Button Actions
copyBtn.addEventListener('click', async () => {
  if (!textArea.value) return

  try {
    await navigator.clipboard.writeText(textArea.value)
    copyBtn.textContent = "Copied!"

    setTimeout(() => {
      copyBtn.textContent = "Copy Text"
    }, 1500)

  } catch (error) {
    alert("Copy failed")
  }
})

startBtn.addEventListener('click', () => {
  recognition.start()
})

stopBtn.addEventListener('click', () => {
  recognition.stop()
})

speakBtn.addEventListener('click', () => {
  if (!textArea.value) return

  const utterance = new SpeechSynthesisUtterance(textArea.value)

  const selectedVoice = availableVoices.find(
    v => v.name === voiceSelect.value
  )

  if (selectedVoice) {
    utterance.voice = selectedVoice
  }

  const voiceType = voiceTypeSelect.value

  if (voiceType === 'child') {
    utterance.pitch = 1.8
    utterance.rate = 1.1
  }
  else if (voiceType === 'female') {
    utterance.pitch = 1.3
    utterance.rate = 1
  }
  else {
    utterance.pitch = 1
    utterance.rate = 1
  }

  speechSynthesis.speak(utterance)
})

clearBtn.addEventListener('click', () => {
  textArea.value = ""
  speechSynthesis.cancel()
})

downloadBtn.addEventListener('click', generateAndRecord)

let availableVoices: SpeechSynthesisVoice[] = []

function loadVoices() {
  availableVoices = speechSynthesis.getVoices()

  const selectedLang = languageSelect.value
  const selectedType = voiceTypeSelect.value

  voiceSelect.innerHTML = ""

  let filteredVoices = availableVoices.filter(v =>
    v.lang === selectedLang
  )

  // Basic heuristic filtering
  if (selectedType === 'female') {
    filteredVoices = filteredVoices.filter(v =>
      v.name.toLowerCase().includes('female') ||
      v.name.toLowerCase().includes('woman')
    )
  }

  if (selectedType === 'male') {
    filteredVoices = filteredVoices.filter(v =>
      v.name.toLowerCase().includes('male') ||
      v.name.toLowerCase().includes('man')
    )
  }

  if (selectedType === 'child') {
    filteredVoices = filteredVoices.filter(v =>
      v.name.toLowerCase().includes('child') ||
      v.name.toLowerCase().includes('kid')
    )
  }

  // If filtering removes everything, fallback
  if (filteredVoices.length === 0) {
    filteredVoices = availableVoices.filter(v => v.lang === selectedLang)
  }

  filteredVoices.forEach(voice => {
    const option = document.createElement('option')
    option.value = voice.name
    option.textContent = voice.name
    voiceSelect.appendChild(option)
  })
}

speechSynthesis.onvoiceschanged = loadVoices
voiceTypeSelect.addEventListener('change', loadVoices)

let mediaRecorder: MediaRecorder
let audioChunks: Blob[] = []

async function generateAndRecord() {
  if (!textArea.value) return

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const audioContext = new AudioContext()
  const source = audioContext.createMediaStreamSource(stream)

  const destination = audioContext.createMediaStreamDestination()
  source.connect(destination)

  mediaRecorder = new MediaRecorder(destination.stream)
  audioChunks = []

  mediaRecorder.ondataavailable = (event) => {
    audioChunks.push(event.data)
  }

  mediaRecorder.start()

  mediaRecorder.onstop = () => {
    const audioBlob = new Blob(audioChunks, { type: 'audio/webm' })
    const url = URL.createObjectURL(audioBlob)

    const a = document.createElement('a')
    a.href = url

    const customName = fileNameInput.value.trim()
    const fileName = customName ? `${customName}.mp3` : 'speech.mp3'

    a.download = fileName
    a.click()

    URL.revokeObjectURL(url)
  }

  const utterance = new SpeechSynthesisUtterance(textArea.value)

  const selectedVoice = availableVoices.find(
    v => v.name === voiceSelect.value
  )

  if (selectedVoice) {
    utterance.voice = selectedVoice
  }

  utterance.onend = () => {
    mediaRecorder.stop()
    stream.getTracks().forEach(track => track.stop())
  }

  speechSynthesis.speak(utterance)
}