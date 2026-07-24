import { useState } from 'react'
import { useStore } from '../store/useStore'
import { isLLMConnected } from '../lib/llm'
import type { ThemeName, NarrativeArc } from '../agents/types'

const themes: { value: ThemeName; label: string }[] = [
  { value: 'corporate', label: 'Corporate' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'creative', label: 'Creative' },
  { value: 'dark', label: 'Dark' },
]

const arcs: { value: NarrativeArc | 'auto'; label: string }[] = [
  { value: 'auto', label: 'Auto-detect' },
  { value: 'pitch', label: 'Pitch Deck' },
  { value: 'educational', label: 'Educational' },
  { value: 'status', label: 'Status Report' },
  { value: 'storytelling', label: 'Storytelling' },
]

export default function SettingsWindow() {
  const settings = useStore((s) => s.settings)
  const updateSettings = useStore((s) => s.updateSettings)
  const defaults = useStore((s) => s.presentationDefaults)
  const updateDefaults = useStore((s) => s.updateDefaults)
  const advanced = useStore((s) => s.advanced)
  const updateAdvanced = useStore((s) => s.updateAdvanced)
  const setView = useStore((s) => s.setView)

  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null)
  const [activeTab, setActiveTab] = useState<'llm' | 'defaults' | 'advanced'>('llm')

  const handleTestConnection = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const ok = await isLLMConnected()
      if (ok) {
        setTestResult({ ok: true, msg: 'Connected successfully' })
      } else {
        setTestResult({ ok: false, msg: 'Could not connect. Check the URL and model name.' })
      }
    } catch (err) {
      setTestResult({ ok: false, msg: err instanceof Error ? err.message : 'Connection failed' })
    } finally {
      setTesting(false)
    }
  }

  const tabStyle = (tab: string): React.CSSProperties => ({
    flex: 1,
    padding: '8px 12px',
    border: 'none',
    background: activeTab === tab ? 'rgba(59,130,246,0.2)' : 'transparent',
    color: activeTab === tab ? '#60A5FA' : 'rgba(255,255,255,0.6)',
    cursor: 'pointer',
    fontSize: 12,
    fontWeight: activeTab === tab ? 600 : 400,
    fontFamily: 'Inter, sans-serif',
    borderRadius: 6,
    borderBottom: activeTab === tab ? '2px solid #3B82F6' : '2px solid transparent',
  })

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#0F172A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div
        style={{
          width: 560,
          maxHeight: '90vh',
          overflow: 'auto',
          background: '#1E293B',
          borderRadius: 16,
          padding: 32,
          color: '#fff',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Settings</h1>
          <button
            onClick={() => setView('editor')}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255,255,255,0.5)',
              cursor: 'pointer',
              fontSize: 20,
              padding: '4px 8px',
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: 4 }}>
          <button style={tabStyle('llm')} onClick={() => setActiveTab('llm')}>LLM Provider</button>
          <button style={tabStyle('defaults')} onClick={() => setActiveTab('defaults')}>Defaults</button>
          <button style={tabStyle('advanced')} onClick={() => setActiveTab('advanced')}>Advanced</button>
        </div>

        {activeTab === 'llm' && (
          <div>
            <Field label="Base URL">
              <input
                type="text"
                value={settings.baseUrl}
                onChange={(e) => updateSettings({ baseUrl: e.target.value })}
                placeholder="http://localhost:11434/v1"
              />
            </Field>
            <Field label="API Key (optional)">
              <input
                type="password"
                value={settings.apiKey}
                onChange={(e) => updateSettings({ apiKey: e.target.value })}
                placeholder="sk-..."
              />
            </Field>
            <Field label="Model">
              <input
                type="text"
                value={settings.model}
                onChange={(e) => updateSettings({ model: e.target.value })}
                placeholder="llama3.1 or gpt-4o"
              />
            </Field>
            <Field label={`Temperature: ${settings.temperature}`}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.temperature}
                onChange={(e) => updateSettings({ temperature: parseFloat(e.target.value) })}
                style={{ width: '100%' }}
              />
            </Field>
            <Field label="Max Tokens">
              <input
                type="number"
                value={settings.maxTokens}
                onChange={(e) => updateSettings({ maxTokens: parseInt(e.target.value) || 4096 })}
                min={512}
                max={32768}
                step={512}
              />
            </Field>
            <div style={{ marginTop: 16 }}>
              <button
                onClick={handleTestConnection}
                disabled={testing}
                style={{
                  padding: '10px 20px',
                  borderRadius: 8,
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: testing ? 'rgba(255,255,255,0.1)' : 'rgba(59,130,246,0.3)',
                  color: '#fff',
                  cursor: testing ? 'not-allowed' : 'pointer',
                  fontSize: 13,
                  fontFamily: 'Inter, sans-serif',
                  opacity: testing ? 0.6 : 1,
                }}
              >
                {testing ? 'Testing...' : 'Test Connection'}
              </button>
              {testResult && (
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 12,
                    color: testResult.ok ? '#10B981' : '#EF4444',
                    padding: '6px 10px',
                    background: testResult.ok ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                    borderRadius: 6,
                  }}
                >
                  {testResult.msg}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'defaults' && (
          <div>
            <Field label={`Default Slide Count: ${defaults.defaultSlideCount}`}>
              <input
                type="range"
                min="3"
                max="20"
                value={defaults.defaultSlideCount}
                onChange={(e) => updateDefaults({ defaultSlideCount: parseInt(e.target.value) })}
                style={{ width: '100%' }}
              />
            </Field>
            <Field label="Default Theme">
              <select
                value={defaults.defaultTheme}
                onChange={(e) => updateDefaults({ defaultTheme: e.target.value as ThemeName })}
              >
                {themes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Narrative Arc">
              <select
                value={defaults.narrativeArc}
                onChange={(e) => updateDefaults({ narrativeArc: e.target.value as NarrativeArc | 'auto' })}
              >
                {arcs.map((a) => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Language">
              <select
                value={defaults.language}
                onChange={(e) => updateDefaults({ language: e.target.value })}
              >
                <option value="auto">Auto-detect</option>
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="ja">Japanese</option>
                <option value="de">German</option>
              </select>
            </Field>
          </div>
        )}

        {activeTab === 'advanced' && (
          <div>
            <Field label="Agent Verbosity">
              <select
                value={advanced.agentVerbosity}
                onChange={(e) => updateAdvanced({ agentVerbosity: e.target.value as 'concise' | 'detailed' })}
              >
                <option value="concise">Concise</option>
                <option value="detailed">Detailed</option>
              </select>
            </Field>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
                <input
                  type="checkbox"
                  checked={advanced.gatesEnabled}
                  onChange={(e) => updateAdvanced({ gatesEnabled: e.target.checked })}
                />
                Enable human-in-the-loop gates
              </label>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginLeft: 24, marginTop: 4 }}>
                Pauses after each stage to let you review and edit
              </div>
            </div>
            <Field label="Cache Directory">
              <input
                type="text"
                value={advanced.cacheDir}
                onChange={(e) => updateAdvanced({ cacheDir: e.target.value })}
                placeholder="Default (app data directory)"
              />
            </Field>
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', display: 'block', marginBottom: 6 }}>
        {label}
      </label>
      {children}
      <style>{`
        input[type="text"], input[type="password"], input[type="number"], select {
          width: 100%;
          padding: 8px 12px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.15);
          background: rgba(0,0,0,0.3);
          color: #fff;
          font-size: 13px;
          font-family: Inter, sans-serif;
          outline: none;
          transition: border-color 0.2s;
          box-sizing: border-box;
        }
        input:focus, select:focus {
          border-color: #3B82F6;
        }
        input[type="range"] {
          accent-color: #3B82F6;
          height: 6px;
        }
        select option {
          background: #1E293B;
          color: #fff;
        }
      `}</style>
    </div>
  )
}
