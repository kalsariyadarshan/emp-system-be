import { Injectable } from '@nestjs/common';
import { CreateCompanyDto } from '../../dto/create-company.dto';
import { Company } from '../../domain/company';
import { UpdateCompanyDto } from '../../dto/update-company.dto';

@Injectable()
export abstract class CompanyRepository {
  abstract create(createCompanyDto: CreateCompanyDto): Promise<Company>;
  abstract findOne(): Promise<Company | null>;
  abstract update(updateCompanyDto: UpdateCompanyDto): Promise<Company>;
  abstract remove(): Promise<void>;
}
