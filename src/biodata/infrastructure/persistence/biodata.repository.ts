import { Biodata } from '../../domain/biodata';

export abstract class BiodataRepository {
  abstract create(data: Partial<Biodata>): Promise<Biodata>;
  abstract findById(id: string): Promise<Biodata | null>;
  abstract findAll(query: any): Promise<{ data: Biodata[]; total: number }>;
  abstract update(id: string, data: Partial<Biodata>): Promise<Biodata | null>;
  abstract delete(id: string): Promise<void>;
  abstract findByAadharNumber(aadharNumber: string): Promise<Biodata | null>;
}
