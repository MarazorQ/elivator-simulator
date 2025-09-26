import { Card, CardContent, Chip, Stack, Typography } from '@mui/material'
import type { ElevatorSnapshot } from '../../api/types'

export function ElevatorView({ e }: { e: ElevatorSnapshot }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="subtitle1" fontWeight={600}>{e.id}</Typography>
          <Chip size="small" label={e.direction.toUpperCase()} />
        </Stack>
        <Typography variant="body2" color="text.secondary">Floor: <b>{e.currentFloor}</b></Typography>
        <Typography variant="body2" color="text.secondary">Door: <b>{e.doorState}</b></Typography>
        <Typography variant="body2">Up queue: {e.targetsUp.join(', ') || '—'}</Typography>
        <Typography variant="body2">Down queue: {e.targetsDown.join(', ') || '—'}</Typography>
      </CardContent>
    </Card>
  )
}
