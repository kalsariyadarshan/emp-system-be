import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CollectionRepository } from './infrastructure/persistence/collection.repository';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { Collection } from './domain/collection';

@Injectable()
export class CollectionService {
  private readonly logger = new Logger(CollectionService.name);

  constructor(private readonly repository: CollectionRepository) {}

  async create(createDto: CreateCollectionDto): Promise<Collection> {
    try {
      return await this.repository.create(createDto);
    } catch (error) {
      this.logger.error(
        `Failed to create collection for ${createDto.month}/${createDto.year}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findAll(): Promise<Collection[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      this.logger.error(
        'Failed to fetch collection history',
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findByPeriod(month: string, year: string): Promise<Collection | null> {
    try {
      return await this.repository.findByPeriod(month, year);
    } catch (error) {
      this.logger.error(
        `Failed to fetch collection for ${month}/${year}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(
    id: string,
    updateDto: UpdateCollectionDto,
  ): Promise<Collection> {
    const record = await this.repository.update(id, updateDto);
    if (!record) {
      throw new NotFoundException(`Collection List with ID ${id} not found`);
    }
    return record;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new NotFoundException(`Collection List with ID ${id} not found`);
    }
  }

  upsertByPeriod(
    month: string,
    year: string,
    updateDto: UpdateCollectionDto,
  ): Promise<Collection> {
    return this.repository
      .upsertByPeriod(month, year, updateDto)
      .catch((error: unknown) => {
        this.logger.error(
          `Failed to upsert collection for ${month}/${year} with ${updateDto.items?.length ?? 0} item(s)`,
          error instanceof Error ? error.stack : String(error),
        );
        throw error;
      });
  }
}
