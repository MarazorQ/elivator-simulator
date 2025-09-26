import { Box } from '@mui/material'
import type { SystemSnapshot } from '../../api/types'

export function BuildingView({ state }: { state: SystemSnapshot }) {
  const floors = state.floors
  const cols = state.elevators.length
  const colWidth = 100
  const floorHeight = 40 // must match CSS var

  const yForFloor = (floor: number) => {
    // CSS origin is top-left; highest floor at top
    const zeroTop = (floors - floor) * floorHeight
    return zeroTop + 3 // offset for border
  }

  return (
    <Box sx={{ display: 'flex', gap: 3 }}>
      <div 
        className="building"
        style={{ 
          height: `${floors * floorHeight}px`,
          width: `${cols * colWidth}px`
        }}
      >
        {state.elevators.map((e, idx) => (
          <div key={e.id} className="elevator-col" style={{ left: idx * colWidth }}>
            <div
              className="elevator"
              style={{ transform: `translateY(${yForFloor(e.currentFloor)}px)` }}
              title={`${e.id} • ${e.direction} • F${e.currentFloor}`}
            >
              <div className="label">{e.id}</div>
            </div>
          </div>
        ))}
        {Array.from({ length: floors }).map((_, i) => {
          const floor = floors - i
          return (
            <div key={floor} className="floor-label" style={{ top: (i) * floorHeight + 8 }}>{floor}</div>
          )
        })}
      </div>
    </Box>
  )
}
