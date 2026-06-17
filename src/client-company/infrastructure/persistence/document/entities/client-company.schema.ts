import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { now, HydratedDocument } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type ClientCompanySchemaDocument =
  HydratedDocument<ClientCompanySchemaClass>;

class DesignationSchema {
  @Prop({
    type: String,
    required: true,
  })
  designation: string;

  @Prop({
    type: String,
    required: true,
  })
  basicPay: string;
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class ClientCompanySchemaClass extends EntityDocumentHelper {
  @Prop({
    type: String,
    required: true,
  })
  clientCompanyName: string;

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
    type: [DesignationSchema],
    required: true,
    default: [],
  })
  designations: DesignationSchema[];

  @Prop({
    type: Boolean,
    default: false,
  })
  enableCustomDateRange?: boolean;

  @Prop({
    type: Number,
    default: null,
  })
  previousMonthDay?: number;

  @Prop({
    type: Number,
    default: null,
  })
  currentMonthDay?: number;

  @Prop({
    type: String,
    enum: ['month', 'days'],
    default: 'month',
  })
  attendanceSelectionType?: 'month' | 'days';

  @Prop({
    type: [String],
    default: [],
  })
  employeeBiodataIds?: string[];

  @Prop({
    type: [String],
    default: [],
  })
  employeeGunmanIds?: string[];

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;

  @Prop()
  deletedAt?: Date;
}

export const ClientCompanySchema = SchemaFactory.createForClass(
  ClientCompanySchemaClass,
);

ClientCompanySchema.index({ clientCompanyName: 1 });
ClientCompanySchema.index({ 'designations.designation': 1 });
