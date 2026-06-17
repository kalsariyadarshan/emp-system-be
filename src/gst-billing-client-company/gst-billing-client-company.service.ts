import { Injectable, NotFoundException } from '@nestjs/common';
import { GstBillingClientCompanyRepository } from './infrastructure/persistence/gst-billing-client-company.repository';
import { CreateGstBillingClientCompanyDto } from './dto/create-gst-billing-client-company.dto';
import { UpdateGstBillingClientCompanyDto } from './dto/update-gst-billing-client-company.dto';
import { QueryGstBillingClientCompanyDto } from './dto/query-gst-billing-client-company.dto';
import { GstBillingClientCompany } from './domain/gst-billing-client-company';

@Injectable()
export class GstBillingClientCompanyService {
  constructor(
    private readonly gstBillingClientCompanyRepository: GstBillingClientCompanyRepository,
  ) {}

  async create(
    createDto: CreateGstBillingClientCompanyDto,
  ): Promise<GstBillingClientCompany> {
    return this.gstBillingClientCompanyRepository.create(createDto);
  }

  async findAll(
    query: QueryGstBillingClientCompanyDto,
  ): Promise<{ data: GstBillingClientCompany[]; total: number }> {
    return this.gstBillingClientCompanyRepository.findAll(query);
  }

  async findOne(id: string): Promise<GstBillingClientCompany> {
    const record = await this.gstBillingClientCompanyRepository.findById(id);
    if (!record) {
      throw new NotFoundException(
        `GST Billing Client Company with ID ${id} not found`,
      );
    }
    return record;
  }

  async update(
    id: string,
    updateDto: UpdateGstBillingClientCompanyDto,
  ): Promise<GstBillingClientCompany> {
    const record = await this.gstBillingClientCompanyRepository.update(
      id,
      updateDto,
    );
    if (!record) {
      throw new NotFoundException(
        `GST Billing Client Company with ID ${id} not found`,
      );
    }
    return record;
  }

  async remove(id: string): Promise<void> {
    const record = await this.gstBillingClientCompanyRepository.findById(id);
    if (!record) {
      throw new NotFoundException(
        `GST Billing Client Company with ID ${id} not found`,
      );
    }
    await this.gstBillingClientCompanyRepository.delete(id);
  }
}
