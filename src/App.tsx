import './App.css'
import { useRef, useState } from 'react'
import { ViewerCanvas } from './components/ViewerCanvas'
import { SidePanel } from './components/SidePanel'
import { ViewControls } from './components/ViewControls'
import { PreviewButtons } from './components/PreviewButtons'
import { AnimationControls } from './components/AnimationControls'
import { ToastPopup } from './components/ToastPopup'
import { StartScreen } from './components/StartScreen'
import { SceneManager } from './core/SceneManager'


function App() {
  const sceneManagerRef = useRef<SceneManager | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [preview, setPreview] = useState({ wireframe: false, uvChecker: false, normal: false, roughness: false, metalness: false, matcap: false, vertexNormals:false })
  const [loaded, setLoaded] = useState(false)
  const [loading, setLoading] = useState(false)

  // Helpers to bridge to SceneManager instance owned by ViewerCanvas
  const attachSceneManager = (sm: SceneManager) => {
    sceneManagerRef.current = sm
    sm.onModelLoaded = () => {
      setLoading(false)
      setLoaded(true)
    }
  }

  // Render ViewerCanvas and overlay UI
  return (
    <>
      <ViewerCanvas onReady={attachSceneManager} />

      {!loaded && (
        <StartScreen
          loading={loading}
          onDrop={async (dt) => {
            try {
              setLoading(true)
              await sceneManagerRef.current?.ingestDroppedFolder(dt)
            } catch (e: any) {
              setLoading(false)
              console.error('Error in onDrop:', e);
              setToast(e?.message || 'Failed to load dropped content')
            }
          }}
          onPickFolder={async (files) => {
            try {
              setLoading(true)
              await sceneManagerRef.current?.ingestPickedFiles(files)
            } catch (e: any) {
              setLoading(false)
              console.error('Error in onPickFolder:', e);
              setToast(e?.message || 'Failed to load folder')
            }
          }}
          onPickFiles={async (files) => {
            try {
              setLoading(true)
              await sceneManagerRef.current?.ingestPickedFiles(files)
            } catch (e: any) {
              setLoading(false)
              console.error('Error in onPickFiles:', e);
              setToast(e?.message || 'Failed to load files')
            }
          }}
        />
      )}

      {loaded && (
        <>
          <SidePanel
            onSelectTexture={(kind, file) => {
              const blob = URL.createObjectURL(file)
              sceneManagerRef.current?.applyTexture(kind, blob)
            }}
            onPickColor={(hex) => sceneManagerRef.current?.setSTLColor(hex)}
          />

          <ViewControls onView={(v) => sceneManagerRef.current?.setView(v)} />

          <PreviewButtons
            state={preview}
            onToggle={(key) => {
              const next = { ...preview, [key]: !preview[key] }
              setPreview(next)
              if (key === 'wireframe') sceneManagerRef.current?.toggleWireframe(next.wireframe)
              if (key === 'uvChecker') sceneManagerRef.current?.toggleUVChecker(next.uvChecker)
              if (key === 'normal') sceneManagerRef.current?.toggleNormal(next.normal)
              if (key === 'roughness') sceneManagerRef.current?.toggleRoughness(next.roughness)
              if (key === 'metalness') sceneManagerRef.current?.toggleMetalness(next.metalness)
              if (key === 'matcap') sceneManagerRef.current?.toggleMatcap(next.matcap)
              if (key === 'vertexNormals') sceneManagerRef.current?.toggleVertexNormals(next.vertexNormals)
            }}
          />

          <AnimationControls
            onPlay={() => sceneManagerRef.current?.playAnimations()}
            onPause={() => sceneManagerRef.current?.pauseAnimations()}
            onReset={() => sceneManagerRef.current?.resetAnimations()}
          />
        </>
      )}

      <ToastPopup message={toast} onClose={() => { console.log('Toast closed'); setToast(null); }} />
    </>
  )
}

export default App
