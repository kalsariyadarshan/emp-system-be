import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsBoolean,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
  Min,
  Max,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export class DesignationDto {
  @ApiProperty({ example: 'Manager', type: String })
  @IsNotEmpty()
  @IsString()
  designation: string;

  @ApiProperty({ example: '45000', type: String })
  @IsNotEmpty()
  @IsString()
  basicPay: string;
}

export class CreateClientCompanyDto {
  @ApiProperty({ example: 'ABC Corporation', type: String })
  @IsNotEmpty()
  @IsString()
  clientCompanyName: string;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  pTax?: boolean;

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  medical?: boolean;

  @ApiProperty({
    example: [
      { designation: 'Manager', basicPay: '45000' },
      { designation: 'Supervisor', basicPay: '30000' },
      { designation: 'Staff', basicPay: '20000' },
    ],
    type: [DesignationDto],
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DesignationDto)
  designations: DesignationDto[];

  @ApiPropertyOptional({ example: false, type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  enableCustomDateRange?: boolean;

  @ApiPropertyOptional({ example: 26, type: Number })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  previousMonthDay?: number;

  @ApiPropertyOptional({ example: 25, type: Number })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  currentMonthDay?: number;

  @ApiPropertyOptional({
    example: 'month',
    enum: ['month', 'days'],
    default: 'month',
  })
  @IsOptional()
  @IsIn(['month', 'days'])
  attendanceSelectionType?: 'month' | 'days';

  @ApiPropertyOptional({ type: [String], example: ['biodataId1'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employeeBiodataIds?: string[];

  @ApiPropertyOptional({ type: [String], example: ['gunmanId1'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employeeGunmanIds?: string[];
}
