import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsArray,
  ValidateNested,
  IsNumber,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SalaryGroupDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', type: String })
  @IsNotEmpty()
  @IsString()
  clientCompanyId: string;

  @ApiProperty({ example: 'SO', type: String })
  @IsNotEmpty()
  @IsString()
  designation: string;

  @ApiProperty({ example: '17000', type: String })
  @IsNotEmpty()
  @IsString()
  designationAmount: string;

  @ApiProperty({ example: 30, type: Number })
  @IsNotEmpty()
  @IsNumber()
  days: number;

  @ApiProperty({ example: true, type: Boolean })
  @IsOptional()
  @IsBoolean()
  pTax?: boolean;

  @ApiProperty({ example: false, type: Boolean })
  @IsOptional()
  @IsBoolean()
  medical?: boolean;

  @ApiProperty({ example: 322.58, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  dailyRate?: number;

  @ApiProperty({ example: 3225.8, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  calculatedSalary?: number;

  @ApiProperty({
    example: [1, 2, 3, 4, 5, 6],
    type: [Number],
    required: false,
    description: 'Array of dates present in the month (1-31)',
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  daysPresent?: number[];

  @ApiProperty({
    example: 0,
    type: Number,
    required: false,
    description: 'Number of extra duties performed',
  })
  @IsOptional()
  @IsNumber()
  extraDuties?: number;

  @ApiProperty({
    example: [1, 2, 3],
    type: [Number],
    required: false,
    description: 'Array of dates for extra duties (1-31)',
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  extraDutiesDays?: number[];
}

export class CreateSalaryDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', type: String })
  @IsNotEmpty()
  @IsString()
  biodataId: string;

  @ApiProperty({ example: 'January', type: String })
  @IsNotEmpty()
  @IsString()
  month: string;

  @ApiProperty({ example: 2024, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  year?: number;

  @ApiProperty({
    example: [
      {
        clientCompanyId: '507f1f77bcf86cd799439011',
        designation: 'SO',
        designationAmount: '17000',
        days: 30,
        pTax: true,
        medical: false,
      },
    ],
    type: [SalaryGroupDto],
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SalaryGroupDto)
  groups: SalaryGroupDto[];

  @ApiProperty({ example: 0, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  mess?: number;

  @ApiProperty({ example: [1000, 500], type: [Number], required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  advance?: number[];

  @ApiProperty({ example: 0, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  pf?: number;

  @ApiProperty({ example: 0, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  esic?: number;

  @ApiProperty({ example: 31, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  daysInMonth?: number;

  @ApiProperty({ example: 10000, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  totalSalary?: number;

  @ApiProperty({ example: 50, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  medicalDeduction?: number;

  @ApiProperty({ example: 9950, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  netSalary?: number;

  @ApiProperty({ example: 500, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  uniform?: number;

  @ApiProperty({ example: 200, type: Number, required: false })
  @IsOptional()
  @IsNumber()
  ptaxTotal?: number;
}
