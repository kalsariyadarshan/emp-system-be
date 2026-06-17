import { ApiProperty } from '@nestjs/swagger';
import { Biodata } from '../../biodata/domain/biodata';

export class ClientCompanyAttendanceGroup {
  @ApiProperty({ type: String })
  clientCompanyId: string;

  @ApiProperty({ type: String })
  designation: string;

  @ApiProperty({ type: String })
  designationAmount: string;

  @ApiProperty({ type: Number })
  days: number;

  @ApiProperty({ type: Number, required: false })
  nightDays?: number;

  @ApiProperty({ type: Number, required: false })
  extraDuties?: number;

  @ApiProperty({ type: Number, required: false })
  nightExtraDuties?: number;

  @ApiProperty({ type: [Number], required: false })
  daysPresent?: number[];

  @ApiProperty({ type: [Number], required: false })
  nightDaysPresent?: number[];

  @ApiProperty({ type: [Number], required: false })
  extraDutiesDays?: number[];

  @ApiProperty({ type: [Number], required: false })
  nightExtraDutiesDays?: number[];
}

export class ClientCompanyAttendance {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  biodataId: string;

  @ApiProperty({ type: String })
  month: string;

  @ApiProperty({ type: Number })
  year: number;

  @ApiProperty({ type: [ClientCompanyAttendanceGroup] })
  groups: ClientCompanyAttendanceGroup[];

  @ApiProperty({ type: Number, required: false })
  totalDays?: number;

  @ApiProperty({ type: Number, required: false })
  totalExtraDuties?: number;

  @ApiProperty({ type: String, required: false })
  area?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: Biodata, required: false })
  biodata?: Biodata;
}
