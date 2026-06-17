import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { now, HydratedDocument } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type CompanySchemaDocument = HydratedDocument<CompanySchemaClass>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class CompanySchemaClass extends EntityDocumentHelper {
  @Prop({
    type: String,
    required: true,
  })
  name: string;

  @Prop({
    type: String,
    required: true,
  })
  address: string;

  @Prop({
    type: String,
    required: true,
  })
  phone1: string;

  @Prop({
    type: String,
  })
  phone2?: string;

  @Prop({
    type: String,
  })
  website?: string;

  @Prop({
    type: String,
  })
  email?: string;

  @Prop({
    type: String,
  })
  companyAccountNumber?: string;

  @Prop({
    type: String,
  })
  bankName?: string;

  @Prop({
    type: String,
  })
  ifscCode?: string;

  @Prop({
    type: String,
  })
  bankBranch?: string;

  @Prop({
    type: String,
  })
  panNo?: string;

  @Prop({
    type: String,
  })
  gstNo?: string;

  @Prop({
    type: String,
  })
  subtitle?: string;

  @Prop({
    type: String,
  })
  pfCode?: string;

  @Prop({
    type: String,
  })
  esicCode?: string;

  @Prop({
    type: String,
  })
  logo?: string;

  @Prop({
    type: [String],
    default: [],
  })
  areaList: string[];

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;

  @Prop()
  deletedAt?: Date;
}

export const CompanySchema = SchemaFactory.createForClass(CompanySchemaClass);

CompanySchema.index({ name: 1 });
