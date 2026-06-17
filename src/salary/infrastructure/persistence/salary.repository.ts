import { Injectable } from '@nestjs/common';
import { CreateSalaryDto } from '../../dto/create-salary.dto';
import { UpdateSalaryDto } from '../../dto/update-salary.dto';
import { Salary } from '../../domain/salary';
import { QuerySalaryDto } from '../../dto/query-salary.dto';

@Injectable()
export abstract class SalaryRepository {
  abstract create(createSalaryDto: CreateSalaryDto): Promise<Salary>;
  abstract findAll(
    query: QuerySalaryDto,
  ): Promise<{ data: Salary[]; total: number }>;
  abstract findById(id: string): Promise<Salary | null>;
  abstract update(
    id: string,
    updateSalaryDto: UpdateSalaryDto,
  ): Promise<Salary | null>;
  abstract delete(id: string): Promise<void>;
  abstract deleteByYear(year: number): Promise<number>;
  abstract deleteByMonthAndYear(month: string, year: number): Promise<number>;
  abstract findPreviousMonths(
    biodataId: string,
    excludeMonth: string,
  ): Promise<Array<{ month: string; netSalary: number }>>;
}
