import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ComplaintReason {
  Fraud = 'fraud',
  Prohibited = 'prohibited',
  Spam = 'spam',
  Other = 'other',
}

export type ComplaintDocument = Complaint & Document;

@Schema({ timestamps: true })
export class Complaint {
  @Prop({ required: true, index: true })
  listingId: number;

  @Prop({ required: true })
  categoryId: number;

  @Prop({ required: true })
  authorId: number;

  @Prop({ required: true, enum: ComplaintReason })
  reason: ComplaintReason;

  @Prop({ required: true })
  text: string;

  @Prop({ type: String, enum: ['pending', 'resolved', 'rejected'], default: 'pending' })
  status: string;
}

export const ComplaintSchema = SchemaFactory.createForClass(Complaint);

ComplaintSchema.index({ listingId: 1, createdAt: -1 });
ComplaintSchema.index({ categoryId: 1 });
