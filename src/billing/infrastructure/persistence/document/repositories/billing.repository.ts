import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Billing } from '../../../../domain/billing';
import { CreateBillingDto } from '../../../../dto/create-billing.dto';
import { QueryBillingDto } from '../../../../dto/query-billing.dto';
import { UpdateBillingDto } from '../../../../dto/update-billing.dto';
import { BillingRepository } from '../../billing.repository';
import {
  BillingSchemaClass,
  BillingSchemaDocument,
} from '../entities/billing.schema';

const roundAmount = (value: number): number => Number(value.toFixed(2));

@Injectable()
export class BillingDocumentRepository implements BillingRepository {
  constructor(
    @InjectModel(BillingSchemaClass.name)
    private readonly billingModel: Model<BillingSchemaDocument>,
  ) {}

  async create(createDto: CreateBillingDto): Promise<Billing> {
    const payload = this.preparePayload(createDto);
    const record = new this.billingModel(payload);
    const saved = await record.save();
    return this.toDomain(saved);
  }

  async findAll(
    query: QueryBillingDto,
  ): Promise<{ data: Billing[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const filter = search
      ? {
          $or: [
            { companyName: { $regex: search, $options: 'i' } },
            { billNo: { $regex: search, $options: 'i' } },
            { month: { $regex: search, $options: 'i' } },
            { 'items.designation': { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const sort: Record<string, 1 | -1> = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.billingModel.find(filter).sort(sort).skip(skip).limit(limit).exec(),
      this.billingModel.countDocuments(filter).exec(),
    ]);

    return {
      data: data.map((item) => this.toDomain(item)),
      total,
    };
  }

  async findById(id: string): Promise<Billing | null> {
    const record = await this.billingModel.findById(id).exec();
    return record ? this.toDomain(record) : null;
  }

  async update(
    id: string,
    updateDto: UpdateBillingDto,
  ): Promise<Billing | null> {
    const current = await this.billingModel.findById(id).exec();
    if (!current) {
      return null;
    }

    const payload = this.preparePayload({
      companyName: updateDto.companyName ?? current.companyName,
      billingType: updateDto.billingType ?? current.billingType ?? 'gst',
      month: updateDto.month ?? current.month,
      monthDays: updateDto.monthDays ?? current.monthDays,
      items: updateDto.items ?? current.items,
      billDate: updateDto.billDate ?? current.billDate,
      billNo: updateDto.billNo ?? current.billNo ?? '',
      servicePenalty: updateDto.servicePenalty ?? current.servicePenalty,
      shortDutiesAmount:
        updateDto.shortDutiesAmount ?? current.shortDutiesAmount,
      extraDutiesAmount:
        updateDto.extraDutiesAmount ?? current.extraDutiesAmount,
      transportCharges: updateDto.transportCharges ?? current.transportCharges,
      roomRent: updateDto.roomRent ?? current.roomRent ?? 0,
      isPf: updateDto.isPf ?? current.isPf ?? false,
      pfPercent: updateDto.pfPercent,
      isEsic: updateDto.isEsic ?? current.isEsic ?? false,
      esicPercent: updateDto.esicPercent,
      esicAmount: updateDto.esicAmount,
      isServiceCharge:
        updateDto.isServiceCharge ?? current.isServiceCharge ?? false,
      serviceChargePercent: updateDto.serviceChargePercent,
      isSgst: updateDto.isSgst ?? current.isSgst ?? false,
      sgstPercent: updateDto.sgstPercent,
      sgstAmount: updateDto.sgstAmount,
      isCgst: updateDto.isCgst ?? current.isCgst ?? false,
      cgstPercent: updateDto.cgstPercent,
      cgstAmount: updateDto.cgstAmount,
      isIgst: updateDto.isIgst ?? current.isIgst ?? false,
      igstPercent: updateDto.igstPercent,
      remark: updateDto.remark ?? current.remark,
    } as any);

    const record = await this.billingModel
      .findByIdAndUpdate(id, payload, { new: true })
      .exec();
    return record ? this.toDomain(record) : null;
  }

  async delete(id: string): Promise<void> {
    await this.billingModel.findByIdAndDelete(id).exec();
  }

  private preparePayload(createDto: CreateBillingDto) {
    const items = (createDto.items || []).map((item) => ({
      designation: item.designation,
      ratePerHead: Number(item.ratePerHead || 0),
      noOfPersonnel: Number(item.noOfPersonnel || 0),
      days: Number(item.days || 0),
      amount: roundAmount(
        Number(item.amount ?? item.ratePerHead * item.noOfPersonnel),
      ),
    }));

    const subTotal = roundAmount(
      items.reduce((total, item) => total + item.amount, 0),
    );
    const servicePenalty = Number(createDto.servicePenalty || 0);
    const billingType = createDto.billingType ?? 'gst';
    const isWithoutGst = billingType === 'without_gst';
    const shortDutiesAmount = isWithoutGst
      ? 0
      : Number(createDto.shortDutiesAmount || 0);
    const extraDutiesAmount = isWithoutGst
      ? 0
      : Number(createDto.extraDutiesAmount || 0);
    const transportCharges = Number(createDto.transportCharges || 0);
    const roomRent = Number(createDto.roomRent || 0);
    const isPf = !isWithoutGst && createDto.isPf === true;
    const isEsic = createDto.isEsic === true;
    const isServiceCharge = createDto.isServiceCharge === true;
    const isSgst = !isWithoutGst && createDto.isSgst === true;
    const isCgst = !isWithoutGst && createDto.isCgst === true;
    const isIgst = !isWithoutGst && createDto.isIgst === true;
    const pfPercent = Number(createDto.pfPercent ?? 12);
    const esicPercent = Number(createDto.esicPercent ?? 3.25);
    const serviceChargePercent = Number(createDto.serviceChargePercent ?? 0);
    const sgstPercent = Number(createDto.sgstPercent ?? 9);
    const cgstPercent = Number(createDto.cgstPercent ?? 9);
    const igstPercent = Number(createDto.igstPercent ?? 18);
    const pfAmount = isWithoutGst
      ? 0
      : isPf
        ? roundAmount((subTotal * pfPercent) / 100)
        : 0;
    const esicAmount = isWithoutGst
      ? Number(createDto.esicAmount || 0)
      : isEsic
        ? roundAmount((subTotal * esicPercent) / 100)
        : 0;
    const serviceChargeAmount = isServiceCharge
      ? roundAmount((subTotal * serviceChargePercent) / 100)
      : 0;
    const taxableAmount = isWithoutGst
      ? roundAmount(
          subTotal -
            servicePenalty +
            esicAmount +
            serviceChargeAmount +
            transportCharges +
            roomRent,
        )
      : roundAmount(
          subTotal -
            servicePenalty -
            shortDutiesAmount +
            extraDutiesAmount +
            transportCharges +
            roomRent +
            pfAmount +
            esicAmount +
            serviceChargeAmount,
        );
    const sgstAmount = isWithoutGst
      ? Number(createDto.sgstAmount || 0)
      : isSgst
        ? roundAmount((taxableAmount * sgstPercent) / 100)
        : 0;
    const cgstAmount = isWithoutGst
      ? Number(createDto.cgstAmount || 0)
      : isCgst
        ? roundAmount((taxableAmount * cgstPercent) / 100)
        : 0;
    const igstAmount = isWithoutGst
      ? 0
      : isIgst
        ? roundAmount((taxableAmount * igstPercent) / 100)
        : 0;
    const totalAmount = roundAmount(
      taxableAmount + sgstAmount + cgstAmount + igstAmount,
    );

    return {
      ...createDto,
      billingType,
      items,
      subTotal,
      servicePenalty,
      shortDutiesAmount,
      extraDutiesAmount,
      transportCharges,
      roomRent,
      isPf,
      pfPercent,
      pfAmount,
      isEsic,
      esicPercent,
      esicAmount,
      isServiceCharge,
      serviceChargePercent,
      serviceChargeAmount,
      isSgst,
      sgstPercent,
      sgstAmount,
      isCgst,
      cgstPercent,
      cgstAmount,
      isIgst,
      igstPercent,
      igstAmount,
      totalAmount,
    };
  }

  private toDomain(item: BillingSchemaDocument): Billing {
    return {
      id: item._id.toString(),
      companyName: item.companyName,
      billingType: item.billingType,
      month: item.month,
      monthDays: item.monthDays,
      items: item.items || [],
      billDate: item.billDate,
      billNo: item.billNo || '',
      subTotal: item.subTotal,
      servicePenalty: item.servicePenalty,
      shortDutiesAmount: item.shortDutiesAmount,
      extraDutiesAmount: item.extraDutiesAmount,
      transportCharges: item.transportCharges,
      roomRent: item.roomRent || 0,
      isPf: item.isPf,
      pfPercent: item.pfPercent,
      pfAmount: item.pfAmount,
      isEsic: item.isEsic,
      esicPercent: item.esicPercent,
      esicAmount: item.esicAmount,
      isServiceCharge: item.isServiceCharge,
      serviceChargePercent: item.serviceChargePercent,
      serviceChargeAmount: item.serviceChargeAmount,
      isSgst: item.isSgst,
      sgstPercent: item.sgstPercent,
      sgstAmount: item.sgstAmount,
      isCgst: item.isCgst,
      cgstPercent: item.cgstPercent,
      cgstAmount: item.cgstAmount,
      isIgst: item.isIgst,
      igstPercent: item.igstPercent,
      igstAmount: item.igstAmount,
      totalAmount: item.totalAmount,
      remark: item.remark,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      deletedAt: item.deletedAt,
    };
  }
}
