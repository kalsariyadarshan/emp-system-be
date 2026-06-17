import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, now } from 'mongoose';
import { EntityDocumentHelper } from '../../../../../utils/document-entity-helper';

export type CollectionSchemaDocument = HydratedDocument<CollectionSchemaClass>;

class CollectionItemSchema {
  @Prop({ type: String, required: true })
  billingId: string;

  @Prop({ type: Number, default: 0 })
  receivedPayment: number;

  @Prop({ type: String, default: '' })
  paymentDate: string;

  @Prop({ type: String, default: '' })
  paymentMode: string;

  @Prop({ type: Number, default: 0 })
  tdsAmt: number;

  @Prop({ type: Number, default: 0 })
  othersDed: number;

  @Prop({ type: String, default: '' })
  bankName: string;

  @Prop({ type: Boolean, default: false })
  isPaid: boolean;
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    getters: true,
  },
})
export class CollectionSchemaClass extends EntityDocumentHelper {
  @Prop({ type: String, required: true })
  month: string;

  @Prop({ type: String, required: true })
  year: string;

  @Prop({ type: [CollectionItemSchema], default: [] })
  items: CollectionItemSchema[];

  @Prop({ default: now })
  createdAt: Date;

  @Prop({ default: now })
  updatedAt: Date;

  @Prop()
  deletedAt?: Date;
}

export const CollectionSchema = SchemaFactory.createForClass(
  CollectionSchemaClass,
);
