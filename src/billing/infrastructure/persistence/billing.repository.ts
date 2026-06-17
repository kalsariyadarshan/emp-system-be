import { Injectable } from '@nestjs/common';
import { Billing } from '../../domain/billing';
import { CreateBillingDto } from '../../dto/create-billing.dto';
import { QueryBillingDto } from '../../dto/query-billing.dto';
import { UpdateBillingDto } from '../../dto/update-billing.dto';

@Injectable()
export abstract class BillingRepository {
  abstract create(createDto: CreateBillingDto): Promise<Billing>;
  abstract findAll(
    query: QueryBillingDto,
  ): Promise<{ data: Billing[]; total: number }>;
  abstract findById(id: string): Promise<Billing | null>;
  abstract update(
    id: string,
    updateDto: UpdateBillingDto,
  ): Promise<Billing | null>;
  abstract delete(id: string): Promise<void>;
}
