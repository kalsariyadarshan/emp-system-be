import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class BulkEmployeeItemDto {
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

export class AddClientCompanyEmployeesBulkDto {
  @ApiProperty({
    type: [BulkEmployeeItemDto],
    example: [{ employeeId: 'abc123', employeeType: 'biodata' }],
  })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => BulkEmployeeItemDto)
  employees: BulkEmployeeItemDto[];
}
