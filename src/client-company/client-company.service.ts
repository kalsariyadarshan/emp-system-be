import { Injectable, NotFoundException } from '@nestjs/common';
import { ClientCompanyRepository } from './infrastructure/persistence/client-company.repository';
import { CreateClientCompanyDto } from './dto/create-client-company.dto';
import { UpdateClientCompanyDto } from './dto/update-client-company.dto';
import { QueryClientCompanyDto } from './dto/query-client-company.dto';
import { ClientCompany } from './domain/client-company';
import { BiodataService } from '../biodata/biodata.service';
import { GunmanService } from '../gunman/gunman.service';
import { ActivityLogService } from '../activity-log/activity-log.service';

@Injectable()
export class ClientCompanyService {
  constructor(
    private readonly clientCompanyRepository: ClientCompanyRepository,
    private readonly biodataService: BiodataService,
    private readonly gunmanService: GunmanService,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async create(
    createClientCompanyDto: CreateClientCompanyDto,
  ): Promise<ClientCompany> {
    return this.clientCompanyRepository.create(createClientCompanyDto);
  }

  async findAll(
    query: QueryClientCompanyDto,
  ): Promise<{ data: ClientCompany[]; total: number }> {
    return this.clientCompanyRepository.findAll(query);
  }

  async findOne(id: string): Promise<ClientCompany> {
    const clientCompany = await this.clientCompanyRepository.findById(id);
    if (!clientCompany) {
      throw new NotFoundException(`Client Company with ID ${id} not found`);
    }
    return clientCompany;
  }

  async update(
    id: string,
    updateClientCompanyDto: UpdateClientCompanyDto,
  ): Promise<ClientCompany> {
    const clientCompany = await this.clientCompanyRepository.update(
      id,
      updateClientCompanyDto,
    );
    if (!clientCompany) {
      throw new NotFoundException(`Client Company with ID ${id} not found`);
    }
    return clientCompany;
  }

  async remove(id: string): Promise<void> {
    const clientCompany = await this.clientCompanyRepository.findById(id);
    if (!clientCompany) {
      throw new NotFoundException(`Client Company with ID ${id} not found`);
    }
    await this.clientCompanyRepository.delete(id);
  }

  async getEmployees(id: string) {
    const clientCompany = await this.clientCompanyRepository.findById(id);
    if (!clientCompany) {
      throw new NotFoundException(`Client Company with ID ${id} not found`);
    }

    const biodataIds = clientCompany.employeeBiodataIds || [];
    const gunmanIds = clientCompany.employeeGunmanIds || [];

    if (!biodataIds.length && !gunmanIds.length) {
      return [];
    }

    const [biodataEmployees, gunmanEmployees] = await Promise.all([
      Promise.all(
        biodataIds.map((employeeId) =>
          this.biodataService.findOne(employeeId).catch(() => null),
        ),
      ),
      Promise.all(
        gunmanIds.map((employeeId) =>
          this.gunmanService.findOne(employeeId).catch(() => null),
        ),
      ),
    ]);

    const biodataList = biodataEmployees
      .filter((item) => Boolean(item))
      .map((item) => ({
        ...item,
        employeeType: 'biodata' as const,
      }));

    const gunmanList = gunmanEmployees
      .filter((item) => Boolean(item))
      .map((item) => ({
        ...item,
        employeeType: 'gunman' as const,
      }));

    return [...biodataList, ...gunmanList];
  }

  async addEmployee(
    id: string,
    employeeId: string,
    employeeType: 'biodata' | 'gunman',
    post?: string,
    user?: any,
  ) {
    const clientCompany = await this.clientCompanyRepository.findById(id);
    if (!clientCompany) {
      throw new NotFoundException(`Client Company with ID ${id} not found`);
    }

    if (employeeType === 'biodata') {
      if (post) {
        await this.biodataService.update(employeeId, { post } as any);
      }
      await this.biodataService.findOne(employeeId);
      const existingIds = clientCompany.employeeBiodataIds || [];
      const nextIds = existingIds.includes(employeeId)
        ? existingIds
        : [...existingIds, employeeId];
      await this.clientCompanyRepository.update(id, {
        employeeBiodataIds: nextIds,
      });
    } else {
      if (post) {
        await this.gunmanService.update(employeeId, { post } as any);
      }
      await this.gunmanService.findOne(employeeId);
      const existingIds = clientCompany.employeeGunmanIds || [];
      const nextIds = existingIds.includes(employeeId)
        ? existingIds
        : [...existingIds, employeeId];
      await this.clientCompanyRepository.update(id, {
        employeeGunmanIds: nextIds,
      });
    }

    if (user) {
      const employeeData =
        employeeType === 'biodata'
          ? await this.biodataService.findOne(employeeId).catch(() => null)
          : await this.gunmanService.findOne(employeeId).catch(() => null);

      await this.activityLogService.create({
        userId: user.id,
        userName:
          [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
        userEmail: user.email,
        action: 'Employee Assigned',
        clientCompanyId: id,
        details: JSON.stringify({
          employeeType,
          post: post || 'N/A',
          employee: employeeData
            ? JSON.parse(JSON.stringify(employeeData))
            : { id: employeeId },
        }),
      });
    }

    return this.getEmployees(id);
  }

  async addEmployeesBulk(
    id: string,
    employees: Array<{
      employeeId: string;
      employeeType: 'biodata' | 'gunman';
      post?: string;
    }>,
    user?: any,
  ) {
    const clientCompany = await this.clientCompanyRepository.findById(id);
    if (!clientCompany) {
      throw new NotFoundException(`Client Company with ID ${id} not found`);
    }

    const nextBiodataIds = new Set(clientCompany.employeeBiodataIds || []);
    const nextGunmanIds = new Set(clientCompany.employeeGunmanIds || []);

    for (const employee of employees || []) {
      const employeeId = String(employee?.employeeId || '').trim();
      const employeeType = employee?.employeeType;
      const post = employee?.post;
      if (!employeeId) continue;

      if (employeeType === 'biodata') {
        if (post) {
          await this.biodataService.update(employeeId, { post } as any);
        }
        await this.biodataService.findOne(employeeId);
        nextBiodataIds.add(employeeId);
      } else if (employeeType === 'gunman') {
        if (post) {
          await this.gunmanService.update(employeeId, { post } as any);
        }
        await this.gunmanService.findOne(employeeId);
        nextGunmanIds.add(employeeId);
      }
    }

    await this.clientCompanyRepository.update(id, {
      employeeBiodataIds: Array.from(nextBiodataIds),
      employeeGunmanIds: Array.from(nextGunmanIds),
    });

    if (user && employees.length > 0) {
      await this.activityLogService.create({
        userId: user.id,
        userName:
          [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
        userEmail: user.email,
        action: 'Bulk Employees Assigned',
        clientCompanyId: id,
        details: JSON.stringify({
          addedCount: employees.length,
          employeeTypes: [...new Set(employees.map((e) => e.employeeType))],
        }),
      });
    }

    return this.getEmployees(id);
  }

  async removeEmployee(
    id: string,
    employeeId: string,
    employeeType: 'biodata' | 'gunman',
    user?: any,
  ) {
    const clientCompany = await this.clientCompanyRepository.findById(id);
    if (!clientCompany) {
      throw new NotFoundException(`Client Company with ID ${id} not found`);
    }

    if (employeeType === 'biodata') {
      const existingIds = clientCompany.employeeBiodataIds || [];
      const nextIds = existingIds.filter((item) => item !== employeeId);
      await this.clientCompanyRepository.update(id, {
        employeeBiodataIds: nextIds,
      });
    } else {
      const existingIds = clientCompany.employeeGunmanIds || [];
      const nextIds = existingIds.filter((item) => item !== employeeId);
      await this.clientCompanyRepository.update(id, {
        employeeGunmanIds: nextIds,
      });
    }

    if (user) {
      const employeeData =
        employeeType === 'biodata'
          ? await this.biodataService.findOne(employeeId).catch(() => null)
          : await this.gunmanService.findOne(employeeId).catch(() => null);

      await this.activityLogService.create({
        userId: user.id,
        userName:
          [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
        userEmail: user.email,
        action: 'Employee Removed',
        clientCompanyId: id,
        details: JSON.stringify({
          employeeType,
          employee: employeeData
            ? JSON.parse(JSON.stringify(employeeData))
            : { id: employeeId },
        }),
      });
    }

    return this.getEmployees(id);
  }

  async searchEmployees(search?: string, limit = 20) {
    const safeSearch = search?.trim() || undefined;
    const safeLimit = Number.isFinite(limit) ? Math.max(1, limit) : 20;

    const [biodataResult, gunmanResult] = await Promise.all([
      this.biodataService.findAll({
        page: 1,
        limit: safeLimit,
        search: safeSearch,
      }),
      this.gunmanService.findAll({
        page: 1,
        limit: safeLimit,
        search: safeSearch,
      }),
    ]);

    const biodata = (biodataResult?.data || []).map((item) => ({
      ...item,
      employeeType: 'biodata' as const,
    }));
    const gunman = (gunmanResult?.data || []).map((item) => ({
      ...item,
      employeeType: 'gunman' as const,
    }));

    return [...biodata, ...gunman];
  }
}
