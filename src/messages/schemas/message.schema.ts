import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Attachment, AttachmentSchema } from './attachment.schema';

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({ required: true, index: true })
  ticketId: number;

  @Prop({ required: true })
  authorId: number;

  @Prop({ required: true })
  authorRole: string;

  @Prop({ required: true })
  text: string;

  @Prop({ type: [AttachmentSchema], default: [] })
  attachments: Attachment[];
}

export const MessageSchema = SchemaFactory.createForClass(Message);