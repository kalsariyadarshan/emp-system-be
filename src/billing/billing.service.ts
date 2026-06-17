import { Injectable, NotFoundException } from '@nestjs/common';
import { Billing } from './domain/billing';
import { BillingRepository } from './infrastructure/persistence/billing.repository';
import { CreateBillingDto } from './dto/create-billing.dto';
import { QueryBillingDto } from './dto/query-billing.dto';
import { UpdateBillingDto } from './dto/update-billing.dto';

@Injectable()
export class BillingService {
  constructor(private readonly billingRepository: BillingRepository) {}

  async create(createDto: CreateBillingDto): Promise<Billing> {
    return this.billingRepository.create(createDto);
  }

  async findAll(
    query: QueryBillingDto,
  ): Promise<{ data: Billing[]; total: number }> {
    return this.billingRepository.findAll(query);
  }

  async findOne(id: string): Promise<Billing> {
    const record = await this.billingRepository.findById(id);
    if (!record) {
      throw new NotFoundException(`Billing with ID ${id} not found`);
    }
    return record;
  }

  async update(id: string, updateDto: UpdateBillingDto): Promise<Billing> {
    const record = await this.billingRepository.update(id, updateDto);
    if (!record) {
      throw new NotFoundException(`Billing with ID ${id} not found`);
    }
    return record;
  }

  async remove(id: string): Promise<void> {
    const record = await this.billingRepository.findById(id);
    if (!record) {
      throw new NotFoundException(`Billing with ID ${id} not found`);
    }
    await this.billingRepository.delete(id);
  }
}
