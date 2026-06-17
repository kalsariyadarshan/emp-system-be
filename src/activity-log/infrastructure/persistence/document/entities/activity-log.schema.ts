import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { now, HydratedDocument } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type ActivityLogSchemaDocument =
  HydratedDocument<ActivityLogSchemaClass>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class ActivityLogSchemaClass extends EntityDocumentHelper {
  @Prop({
    type: String,
    required: true,
  })
  userId: string;

  @Prop({
    type: String,
    required: true,
  })
  userName: string;

  @Prop({
    type: String,
  })
  userEmail?: string;

  @Prop({
    type: String,
    required: true,
  })
  action: string;

  @Prop({
    type: String,
  })
  details?: string;

  @Prop({
    type: String,
  })
  clientCompanyId?: string;

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;
}

export const ActivityLogSchema = SchemaFactory.createForClass(
  ActivityLogSchemaClass,
);

ActivityLogSchema.index({ userId: 1 });
ActivityLogSchema.index({ clientCompanyId: 1 });
ActivityLogSchema.index({ createdAt: -1 });
ActivityLogSchema.index({
  action: 'text',
  userName: 'text',
  userEmail: 'text',
});
