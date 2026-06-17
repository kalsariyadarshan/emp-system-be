import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { now, HydratedDocument } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type GunmanSchemaDocument = HydratedDocument<GunmanSchemaClass>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class GunmanSchemaClass extends EntityDocumentHelper {
  @Prop({
    type: String,
    required: true,
  })
  name: string;

  @Prop({
    type: String,
    required: true,
  })
  fathersName: string;

  @Prop({
    type: String,
    required: true,
  })
  mothersName: string;

  @Prop({
    type: String,
  })
  nomineeRelation?: string;

  @Prop({
    type: Date,
    required: true,
  })
  dateOfBirth: Date;

  @Prop({
    type: String,
    required: true,
  })
  permanentAddress: string;

  @Prop({
    type: String,
  })
  gunLicenseNo?: string;

  @Prop({
    type: Date,
  })
  dateOfIssue?: Date;

  @Prop({
    type: String,
  })
  armDescriptions?: string;

  @Prop({
    type: String,
  })
  areaOfValidityOfLicense?: string;

  @Prop({
    type: String,
  })
  licenseIssuingAuthority?: string;

  @Prop({
    type: Date,
  })
  licenseValidUpto?: Date;

  @Prop({
    type: String,
    required: true,
  })
  localAddress: string;

  @Prop({
    type: String,
    required: true,
  })
  area: string;

  @Prop({
    type: String,
    required: true,
  })
  height: string;

  @Prop({
    type: String,
    required: true,
  })
  weight: string;

  @Prop({
    type: String,
    required: true,
  })
  education: string;

  @Prop({
    type: String,
    required: true,
  })
  unitDeployedAt: string;

  @Prop({
    type: Date,
    required: true,
  })
  deployedDate: Date;

  @Prop({
    type: String,
    required: true,
  })
  post: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  aadharNumber: string;

  @Prop({
    type: String,
    required: true,
  })
  mobileNumber: string;

  @Prop({
    type: String,
    required: true,
  })
  referencePersonName: string;

  @Prop({
    type: String,
  })
  employeeId?: string;

  @Prop({
    type: String,
  })
  photo?: string;

  @Prop({
    type: String,
  })
  aadharCardFront?: string;

  @Prop({
    type: String,
  })
  aadharCardBack?: string;

  @Prop({
    type: String,
  })
  gramSarpanchName?: string;

  @Prop({
    type: String,
  })
  gramSarpanchPhone?: string;

  @Prop({
    type: String,
  })
  bankingDetails?: string;

  @Prop({
    type: String,
  })
  bankName?: string;

  @Prop({
    type: String,
  })
  accountNo?: string;

  @Prop({
    type: String,
  })
  accountHolderName?: string;

  @Prop({
    type: String,
    enum: ['DCR', 'NEFT'],
  })
  method?: 'DCR' | 'NEFT';

  @Prop({
    type: String,
  })
  ifscCode?: string;

  @Prop({
    type: String,
  })
  bankAddress?: string;

  @Prop({
    type: String,
  })
  gunmanLicense?: string;

  @Prop({
    type: String,
  })
  renewalDate?: string;

  @Prop({
    type: Date,
  })
  dateFromWhichDeployed?: Date;

  @Prop({
    type: String,
  })
  uan?: string;

  @Prop({
    type: String,
  })
  pf?: string;

  @Prop({
    type: String,
  })
  esic?: string;

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;

  @Prop()
  deletedAt?: Date;
}

export const GunmanSchema = SchemaFactory.createForClass(GunmanSchemaClass);

GunmanSchema.index({ employeeId: 1 });
GunmanSchema.index({ name: 1 });
