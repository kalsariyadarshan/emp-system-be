import { Injectable } from '@nestjs/common';
import { Collection } from '../../domain/collection';
import { CreateCollectionDto } from '../../dto/create-collection.dto';
import { UpdateCollectionDto } from '../../dto/update-collection.dto';

@Injectable()
export abstract class CollectionRepository {
  abstract create(createDto: CreateCollectionDto): Promise<Collection>;
  abstract findAll(): Promise<Collection[]>;
  abstract findByPeriod(
    month: string,
    year: string,
  ): Promise<Collection | null>;
  abstract upsertByPeriod(
    month: string,
    year: string,
    updateDto: UpdateCollectionDto,
  ): Promise<Collection>;
  abstract update(
    id: string,
    updateDto: UpdateCollectionDto,
  ): Promise<Collection | null>;
  abstract delete(id: string): Promise<boolean>;
}
