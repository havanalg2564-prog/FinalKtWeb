import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name)
    private messageModel: Model<MessageDocument>,
  ) {}

  findAll() {
    return this.messageModel.find().sort({ createdAt: -1 }).exec();
  }

  findByTicket(ticketId: number) {
    return this.messageModel.find({ ticketId }).sort({ createdAt: 1 }).exec();
  }

  async findOne(id: string) {
    const message = await this.messageModel.findById(id).exec();
    if (!message) throw new NotFoundException('Message not found');
    return message;
  }

  create(messageData: CreateMessageDto, authorId: number, authorRole: string) {
    return this.messageModel.create({
      ticketId: messageData.ticketId,
      text: messageData.text,
      attachments: messageData.attachments ?? [],
      authorId,
      authorRole,
    });
  }

  async update(id: string, messageData: UpdateMessageDto) {
    await this.findOne(id);
    return this.messageModel
      .findByIdAndUpdate(id, messageData, { new: true })
      .exec();
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.messageModel.findByIdAndDelete(id).exec();
  }

  // Среднее число сообщений на тикет и общее число сообщений по тикетам
  getStatsByTicket() {
    return this.messageModel
      .aggregate([
        {
          $group: {
            _id: '$ticketId',
            messagesCount: { $sum: 1 },
            lastMessageAt: { $max: '$createdAt' },
          },
        },
        { $sort: { messagesCount: -1 } },
      ])
      .exec();
  }

  // Агрегация по статусам вложений: суммарный размер файлов и топ MIME-типов
  getAttachmentStats() {
    return this.messageModel
      .aggregate([
        { $match: { 'attachments.0': { $exists: true } } },
        { $unwind: '$attachments' },
        {
          $group: {
            _id: '$attachments.mimeType',
            totalBytes: { $sum: '$attachments.size' },
            filesCount: { $sum: 1 },
          },
        },
        { $sort: { totalBytes: -1 } },
      ])
      .exec();
  }
}