import { Expand, LocateFixed, Maximize2, Minus, Plus } from 'lucide-react'
import { useMap } from 'react-leaflet'
import { GOA_CENTER } from '../../utils/mapUtils'

interface MapControlsProps { hasRoutes: boolean }

export function MapControls({ hasRoutes }: MapControlsProps) {
  const map = useMap()
  const fitRoutes = () => window.dispatchEvent(new CustomEvent('tracking-fit-routes'))
  const reset = () => map.setView(GOA_CENTER, 12)
  const toggleFullscreen = () => {
    const container = map.getContainer()
    if (!document.fullscreenElement) container.requestFullscreen?.()
    else document.exitFullscreen?.()
  }
  return (
    <div className="map-controls">
      <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => map.zoomIn()}><Plus size={16} /></button>
      <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => map.zoomOut()}><Minus size={16} /></button>
      <span className="control-divider" />
      <button type="button" title="Fit all routes" aria-label="Fit all routes" onClick={fitRoutes} disabled={!hasRoutes}><Maximize2 size={15} /></button>
      <button type="button" title="Reset map view" aria-label="Reset map view" onClick={reset}><LocateFixed size={15} /></button>
      <button type="button" title="Fullscreen" aria-label="Fullscreen" onClick={toggleFullscreen}><Expand size={15} /></button>
    </div>
  )
}
