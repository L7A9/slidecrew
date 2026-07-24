import { useRef, useCallback, useState } from 'react'
import { Tldraw, type Editor } from 'tldraw'
import 'tldraw/tldraw.css'
import { useStore } from '../store/useStore'
import { PresentationCrew } from '../agents/PresentationCrew'
import CommandBar from './CommandBar'
import AgentPanel from './AgentPanel'
import Toolbar from './Toolbar'

let crewInstance: PresentationCrew | null = null

function getCrew(): PresentationCrew {
  if (!crewInstance) {
    crewInstance = new PresentationCrew()
  }
  return crewInstance
}

export default function MainEditor() {
  const editorRef = useRef<Editor | null>(null)
  const generation = useStore((s) => s.generation)
  const setView = useStore((s) => s.setView)

  const handleMount = useCallback((editor: Editor) => {
    editorRef.current = editor
  }, [])

  const handleSubmit = useCallback(async (prompt: string) => {
    if (!editorRef.current) return
    const crew = getCrew()
    try {
      await crew.run(prompt)
    } catch (err) {
      console.error('Crew failed:', err)
    }
  }, [])

  const handleCancel = useCallback(() => {
    getCrew().cancel()
  }, [])

  const handlePause = useCallback(() => {
    getCrew().pause()
  }, [])

  const handleResume = useCallback(() => {
    getCrew().resume()
  }, [])

  const isLoading = generation.status === 'running' || generation.status === 'paused'

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Tldraw
        onMount={handleMount}
        autoFocus
        inferDarkMode={false}
      />

      <Toolbar onSettingsClick={() => setView('settings')} />

      <CommandBar
        onSubmit={handleSubmit}
        isLoading={isLoading}
        disabled={generation.status === 'running'}
      />

      <AgentPanel
        onCancel={handleCancel}
        onPause={handlePause}
        onResume={handleResume}
      />
    </div>
  )
}
