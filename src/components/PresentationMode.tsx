import { useState, useEffect, useCallback } from 'react'
import { useStore } from '../store/useStore'

export default function PresentationMode() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [showNotes, setShowNotes] = useState(false)
  const slides = useStore((s) => s.generation.slides)
  const designTokens = useStore((s) => s.generation.designTokens)
  const setView = useStore((s) => s.setView)

  const total = slides.length

  const goNext = useCallback(() => {
    if (currentSlide < total - 1) setCurrentSlide((i) => i + 1)
  }, [currentSlide, total])

  const goPrev = useCallback(() => {
    if (currentSlide > 0) setCurrentSlide((i) => i - 1)
  }, [currentSlide])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
          e.preventDefault()
          goNext()
          break
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault()
          goPrev()
          break
        case 'Escape':
          setView('editor')
          break
        case 'n':
        case 'N':
          setShowNotes((s) => !s)
          break
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [goNext, goPrev, setView])

  if (total === 0) {
    return (
      <div
        style={{
          width: '100vw',
          height: '100vh',
          background: '#000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontFamily: 'Inter, sans-serif',
          fontSize: 18,
        }}
      >
        No slides to present. Press Esc to go back.
      </div>
    )
  }

  const slide = slides[currentSlide]
  const tokens = designTokens
  const bg = slide.layout === 'TITLE'
    ? (tokens?.colors.primary || '#1E40AF')
    : slide.layout === 'SECTION_DIVIDER'
      ? (tokens?.colors.secondary || '#3B82F6')
      : (tokens?.colors.background || '#FFFFFF')
  const textColor = (bg === tokens?.colors.primary || bg === tokens?.colors.secondary || bg === '#1E40AF' || bg === '#3B82F6')
    ? '#FFFFFF'
    : (tokens?.colors.text || '#1F2937')

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, sans-serif',
        position: 'relative',
      }}
    >
      {/* Slide display */}
      <div
        style={{
          width: 'min(90vw, 1200px)',
          aspectRatio: '16 / 9',
          background: bg,
          borderRadius: 8,
          padding: '48px 64px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          position: 'relative',
        }}
      >
        {slide.content.title && (
          <div
            style={{
              fontSize: 36,
              fontWeight: 700,
              color: textColor,
              marginBottom: 24,
              fontFamily: tokens?.typography.headingFont || 'Inter, sans-serif',
            }}
          >
            {slide.content.title}
          </div>
        )}

        {slide.content.bullets && (
          <div style={{ flex: 1 }}>
            {slide.content.bullets.map((b, i) => (
              <div
                key={i}
                style={{
                  fontSize: 22,
                  color: textColor,
                  padding: '8px 0',
                  lineHeight: 1.5,
                  fontFamily: tokens?.typography.bodyFont || 'Inter, sans-serif',
                }}
              >
                • {b}
              </div>
            ))}
          </div>
        )}

        {slide.content.body && !slide.content.bullets && (
          <div
            style={{
              fontSize: 22,
              color: textColor,
              lineHeight: 1.6,
              fontFamily: tokens?.typography.bodyFont || 'Inter, sans-serif',
            }}
          >
            {slide.content.body}
          </div>
        )}

        {slide.content.quote && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
            <div
              style={{
                fontSize: 30,
                fontStyle: 'italic',
                color: textColor,
                textAlign: 'center',
                maxWidth: '80%',
                lineHeight: 1.5,
                fontFamily: tokens?.typography.headingFont || 'Inter, sans-serif',
              }}
            >
              "{slide.content.quote}"
            </div>
            {slide.content.attribution && (
              <div
                style={{
                  fontSize: 18,
                  color: textColor,
                  opacity: 0.7,
                  marginTop: 20,
                  fontFamily: tokens?.typography.bodyFont || 'Inter, sans-serif',
                }}
              >
                — {slide.content.attribution}
              </div>
            )}
          </div>
        )}

        {slide.content.dataPoints && (
          <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: 16, paddingBottom: 20 }}>
            {slide.content.dataPoints.map((dp, i) => {
              const val = parseFloat(dp.value) || 1
              const maxVal = Math.max(...slide.content.dataPoints!.map((d) => parseFloat(d.value) || 1), 1)
              const h = (val / maxVal) * 300
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '100%',
                      height: h,
                      background: tokens?.colors.primary || '#3B82F6',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.3s',
                    }}
                  />
                  <div style={{ fontSize: 12, color: textColor, marginTop: 8, fontFamily: tokens?.typography.bodyFont || 'Inter, sans-serif' }}>
                    {dp.label}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: textColor, fontFamily: tokens?.typography.bodyFont || 'Inter, sans-serif' }}>
                    {dp.value}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Speaker notes */}
      {showNotes && slide.content.speakerNotes && (
        <div
          style={{
            width: 'min(90vw, 1200px)',
            marginTop: 16,
            padding: 16,
            background: 'rgba(255,255,255,0.05)',
            borderRadius: 8,
            color: 'rgba(255,255,255,0.7)',
            fontSize: 14,
            lineHeight: 1.5,
            fontFamily: 'Inter, sans-serif',
            maxHeight: 120,
            overflow: 'auto',
          }}
        >
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 4, fontWeight: 600 }}>PRESENTER NOTES</div>
          {slide.content.speakerNotes}
        </div>
      )}

      {/* Controls overlay */}
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 16,
          alignItems: 'center',
          zIndex: 10,
        }}
      >
        <NavButton onClick={goPrev} disabled={currentSlide === 0}>◀</NavButton>
        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontFamily: 'Inter, sans-serif', minWidth: 80, textAlign: 'center' }}>
          {currentSlide + 1} / {total}
        </span>
        <NavButton onClick={goNext} disabled={currentSlide === total - 1}>▶</NavButton>
        <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.2)', margin: '0 8px' }} />
        <button
          onClick={() => setShowNotes((s) => !s)}
          style={{
            background: showNotes ? 'rgba(255,255,255,0.15)' : 'transparent',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'rgba(255,255,255,0.6)',
            padding: '6px 12px',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 11,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Notes {showNotes ? 'ON' : 'OFF'}
        </button>
        <button
          onClick={() => setView('editor')}
          style={{
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'rgba(255,255,255,0.6)',
            padding: '6px 12px',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 11,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Exit (Esc)
        </button>
      </div>
    </div>
  )
}

function NavButton({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.2)',
        color: disabled ? 'rgba(255,255,255,0.2)' : '#fff',
        padding: '8px 16px',
        borderRadius: 8,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: 16,
        opacity: disabled ? 0.3 : 1,
      }}
    >
      {children}
    </button>
  )
}
