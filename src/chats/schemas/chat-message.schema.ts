import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ChatMessageDocument = ChatMessage & Document;

@Schema({ timestamps: true })
export class ChatMessage {
  @Prop({ required: true, index: true })
  listingId: number;

  @Prop({ required: true })
  authorId: number;

  @Prop({ required: true })
  authorRole: string;

  @Prop({ required: true })
  text: string;
}

export const ChatMessageSchema = SchemaFactory.createForClass(ChatMessage);

ChatMessageSchema.index({ listingId: 1, createdAt: 1 });
