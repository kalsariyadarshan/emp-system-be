import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, now } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type AttendanceSchemaDocument = HydratedDocument<AttendanceSchemaClass>;

class AttendanceGroupSchema {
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
export class AttendanceSchemaClass extends EntityDocumentHelper {
  @Prop({ type: String, required: true })
  biodataId: string;

  @Prop({ type: String, required: true })
  month: string;

  @Prop({ type: Number, required: true })
  year: number;

  @Prop({ type: [AttendanceGroupSchema], required: true, default: [] })
  groups: AttendanceGroupSchema[];

  @Prop({ type: Number, default: 0 })
  totalDays?: number;

  @Prop({ type: Number, default: 0 })
  totalExtraDuties?: number;

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;
}

export const AttendanceSchema = SchemaFactory.createForClass(
  AttendanceSchemaClass,
);

AttendanceSchema.index({ biodataId: 1 });
AttendanceSchema.index({ month: 1, year: 1 });
AttendanceSchema.index({ 'groups.clientCompanyId': 1 });
