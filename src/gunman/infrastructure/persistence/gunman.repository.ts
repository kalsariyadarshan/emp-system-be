import { Gunman } from '../../domain/gunman';

export abstract class GunmanRepository {
  abstract create(data: Partial<Gunman>): Promise<Gunman>;
  abstract findById(id: string): Promise<Gunman | null>;
  abstract findAll(query: any): Promise<{ data: Gunman[]; total: number }>;
  abstract update(id: string, data: Partial<Gunman>): Promise<Gunman | null>;
  abstract delete(id: string): Promise<void>;
  abstract findByAadharNumber(aadharNumber: string): Promise<Gunman | null>;
}
