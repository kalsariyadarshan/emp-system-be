import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Collection } from '../../../../domain/collection';
import { CreateCollectionDto } from '../../../../dto/create-collection.dto';
import { UpdateCollectionDto } from '../../../../dto/update-collection.dto';
import { CollectionRepository } from '../../collection.repository';
import {
  CollectionSchemaClass,
  CollectionSchemaDocument,
} from '../entities/collection.schema';

@Injectable()
export class CollectionDocumentRepository
  implements CollectionRepository, OnModuleInit
{
  constructor(
    @InjectModel(CollectionSchemaClass.name)
    private readonly collectionModel: Model<CollectionSchemaDocument>,
  ) {}

  async onModuleInit() {
    // These indexes are from an older version of the schema and need to be removed if they exist.
    // We suppress 'IndexNotFound' (code 27) errors to keep startup logs clean.
    try {
      await this.collectionModel.collection.dropIndex('billingId_1');
    } catch (error: any) {
      if (error.code !== 27) {
        console.error('Unexpected error dropping index billingId_1:', error);
      }
    }

    try {
      await this.collectionModel.collection.dropIndex('month_1_year_1');
    } catch (error: any) {
      if (error.code !== 27) {
        console.error('Unexpected error dropping index month_1_year_1:', error);
      }
    }
  }

  async create(createDto: CreateCollectionDto): Promise<Collection> {
    const record = new this.collectionModel(this.preparePayload(createDto));
    const saved = await record.save();
    return this.toDomain(saved);
  }

  async findAll(): Promise<Collection[]> {
    const records = await this.collectionModel
      .find()
      .sort({ createdAt: -1 })
      .exec();

    return records.map((record) => this.toDomain(record));
  }

  async findByPeriod(month: string, year: string): Promise<Collection | null> {
    const record = await this.collectionModel
      .findOne({ month, year })
      .sort({ createdAt: -1 })
      .exec();
    return record ? this.toDomain(record) : null;
  }

  async upsertByPeriod(
    month: string,
    year: string,
    updateDto: UpdateCollectionDto,
  ): Promise<Collection> {
    const payload = this.preparePayload(updateDto);
    const record = await this.collectionModel
      .findOneAndUpdate(
        { month, year },
        {
          $set: payload,
          $setOnInsert: { month, year },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      )
      .exec();

    return this.toDomain(record);
  }

  async update(
    id: string,
    updateDto: UpdateCollectionDto,
  ): Promise<Collection | null> {
    const record = await this.collectionModel
      .findByIdAndUpdate(id, this.preparePayload(updateDto), { new: true })
      .exec();
    return record ? this.toDomain(record) : null;
  }

  async delete(id: string): Promise<boolean> {
    const record = await this.collectionModel.findByIdAndDelete(id).exec();
    return Boolean(record);
  }

  private preparePayload(
    dto: Pick<CreateCollectionDto, 'items'> | UpdateCollectionDto,
  ) {
    if (!('items' in dto)) {
      return dto;
    }

    return {
      ...dto,
      items: Array.isArray(dto.items)
        ? dto.items.map((item) => ({
            billingId: item.billingId,
            receivedPayment: Number(item.receivedPayment || 0),
            paymentDate: item.paymentDate || '',
            paymentMode: item.paymentMode || '',
            tdsAmt: Number(item.tdsAmt || 0),
            othersDed: Number(item.othersDed || 0),
            bankName: item.bankName || '',
            isPaid: item.isPaid ?? false,
          }))
        : [],
    };
  }

  private toDomain(item: CollectionSchemaDocument): Collection {
    const items = Array.isArray(item.items) ? item.items : [];

    return {
      id: item._id.toString(),
      month: item.month,
      year: item.year,
      items: items.map((subItem) => ({
        billingId: subItem.billingId,
        receivedPayment: subItem.receivedPayment,
        paymentDate: subItem.paymentDate,
        paymentMode: subItem.paymentMode,
        tdsAmt: subItem.tdsAmt,
        othersDed: subItem.othersDed,
        bankName: subItem.bankName,
        isPaid: subItem.isPaid,
      })),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      deletedAt: item.deletedAt,
    };
  }
}
