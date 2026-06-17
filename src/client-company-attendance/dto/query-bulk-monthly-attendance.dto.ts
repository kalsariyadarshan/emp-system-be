import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class QueryBulkMonthlyAttendanceDto {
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
}
