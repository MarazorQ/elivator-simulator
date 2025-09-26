import { IsIn, IsInt, IsString, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import type { Direction } from '@elevator-sim/shared';

export class HallCallDto {
  @ApiProperty({
    description: 'Floor number where the call is made',
    minimum: 1,
    example: 5
  })
  @IsInt()
  @Min(1)
  floor!: number;

  @ApiProperty({
    description: 'Direction of the desired travel',
    enum: ['up', 'down'],
    example: 'up'
  })
  @IsIn(['up','down'])
  direction!: Direction;
}

export class CarCallDto {
  @ApiProperty({
    description: 'ID of the elevator cab making the call',
    example: 'E1'
  })
  @IsString()
  elevatorId!: string;

  @ApiProperty({
    description: 'Destination floor number',
    minimum: 1,
    example: 10
  })
  @IsInt()
  @Min(1)
  floor!: number;
}

export class ConfigDto {
  @ApiProperty({
    description: 'Total number of floors in the building',
    minimum: 2,
    maximum: 200,
    example: 15
  })
  @IsInt()
  @Min(2)
  @Max(200)
  floors!: number;

  @ApiProperty({
    description: 'Number of elevator cabs in the system',
    minimum: 1,
    maximum: 50,
    example: 3
  })
  @IsInt()
  @Min(1)
  @Max(50)
  elevators!: number;
}
