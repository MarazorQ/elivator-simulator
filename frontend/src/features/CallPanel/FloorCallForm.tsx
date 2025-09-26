import { Button, Card, CardContent, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useHallCallMutation } from '../../api/elevatorsApi'

const schema = z.object({
  floor: z.coerce.number().int().min(1, 'Floor >= 1'),
  direction: z.enum(['up','down'])
})

type FormValues = z.infer<typeof schema>

export function FloorCallForm({ maxFloor }: { maxFloor: number }) {
  const [callElev] = useHallCallMutation()
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { floor: 1, direction: 'up' }
  })

  const onSubmit = async (data: FormValues) => {
    const floor = Math.min(Math.max(1, data.floor), maxFloor)
    await callElev({ floor, direction: data.direction }).unwrap()
    reset({ floor, direction: data.direction })
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" gutterBottom>Hall Call</Typography>
        <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={2}>
          <TextField
            label="Floor"
            type="number"
            inputProps={{ min: 1, max: maxFloor }}
            error={!!errors.floor}
            helperText={errors.floor?.message || `1..${maxFloor}`}
            {...register('floor')}
          />
          <FormControl>
            <FormLabel>Direction</FormLabel>
            <RadioGroup row defaultValue="up">
              <FormControlLabel value="up" control={<Radio {...register('direction')} />} label="Up" />
              <FormControlLabel value="down" control={<Radio {...register('direction')} />} label="Down" />
            </RadioGroup>
          </FormControl>
          <Button type="submit" variant="contained">Call</Button>
        </Stack>
      </CardContent>
    </Card>
  )
}
