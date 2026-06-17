import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, now } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type ClientCompanyAttendanceSchemaDocument =
  HydratedDocument<ClientCompanyAttendanceSchemaClass>;

class ClientCompanyAttendanceGroupSchema {
  @Prop({ type: String, required: true })
  clientCompanyId: string;

  @Prop({ type: String, required: true })
  designation: string;

  @Prop({ type: String, required: true })
  designationAmount: string;

  @Prop({ type: Number, required: true })
  days: number;

  @Prop({ type: Number, default: 0 })
  nightDays?: number;

  @Prop({ type: Number, default: 0 })
  extraDuties?: number;

  @Prop({ type: Number, default: 0 })
  nightExtraDuties?: number;

  @Prop({ type: [Number], default: [] })
  daysPresent?: number[];

  @Prop({ type: [Number], default: [] })
  nightDaysPresent?: number[];

  @Prop({ type: [Number], default: [] })
  extraDutiesDays?: number[];

  @Prop({ type: [Number], default: [] })
  nightExtraDutiesDays?: number[];
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class ClientCompanyAttendanceSchemaClass extends EntityDocumentHelper {
  @Prop({ type: String, required: true })
  biodataId: string;

  @Prop({ type: String, required: true })
  month: string;

  @Prop({ type: Number, required: true })
  year: number;

  @Prop({
    type: [ClientCompanyAttendanceGroupSchema],
    required: true,
    default: [],
  })
  groups: ClientCompanyAttendanceGroupSchema[];

  @Prop({ type: Number, default: 0 })
  totalDays?: number;

  @Prop({ type: Number, default: 0 })
  totalExtraDuties?: number;

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;
}

export const ClientCompanyAttendanceSchema = SchemaFactory.createForClass(
  ClientCompanyAttendanceSchemaClass,
);

ClientCompanyAttendanceSchema.index({ biodataId: 1 });
ClientCompanyAttendanceSchema.index({ month: 1, year: 1 });
ClientCompanyAttendanceSchema.index({ 'groups.clientCompanyId': 1 });
