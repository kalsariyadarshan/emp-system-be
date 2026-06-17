import { Injectable } from '@nestjs/common';
import { CreateClientCompanyDto } from '../../dto/create-client-company.dto';
import { UpdateClientCompanyDto } from '../../dto/update-client-company.dto';
import { ClientCompany } from '../../domain/client-company';
import { QueryClientCompanyDto } from '../../dto/query-client-company.dto';

@Injectable()
export abstract class ClientCompanyRepository {
  abstract create(
    createClientCompanyDto: CreateClientCompanyDto,
  ): Promise<ClientCompany>;
  abstract findAll(
    query: QueryClientCompanyDto,
  ): Promise<{ data: ClientCompany[]; total: number }>;
  abstract findById(id: string): Promise<ClientCompany | null>;
  abstract update(
    id: string,
    updateClientCompanyDto: UpdateClientCompanyDto,
  ): Promise<ClientCompany | null>;
  abstract delete(id: string): Promise<void>;
}
