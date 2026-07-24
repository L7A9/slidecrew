import { useState } from 'react'
import { useStore } from '../store/useStore'
import { ExportAgent, type ExportFormat } from '../agents/ExportAgent'

interface ExportDialogProps {
  onClose: () => void
}

export default function ExportDialog({ onClose }: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>('pptx')
  const [exporting, setExporting] = useState(false)
  const [range, setRange] = useState<'all' | 'current'>('all')
  const [pdfQuality, setPdfQuality] = useState<'screen' | 'print'>('screen')
  const [includeNotes, setIncludeNotes] = useState(true)
  const [error, setError] = useState('')

  const generation = useStore((s) => s.generation)
  const settings = useStore((s) => s.settings)
  const handleExport = async () => {
    setExporting(true)
    setError('')

    try {
      const agent = new ExportAgent()
      const title = generation.slides[0]?.structure.title || 'Presentation'
      const result = await agent.execute({
        format,
        slides: generation.slides,
        tokens: generation.designTokens!,
        presentationTitle: title,
      })

      if (result.blob) {
        const url = URL.createObjectURL(result.blob)
        const a = document.createElement('a')
        a.href = url
        a.download = result.filename
        a.click()
        URL.revokeObjectURL(url)
      } else if (result.data) {
        const blob = new Blob([result.data], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = result.filename
        a.click()
        URL.revokeObjectURL(url)
      }
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setExporting(false)
    }
  }

  const formatOptions: { value: ExportFormat; label: string; desc: string }[] = [
    { value: 'pptx', label: 'PPTX', desc: 'PowerPoint format' },
    { value: 'pdf', label: 'PDF', desc: 'Document format' },
    { value: 'tldr', label: '.tldr', desc: 'SlideCrew native' },
  ]

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="glass-dark"
        style={{
          width: 420,
          borderRadius: 16,
          padding: 24,
          color: '#fff',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Export Presentation</div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 8 }}>Format</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {formatOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFormat(opt.value)}
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: format === opt.value ? '2px solid #3B82F6' : '1px solid rgba(255,255,255,0.2)',
                  background: format === opt.value ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.05)',
                  color: '#fff',
                  cursor: 'pointer',
                  textAlign: 'center',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>{opt.label}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 8 }}>Range</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <RangeButton active={range === 'all'} onClick={() => setRange('all')} label="All Slides" />
            <RangeButton active={range === 'current'} onClick={() => setRange('current')} label="Current Slide" />
          </div>
        </div>

        {format === 'pdf' && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 8 }}>PDF Options</label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <RangeButton active={pdfQuality === 'screen'} onClick={() => setPdfQuality('screen')} label="Screen (150dpi)" />
              <RangeButton active={pdfQuality === 'print'} onClick={() => setPdfQuality('print')} label="Print (300dpi)" />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
              <input type="checkbox" checked={includeNotes} onChange={(e) => setIncludeNotes(e.target.checked)} />
              Include speaker notes
            </label>
          </div>
        )}

        {format === 'pptx' && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
              <input type="checkbox" defaultChecked />
              Editable text
            </label>
          </div>
        )}

        {error && (
          <div style={{ fontSize: 12, color: '#EF4444', marginBottom: 12, padding: '8px 12px', background: 'rgba(239,68,68,0.1)', borderRadius: 6 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'transparent',
              color: '#fff',
              cursor: 'pointer',
              fontSize: 13,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: 8,
              border: 'none',
              background: '#3B82F6',
              color: '#fff',
              cursor: exporting ? 'not-allowed' : 'pointer',
              fontSize: 13,
              fontWeight: 600,
              fontFamily: 'Inter, sans-serif',
              opacity: exporting ? 0.6 : 1,
            }}
          >
            {exporting ? 'Exporting...' : 'Export'}
          </button>
        </div>
      </div>
    </div>
  )
}

function RangeButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '8px 12px',
        borderRadius: 6,
        border: active ? '2px solid #3B82F6' : '1px solid rgba(255,255,255,0.15)',
        background: active ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.05)',
        color: '#fff',
        cursor: 'pointer',
        fontSize: 12,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {label}
    </button>
  )
}
