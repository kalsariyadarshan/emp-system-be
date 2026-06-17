import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class ClientCompanyAttendanceGroupDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  clientCompanyId: string;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  designation: string;

  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  designationAmount: string;

  @ApiProperty({ type: Number })
  @IsNotEmpty()
  @IsNumber()
  days: number;

  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @IsNumber()
  nightDays?: number;

  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @IsNumber()
  extraDuties?: number;

  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @IsNumber()
  nightExtraDuties?: number;

  @ApiProperty({ type: [Number], required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  daysPresent?: number[];

  @ApiProperty({ type: [Number], required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  nightDaysPresent?: number[];

  @ApiProperty({ type: [Number], required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  extraDutiesDays?: number[];

  @ApiProperty({ type: [Number], required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  nightExtraDutiesDays?: number[];
}

export class CreateClientCompanyAttendanceDto {
  @ApiProperty({ type: String })
  @IsNotEmpty()
  @IsString()
  biodataId: string;

  @ApiProperty({ type: String, example: 'January' })
  @IsNotEmpty()
  @IsString()
  month: string;

  @ApiProperty({ type: Number, example: 2026 })
  @IsNotEmpty()
  @IsNumber()
  year: number;

  @ApiProperty({ type: [ClientCompanyAttendanceGroupDto] })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ClientCompanyAttendanceGroupDto)
  groups: ClientCompanyAttendanceGroupDto[];

  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @IsNumber()
  totalDays?: number;

  @ApiProperty({ type: Number, required: false })
  @IsOptional()
  @IsNumber()
  totalExtraDuties?: number;
}
