import { ApiProperty } from '@nestjs/swagger';

export class AreasResponseDto {
  @ApiProperty({
    example: ['Area 1', 'Area 2', 'Area 3'],
    type: [String],
    description: 'List of areas',
  })
  areaList: string[];
}
