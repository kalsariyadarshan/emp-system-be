import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { now, HydratedDocument } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type GstBillingClientCompanySchemaDocument =
  HydratedDocument<GstBillingClientCompanySchemaClass>;

class DesignationDetailSchema {
  @Prop({ type: String, required: true })
  designation: string;

  @Prop({ type: Number, required: true, min: 0 })
  ratePerHead: number;
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class GstBillingClientCompanySchemaClass extends EntityDocumentHelper {
  @Prop({ type: String, required: true })
  companyName: string;

  @Prop({ type: String, required: true })
  billName: string;

  @Prop({ type: String, default: '' })
  gstNo?: string;

  @Prop({ type: String })
  contactPerson?: string;

  @Prop({ type: String })
  mobileNo?: string;

  @Prop({ type: String })
  phoneNo?: string;

  @Prop({ type: String })
  email?: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isServiceCharge: boolean;

  @Prop({ type: Number, default: 0, min: 0 })
  serviceCharges: number;

  @Prop({ type: Boolean, default: false })
  isPf: boolean;

  @Prop({ type: Number, default: 12, min: 0 })
  pfCharges?: number;

  @Prop({ type: Boolean, default: false })
  isEsic: boolean;

  @Prop({ type: Number, default: 3.25, min: 0 })
  esicCharges?: number;

  @Prop({ type: [DesignationDetailSchema], default: [] })
  designationDetails: DesignationDetailSchema[];

  @Prop({ type: String })
  remark?: string;

  @Prop({ type: String })
  address?: string;

  @Prop({ type: String, required: true })
  city: string;

  @Prop({ type: String, required: true })
  area: string;

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;

  @Prop()
  deletedAt?: Date;
}

export const GstBillingClientCompanySchema = SchemaFactory.createForClass(
  GstBillingClientCompanySchemaClass,
);

GstBillingClientCompanySchema.index({ companyName: 1 });
GstBillingClientCompanySchema.index({ billName: 1 });
GstBillingClientCompanySchema.index({ gstNo: 1 });
GstBillingClientCompanySchema.index({ area: 1 });
