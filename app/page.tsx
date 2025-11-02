'use client'

import { useEffect, useRef, useState } from 'react'

const defaultDiagram = `graph TD
    A[Start] --> B{Is it?}
    B -->|Yes| C[OK]
    C --> D[Rethink]
    D --> B
    B ---->|No| E[End]`

const examples = [
  {
    name: 'Flowchart',
    code: `graph TD
    A[Start] --> B{Is it?}
    B -->|Yes| C[OK]
    C --> D[Rethink]
    D --> B
    B ---->|No| E[End]`
  },
  {
    name: 'Sequence Diagram',
    code: `sequenceDiagram
    participant Alice
    participant Bob
    Alice->>John: Hello John, how are you?
    loop Healthcheck
        John->>John: Fight against hypochondria
    end
    Note right of John: Rational thoughts!
    John-->>Alice: Great!
    John->>Bob: How about you?
    Bob-->>John: Jolly good!`
  },
  {
    name: 'Class Diagram',
    code: `classDiagram
    Animal <|-- Duck
    Animal <|-- Fish
    Animal <|-- Zebra
    Animal : +int age
    Animal : +String gender
    Animal: +isMammal()
    Animal: +mate()
    class Duck{
      +String beakColor
      +swim()
      +quack()
    }
    class Fish{
      -int sizeInFeet
      -canEat()
    }
    class Zebra{
      +bool is_wild
      +run()
    }`
  },
  {
    name: 'State Diagram',
    code: `stateDiagram-v2
    [*] --> Still
    Still --> [*]
    Still --> Moving
    Moving --> Still
    Moving --> Crash
    Crash --> [*]`
  },
  {
    name: 'Gantt Chart',
    code: `gantt
    title A Gantt Diagram
    dateFormat  YYYY-MM-DD
    section Section
    A task           :a1, 2024-01-01, 30d
    Another task     :after a1  , 20d
    section Another
    Task in sec      :2024-01-12  , 12d
    another task      : 24d`
  },
  {
    name: 'Pie Chart',
    code: `pie title Pets adopted by volunteers
    "Dogs" : 386
    "Cats" : 85
    "Rats" : 15`
  }
]

export default function Home() {
  const [code, setCode] = useState(defaultDiagram)
  const [error, setError] = useState<string | null>(null)
  const diagramRef = useRef<HTMLDivElement>(null)
  const [mermaid, setMermaid] = useState<any>(null)

  useEffect(() => {
    import('mermaid').then((m) => {
      m.default.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'loose',
      })
      setMermaid(m.default)
    })
  }, [])

  useEffect(() => {
    const renderDiagram = async () => {
      if (!diagramRef.current || !mermaid) return

      try {
        setError(null)
        diagramRef.current.innerHTML = ''

        const id = 'mermaid-' + Date.now()
        const { svg } = await mermaid.render(id, code)
        diagramRef.current.innerHTML = svg
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to render diagram')
      }
    }

    const debounce = setTimeout(renderDiagram, 300)
    return () => clearTimeout(debounce)
  }, [code, mermaid])

  const loadExample = (exampleCode: string) => {
    setCode(exampleCode)
  }

  const downloadSVG = () => {
    if (!diagramRef.current) return

    const svg = diagramRef.current.querySelector('svg')
    if (!svg) return

    const serializer = new XMLSerializer()
    const svgString = serializer.serializeToString(svg)
    const blob = new Blob([svgString], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = 'diagram.svg'
    a.click()

    URL.revokeObjectURL(url)
  }

  const downloadPNG = () => {
    if (!diagramRef.current) return

    const svg = diagramRef.current.querySelector('svg')
    if (!svg) return

    const canvas = document.createElement('canvas')
    const bbox = svg.getBoundingClientRect()
    canvas.width = bbox.width * 2
    canvas.height = bbox.height * 2

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const serializer = new XMLSerializer()
    const svgString = serializer.serializeToString(svg)
    const img = new Image()

    img.onload = () => {
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      canvas.toBlob((blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'diagram.png'
        a.click()
        URL.revokeObjectURL(url)
      })
    }

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgString)))
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Mermaid Editor</h1>
        <div style={styles.buttons}>
          <button onClick={downloadSVG} style={styles.button}>
            Download SVG
          </button>
          <button onClick={downloadPNG} style={styles.button}>
            Download PNG
          </button>
        </div>
      </header>

      <div style={styles.exampleBar}>
        {examples.map((example) => (
          <button
            key={example.name}
            onClick={() => loadExample(example.code)}
            style={styles.exampleButton}
          >
            {example.name}
          </button>
        ))}
      </div>

      <div style={styles.main}>
        <div style={styles.editorPanel}>
          <h2 style={styles.panelTitle}>Code</h2>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={styles.textarea}
            spellCheck={false}
            placeholder="Enter Mermaid diagram code..."
          />
        </div>

        <div style={styles.previewPanel}>
          <h2 style={styles.panelTitle}>Preview</h2>
          {error ? (
            <div style={styles.error}>
              <strong>Error:</strong> {error}
            </div>
          ) : (
            <div style={styles.diagramContainer} ref={diagramRef} />
          )}
        </div>
      </div>
    </div>
  )
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: '#2c3e50',
    color: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    margin: 0,
  },
  buttons: {
    display: 'flex',
    gap: '0.5rem',
  },
  button: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  exampleBar: {
    display: 'flex',
    gap: '0.5rem',
    padding: '0.75rem 2rem',
    backgroundColor: '#34495e',
    overflowX: 'auto',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  exampleButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#7f8c8d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    whiteSpace: 'nowrap',
    transition: 'background-color 0.2s',
  },
  main: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  editorPanel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'white',
    borderRight: '1px solid #ddd',
  },
  previewPanel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'white',
  },
  panelTitle: {
    margin: 0,
    padding: '1rem 2rem',
    fontSize: '1rem',
    fontWeight: '600',
    color: '#2c3e50',
    borderBottom: '1px solid #ddd',
    backgroundColor: '#ecf0f1',
  },
  textarea: {
    flex: 1,
    padding: '1rem',
    border: 'none',
    fontSize: '0.95rem',
    fontFamily: 'Monaco, Consolas, "Courier New", monospace',
    resize: 'none',
    outline: 'none',
  },
  diagramContainer: {
    flex: 1,
    padding: '2rem',
    overflow: 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    flex: 1,
    padding: '2rem',
    color: '#e74c3c',
    backgroundColor: '#fadbd8',
    borderRadius: '4px',
    margin: '2rem',
  },
}
