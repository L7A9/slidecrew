import { useState } from 'react'
import { useStore } from '../store/useStore'
import type { AgentStatus } from '../agents/types'

interface AgentPanelProps {
  onCancel: () => void
  onPause: () => void
  onResume: () => void
}

const AGENTS_ORDER = ['IntentAgent', 'ResearchAgent', 'StructureAgent', 'ContentAgent', 'DesignAgent', 'TldrawAgent']

const AGENT_LABELS: Record<string, string> = {
  IntentAgent: 'Intent Analysis',
  ResearchAgent: 'Research',
  StructureAgent: 'Structure',
  ContentAgent: 'Content Writing',
  DesignAgent: 'Design',
  TldrawAgent: 'Canvas Build',
}

function StatusIcon({ status }: { status?: AgentStatus }) {
  switch (status) {
    case 'working':
      return (
        <span style={{ display: 'inline-flex', gap: 2 }}>
          <span className="thinking-dot" style={{ width: 4, height: 4, borderRadius: '50%', background: '#3B82F6' }} />
          <span className="thinking-dot" style={{ width: 4, height: 4, borderRadius: '50%', background: '#3B82F6' }} />
          <span className="thinking-dot" style={{ width: 4, height: 4, borderRadius: '50%', background: '#3B82F6' }} />
        </span>
      )
    case 'completed':
      return <span style={{ color: '#10B981' }}>✓</span>
    case 'error':
      return <span style={{ color: '#EF4444' }}>✕</span>
    default:
      return <span style={{ color: 'rgba(255,255,255,0.3)' }}>○</span>
  }
}

export default function AgentPanel({ onCancel, onPause, onResume }: AgentPanelProps) {
  const generation = useStore((s) => s.generation)
  const [collapsed, setCollapsed] = useState(false)

  const status = generation.status
  const isRunning = status === 'running'
  const isPaused = status === 'paused'

  const currentAgentThoughts = generation.agentThoughts
  const lastThoughts: [string, string][] = []
  for (const name of AGENTS_ORDER) {
    const thoughts = currentAgentThoughts[name]
    if (thoughts && thoughts.length > 0) {
      lastThoughts.push([name, thoughts[thoughts.length - 1]])
    }
  }
  const recentThoughts = lastThoughts.slice(-3)

  return (
    <div
      style={{
        position: 'fixed',
        right: collapsed ? 0 : 16,
        top: 60,
        zIndex: 10001,
        width: collapsed ? 40 : 280,
        transition: 'width 0.3s',
      }}
    >
      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{
          position: 'absolute',
          left: collapsed ? 0 : -24,
          top: 8,
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: '#fff',
          borderRadius: '6px 0 0 6px',
          padding: '4px 6px',
          cursor: 'pointer',
          fontSize: 12,
          zIndex: 10002,
        }}
      >
        {collapsed ? '◀' : '▶'}
      </button>

      {!collapsed && (
        <div
          className="glass-dark"
          style={{
            borderRadius: 12,
            padding: 16,
            maxHeight: 'calc(100vh - 200px)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'Inter, sans-serif' }}>
              Agent Crew
            </span>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, fontFamily: 'Inter, sans-serif' }}>
              {generation.progress}%
            </span>
          </div>

          {/* Progress bar */}
          <div style={{ height: 3, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginBottom: 12 }}>
            <div
              style={{
                height: '100%',
                width: `${generation.progress}%`,
                background: 'linear-gradient(90deg, #3B82F6, #8B5CF6)',
                borderRadius: 2,
                transition: 'width 0.3s',
              }}
            />
          </div>

          {/* Agent list */}
          <div style={{ flex: 1, overflow: 'auto', marginBottom: 12 }}>
            {AGENTS_ORDER.map((name) => (
              <div
                key={name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 4px',
                  borderRadius: 6,
                  fontSize: 12,
                  color: generation.agents[name] === 'completed'
                    ? 'rgba(255,255,255,0.8)'
                    : generation.agents[name] === 'working'
                      ? '#60A5FA'
                      : 'rgba(255,255,255,0.4)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                <StatusIcon status={generation.agents[name]} />
                <span>{AGENT_LABELS[name] || name}</span>
              </div>
            ))}
          </div>

          {/* Current thoughts */}
          {recentThoughts.length > 0 && (
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 8, marginBottom: 8 }}>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginBottom: 4, fontFamily: 'Inter, sans-serif' }}>
                THOUGHT STREAM
              </div>
              {recentThoughts.map(([name, thought], i) => (
                <div
                  key={i}
                  style={{
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.6)',
                    fontFamily: 'Inter, sans-serif',
                    lineHeight: 1.4,
                    marginBottom: 4,
                    padding: '4px 6px',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: 4,
                  }}
                >
                  <span style={{ color: '#60A5FA', fontWeight: 500 }}>{name}:</span>{' '}
                  {thought}
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {generation.error && (
            <div
              style={{
                fontSize: 11,
                color: '#EF4444',
                fontFamily: 'Inter, sans-serif',
                marginBottom: 8,
                padding: '6px 8px',
                background: 'rgba(239,68,68,0.1)',
                borderRadius: 4,
                lineHeight: 1.4,
              }}
            >
              {generation.error}
            </div>
          )}

          {/* Controls */}
          {(isRunning || isPaused) && (
            <div style={{ display: 'flex', gap: 6 }}>
              {isRunning && (
                <button
                  onClick={onPause}
                  style={{
                    flex: 1,
                    padding: '6px 12px',
                    fontSize: 11,
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 6,
                    color: '#fff',
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  Pause
                </button>
              )}
              {isPaused && (
                <button
                  onClick={onResume}
                  style={{
                    flex: 1,
                    padding: '6px 12px',
                    fontSize: 11,
                    background: '#3B82F6',
                    border: 'none',
                    borderRadius: 6,
                    color: '#fff',
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  Resume
                </button>
              )}
              <button
                onClick={onCancel}
                style={{
                  flex: 1,
                  padding: '6px 12px',
                  fontSize: 11,
                  background: 'rgba(239,68,68,0.3)',
                  border: '1px solid rgba(239,68,68,0.4)',
                  borderRadius: 6,
                  color: '#FCA5A5',
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
