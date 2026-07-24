import { useState, useRef, useEffect } from 'react'

interface CommandBarProps {
  onSubmit: (prompt: string) => void
  isLoading: boolean
  disabled: boolean
}

export default function CommandBar({ onSubmit, isLoading, disabled }: CommandBarProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        if (value.trim() && !disabled) {
          onSubmit(value.trim())
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [value, disabled, onSubmit])

  const handleSubmit = () => {
    if (value.trim() && !disabled) {
      onSubmit(value.trim())
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10001,
        width: 'min(700px, 90vw)',
      }}
    >
      <div
        className="glass"
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 8,
          padding: '8px 12px',
          borderRadius: 16,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }}
      >
        <textarea
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Describe your presentation... (e.g., '10-slide investor pitch for a sustainable packaging startup')"
          rows={1}
          disabled={disabled}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: 'inherit',
            fontSize: 15,
            fontFamily: 'Inter, sans-serif',
            resize: 'none',
            padding: '4px 0',
            minHeight: 28,
            maxHeight: 80,
            lineHeight: 1.4,
          }}
          onInput={(e) => {
            const el = e.currentTarget
            el.style.height = 'auto'
            el.style.height = Math.min(el.scrollHeight, 80) + 'px'
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSubmit()
            }
          }}
        />
        <button
          onClick={handleSubmit}
          disabled={disabled || !value.trim()}
          style={{
            background: disabled ? 'rgba(255,255,255,0.1)' : '#3B82F6',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            padding: '8px 12px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            fontSize: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
            opacity: disabled || !value.trim() ? 0.5 : 1,
            flexShrink: 0,
          }}
          title="Send (Ctrl+Enter)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
      {isLoading && (
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', fontFamily: 'Inter, sans-serif' }}>
            Press Esc to cancel
          </span>
        </div>
      )}
    </div>
  )
}
