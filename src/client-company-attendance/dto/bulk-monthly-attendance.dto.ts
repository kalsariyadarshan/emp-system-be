import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class BulkMonthlyEmployeeInputDto {
  @ApiProperty({ type: String, example: 'employeeId' })
  @IsNotEmpty()
  @IsString()
  employeeId: string;

  @ApiProperty({ type: Number, example: 26, minimum: 0, maximum: 31 })
  @IsInt()
  @Min(0)
  @Max(31)
  days: number;

  @ApiProperty({ type: Number, example: 0, minimum: 0, maximum: 31 })
  @IsInt()
  @Min(0)
  @Max(31)
  nightDays: number;

  @ApiProperty({ type: Number, example: 2, minimum: 0, maximum: 31 })
  @IsInt()
  @Min(0)
  @Max(31)
  extraDuties: number;

  @ApiProperty({ type: Number, example: 0, minimum: 0, maximum: 31 })
  @IsInt()
  @Min(0)
  @Max(31)
  nightExtraDuties: number;
}

export class BulkMonthlyAttendanceDto {
  @ApiProperty({ type: String, example: 'clientCompanyId' })
  @IsNotEmpty()
  @IsString()
  clientCompanyId: string;

  @ApiProperty({ type: String, example: 'May' })
  @IsNotEmpty()
  @IsString()
  month: string;

  @ApiProperty({ type: Number, example: 2026 })
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @ApiProperty({
    type: [BulkMonthlyEmployeeInputDto],
    required: false,
    example: [{ employeeId: 'abc123', days: 26, extraDuties: 2 }],
  })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => BulkMonthlyEmployeeInputDto)
  employees?: BulkMonthlyEmployeeInputDto[];
}
