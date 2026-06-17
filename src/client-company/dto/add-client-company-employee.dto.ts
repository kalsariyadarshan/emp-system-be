import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AddClientCompanyEmployeeDto {
  @ApiProperty({ type: String, example: 'employeeId' })
  @IsNotEmpty()
  @IsString()
  employeeId: string;

  @ApiProperty({
    type: String,
    enum: ['biodata', 'gunman'],
    example: 'biodata',
  })
  @IsNotEmpty()
  @IsString()
  @IsIn(['biodata', 'gunman'])
  employeeType: 'biodata' | 'gunman';

  @ApiProperty({ type: String, example: 'Security Guard', required: false })
  @IsString()
  @IsOptional()
  post?: string;
}
