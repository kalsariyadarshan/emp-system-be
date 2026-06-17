import { PartialType } from '@nestjs/swagger';
import { CreateGstBillingClientCompanyDto } from './create-gst-billing-client-company.dto';

export class UpdateGstBillingClientCompanyDto extends PartialType(
  CreateGstBillingClientCompanyDto,
) {}
