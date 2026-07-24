import { useEffect } from 'react'
import { useStore } from './store/useStore'
import { dbSettings } from './lib/db'
import MainEditor from './components/MainEditor'
import SettingsWindow from './components/SettingsWindow'
import PresentationMode from './components/PresentationMode'

function App() {
  const view = useStore((s) => s.view)

  useEffect(() => {
    dbSettings.loadLLMSettings().then((s) => {
      if (s) useStore.getState().updateSettings(s)
    })
    dbSettings.loadPresentationDefaults().then((d) => {
      if (d) useStore.getState().updateDefaults(d)
    })
    dbSettings.loadAdvanced().then((a) => {
      if (a) useStore.getState().updateAdvanced(a)
    })
  }, [])

  switch (view) {
    case 'settings':
      return <SettingsWindow />
    case 'presentation':
      return <PresentationMode />
    default:
      return <MainEditor />
  }
}

export default App
