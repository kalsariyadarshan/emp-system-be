import { Injectable, NotFoundException } from '@nestjs/common';
import { SalaryRepository } from './infrastructure/persistence/salary.repository';
import { CreateSalaryDto } from './dto/create-salary.dto';
import { UpdateSalaryDto } from './dto/update-salary.dto';
import { QuerySalaryDto } from './dto/query-salary.dto';
import { Salary } from './domain/salary';
import { BiodataService } from '../biodata/biodata.service';

@Injectable()
export class SalaryService {
  constructor(
    private readonly salaryRepository: SalaryRepository,
    private readonly biodataService: BiodataService,
  ) {}

  async create(createSalaryDto: CreateSalaryDto): Promise<Salary> {
    return this.salaryRepository.create(createSalaryDto);
  }

  async findAll(
    query: QuerySalaryDto,
  ): Promise<{ data: Salary[]; total: number }> {
    const result = await this.salaryRepository.findAll(query);

    // Populate biodata, area, and previous months for each salary record
    const salariesWithBiodata = await Promise.all(
      result.data.map(async (salary) => {
        // Safely populate biodata - handle all edge cases
        if (!salary.biodataId) {
          return { ...salary, previousMonths: [] };
        }

        try {
          const biodataId = String(salary.biodataId).trim();
          if (!biodataId) {
            return { ...salary, previousMonths: [] };
          }

          const [biodata, previousMonths] = await Promise.all([
            this.biodataService.findOne(biodataId),
            this.salaryRepository.findPreviousMonths(biodataId, salary.month),
          ]);

          return {
            ...salary,
            biodata,
            area: biodata?.area,
            previousMonths,
          };
        } catch {
          try {
            const biodataId = String(salary.biodataId).trim();
            const previousMonths =
              await this.salaryRepository.findPreviousMonths(
                biodataId,
                salary.month,
              );
            return { ...salary, previousMonths };
          } catch {
            return { ...salary, previousMonths: [] };
          }
        }
      }),
    );

    return {
      data: salariesWithBiodata,
      total: result.total,
    };
  }

  async findOne(id: string): Promise<Salary> {
    const salary = await this.salaryRepository.findById(id);
    if (!salary) {
      throw new NotFoundException(`Salary with ID ${id} not found`);
    }

    // Safely populate biodata, area, and previous months - handle all edge cases
    if (!salary.biodataId) {
      return { ...salary, previousMonths: [] };
    }

    try {
      const biodataId = String(salary.biodataId).trim();
      if (!biodataId) {
        return { ...salary, previousMonths: [] };
      }

      const [biodata, previousMonths] = await Promise.all([
        this.biodataService.findOne(biodataId),
        this.salaryRepository.findPreviousMonths(biodataId, salary.month),
      ]);

      return {
        ...salary,
        biodata,
        area: biodata?.area,
        previousMonths,
      };
    } catch {
      // Silently handle any errors (biodata not found, invalid ID, etc.)
      // Return salary without biodata to prevent app crash
      try {
        const biodataId = String(salary.biodataId).trim();
        const previousMonths = await this.salaryRepository.findPreviousMonths(
          biodataId,
          salary.month,
        );
        return { ...salary, previousMonths };
      } catch {
        return { ...salary, previousMonths: [] };
      }
    }
  }

  async update(id: string, updateSalaryDto: UpdateSalaryDto): Promise<Salary> {
    const salary = await this.salaryRepository.update(id, updateSalaryDto);
    if (!salary) {
      throw new NotFoundException(`Salary with ID ${id} not found`);
    }
    return salary;
  }

  async remove(id: string): Promise<void> {
    const salary = await this.salaryRepository.findById(id);
    if (!salary) {
      throw new NotFoundException(`Salary with ID ${id} not found`);
    }
    await this.salaryRepository.delete(id);
  }

  async removeByYear(year: number): Promise<{ deletedCount: number }> {
    const deletedCount = await this.salaryRepository.deleteByYear(year);
    return { deletedCount };
  }

  async removeByMonthAndYear(
    month: string,
    year: number,
  ): Promise<{ deletedCount: number }> {
    const deletedCount = await this.salaryRepository.deleteByMonthAndYear(
      month,
      year,
    );
    return { deletedCount };
  }
}
