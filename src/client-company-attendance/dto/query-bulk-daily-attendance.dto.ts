import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsString } from 'class-validator';

export class QueryBulkDailyAttendanceDto {
  @ApiProperty({ type: String })
  @IsString()
  clientCompanyId: string;

  @ApiProperty({ type: String, example: '2026-05-02' })
  @IsDateString()
  date: string;
}
