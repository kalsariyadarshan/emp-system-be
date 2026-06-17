import { Injectable } from '@nestjs/common';
import { CreateGstBillingClientCompanyDto } from '../../dto/create-gst-billing-client-company.dto';
import { UpdateGstBillingClientCompanyDto } from '../../dto/update-gst-billing-client-company.dto';
import { GstBillingClientCompany } from '../../domain/gst-billing-client-company';
import { QueryGstBillingClientCompanyDto } from '../../dto/query-gst-billing-client-company.dto';

@Injectable()
export abstract class GstBillingClientCompanyRepository {
  abstract create(
    createDto: CreateGstBillingClientCompanyDto,
  ): Promise<GstBillingClientCompany>;
  abstract findAll(
    query: QueryGstBillingClientCompanyDto,
  ): Promise<{ data: GstBillingClientCompany[]; total: number }>;
  abstract findById(id: string): Promise<GstBillingClientCompany | null>;
  abstract update(
    id: string,
    updateDto: UpdateGstBillingClientCompanyDto,
  ): Promise<GstBillingClientCompany | null>;
  abstract delete(id: string): Promise<void>;
}
