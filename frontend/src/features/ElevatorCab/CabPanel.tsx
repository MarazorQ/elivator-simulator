import { Button, Card, CardContent, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCarCallMutation } from '../../api/elevatorsApi'

const schema = z.object({
  elevatorId: z.string().min(1),
  floor: z.coerce.number().int().min(1)
})
type FormValues = z.infer<typeof schema>

export function CabPanel({ elevatorIds, maxFloor }: { elevatorIds: string[]; maxFloor: number }) {
  const [carCall] = useCarCallMutation()
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { elevatorId: elevatorIds[0] ?? '', floor: 1 }
  })

  const onSubmit = async (data: FormValues) => {
    const floor = Math.min(Math.max(1, data.floor), maxFloor)
    await carCall({ elevatorId: data.elevatorId, floor }).unwrap()
    reset({ elevatorId: data.elevatorId, floor })
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" gutterBottom>Cab Panel</Typography>
        <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={2}>
          <TextField select label="Elevator" defaultValue={elevatorIds[0] ?? ''} {...register('elevatorId')} error={!!errors.elevatorId} helperText={errors.elevatorId?.message}>
            {elevatorIds.map(id => <MenuItem key={id} value={id}>{id}</MenuItem>)}
          </TextField>
          <TextField
            label="Floor"
            type="number"
            inputProps={{ min: 1, max: maxFloor }}
            error={!!errors.floor}
            helperText={errors.floor?.message || `1..${maxFloor}`}
            {...register('floor')}
          />
          <Button type="submit" variant="contained">Go</Button>
        </Stack>
      </CardContent>
    </Card>
  )
}
