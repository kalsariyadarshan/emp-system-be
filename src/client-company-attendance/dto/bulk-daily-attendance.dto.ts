import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsOptional, IsString } from 'class-validator';

export class BulkDailyAttendanceDto {
  @ApiProperty({ type: String })
  @IsString()
  clientCompanyId: string;

  @ApiProperty({ type: String, example: '2026-05-02' })
  @IsDateString()
  date: string;

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => String)
  @IsString({ each: true })
  attendanceEmployeeIds?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => String)
  @IsString({ each: true })
  nightAttendanceEmployeeIds?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => String)
  @IsString({ each: true })
  extraDutyEmployeeIds?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => String)
  @IsString({ each: true })
  nightExtraDutyEmployeeIds?: string[];
}
