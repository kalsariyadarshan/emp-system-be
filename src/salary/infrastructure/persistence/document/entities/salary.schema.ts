import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { now, HydratedDocument } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type SalarySchemaDocument = HydratedDocument<SalarySchemaClass>;

class SalaryGroupSchema {
  @Prop({
    type: String,
    required: true,
  })
  clientCompanyId: string;

  @Prop({
    type: String,
    required: true,
  })
  designation: string;

  @Prop({
    type: String,
    required: true,
  })
  designationAmount: string;

  @Prop({
    type: Number,
    required: true,
  })
  days: number;

  @Prop({
    type: Boolean,
    default: false,
  })
  pTax: boolean;

  @Prop({
    type: Boolean,
    default: false,
  })
  medical: boolean;

  @Prop({
    type: Number,
    default: 0,
  })
  dailyRate?: number;

  @Prop({
    type: Number,
    default: 0,
  })
  calculatedSalary?: number;

  @Prop({
    type: [Number],
    default: [],
  })
  daysPresent?: number[];

  @Prop({
    type: Number,
    default: 0,
  })
  extraDuties?: number;

  @Prop({
    type: [Number],
    default: [],
  })
  extraDutiesDays?: number[];
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class SalarySchemaClass extends EntityDocumentHelper {
  @Prop({
    type: String,
    required: true,
  })
  biodataId: string;

  @Prop({
    type: String,
    required: true,
  })
  month: string;

  @Prop({
    type: Number,
    required: false,
  })
  year?: number;

  @Prop({
    type: [SalaryGroupSchema],
    required: true,
    default: [],
  })
  groups: SalaryGroupSchema[];

  @Prop({
    type: Number,
    default: 0,
  })
  mess?: number;

  @Prop({
    type: [Number],
    default: [],
  })
  advance?: number[];

  @Prop({
    type: Number,
    default: 0,
  })
  pf?: number;

  @Prop({
    type: Number,
    default: 0,
  })
  esic?: number;

  @Prop({
    type: Number,
    default: 31,
  })
  daysInMonth?: number;

  @Prop({
    type: Number,
    default: 0,
  })
  totalSalary?: number;

  @Prop({
    type: Number,
    default: 0,
  })
  medicalDeduction?: number;

  @Prop({
    type: Number,
    default: 0,
  })
  netSalary?: number;

  @Prop({
    type: Number,
    default: 0,
  })
  uniform?: number;

  @Prop({
    type: Number,
    default: 0,
  })
  ptaxTotal?: number;

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;

  @Prop()
  deletedAt?: Date;
}

export const SalarySchema = SchemaFactory.createForClass(SalarySchemaClass);

SalarySchema.index({ biodataId: 1 });
SalarySchema.index({ month: 1 });
SalarySchema.index({ biodataId: 1, month: 1 }); // Removed unique constraint to allow same month in different years
