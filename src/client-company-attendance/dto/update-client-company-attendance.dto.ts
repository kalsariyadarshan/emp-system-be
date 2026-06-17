import { PartialType } from '@nestjs/swagger';
import { CreateClientCompanyAttendanceDto } from './create-client-company-attendance.dto';

export class UpdateClientCompanyAttendanceDto extends PartialType(
  CreateClientCompanyAttendanceDto,
) {}
