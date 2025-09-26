import { Box, Button, Divider, Snackbar, Stack, TextField, Typography } from '@mui/material'
import { useGetStateQuery, useSetConfigMutation } from '../api/elevatorsApi'
import { FloorCallForm } from '../features/CallPanel/FloorCallForm'
import { CabPanel } from '../features/ElevatorCab/CabPanel'
import { ElevatorView } from '../entities/Elevator/ElevatorView'
import { BuildingView } from '../widgets/BuildingView/BuildingView'
import { useState, useEffect } from 'react'

export default function Home() {
  const { data, refetch } = useGetStateQuery()
  const [setConfig] = useSetConfigMutation()
  const [floors, setFloors] = useState(15)
  const [elevs, setElevs] = useState(3)
  const [snack, setSnack] = useState<string|null>(null)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (data && !initialized) {
      setFloors(data.floors)
      setElevs(data.elevators.length)
      setInitialized(true)
    }
  }, [data, initialized])

  if (!data) return <Typography>Loading...</Typography>

  const submitConfig = async () => {
    try {
      await setConfig({ floors, elevators: elevs }).unwrap()
      setSnack('Config applied')
    } catch (error) {
      setSnack('Error applying config')
      console.error('Config error:', error)
    }
  }

  return (
    <Stack direction="row" spacing={4} sx={{ p: 2 }}>
      <Box className="sidebar" sx={{ display: 'grid', gap: 2 }}>
        <Typography variant="h5" fontWeight={700}>Elevator Simulation</Typography>

        <Stack direction="row" spacing={2} alignItems="center">
          <TextField label="Floors" type="number" value={floors} onChange={e=>setFloors(Number(e.target.value))} />
          <TextField label="Elevators" type="number" value={elevs} onChange={e=>setElevs(Number(e.target.value))} />
          <Button variant="outlined" onClick={submitConfig}>Apply</Button>
        </Stack>

        <Divider />

        <div className="controls">
          <FloorCallForm maxFloor={data.floors} />
          <CabPanel elevatorIds={data.elevators.map(e=>e.id)} maxFloor={data.floors} />
        </div>

        <Divider />

        <Typography variant="h6">Status</Typography>
        <div className="status-grid">
          {data.elevators.map(e => <ElevatorView key={e.id} e={e} />)}
        </div>
      </Box>

      <Box sx={{ display: 'grid', placeItems: 'center' }}>
        <BuildingView state={data} />
      </Box>

      <Snackbar open={!!snack} message={snack} autoHideDuration={2000} onClose={()=>setSnack(null)} />
    </Stack>
  )
}
