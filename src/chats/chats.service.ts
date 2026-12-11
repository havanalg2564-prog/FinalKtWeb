import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ChatMessage, ChatMessageDocument } from './schemas/chat-message.schema';
import { Complaint, ComplaintDocument } from './schemas/complaint.schema';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';
import { UpdateChatMessageDto } from './dto/update-chat-message.dto';
import { CreateComplaintDto } from './dto/create-complaint.dto';

@Injectable()
export class ChatsService {
  constructor(
    @InjectModel(ChatMessage.name)
    private chatMessageModel: Model<ChatMessageDocument>,
    @InjectModel(Complaint.name)
    private complaintModel: Model<ComplaintDocument>,
  ) {}

  findAllMessages() {
    return this.chatMessageModel.find().sort({ createdAt: -1 }).exec();
  }

  findMessagesByListing(listingId: number) {
    return this.chatMessageModel
      .find({ listingId })
      .sort({ createdAt: 1 })
      .exec();
  }

  async findOneMessage(id: string) {
    const message = await this.chatMessageModel.findById(id).exec();
    if (!message) throw new NotFoundException('Message not found');
    return message;
  }

  createMessage(
    messageData: CreateChatMessageDto,
    authorId: number,
    authorRole: string,
  ) {
    return this.chatMessageModel.create({
      listingId: messageData.listingId,
      text: messageData.text,
      authorId,
      authorRole,
    });
  }

  async updateMessage(id: string, messageData: UpdateChatMessageDto) {
    await this.findOneMessage(id);
    return this.chatMessageModel
      .findByIdAndUpdate(id, { text: messageData.text }, { new: true })
      .exec();
  }

  async removeMessage(id: string) {
    await this.findOneMessage(id);
    return this.chatMessageModel.findByIdAndDelete(id).exec();
  }

  findAllComplaints() {
    return this.complaintModel.find().sort({ createdAt: -1 }).exec();
  }

  findComplaintsByListing(listingId: number) {
    return this.complaintModel
      .find({ listingId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOneComplaint(id: string) {
    const complaint = await this.complaintModel.findById(id).exec();
    if (!complaint) throw new NotFoundException('Complaint not found');
    return complaint;
  }

  createComplaint(complaintData: CreateComplaintDto, authorId: number) {
    return this.complaintModel.create({
      listingId: complaintData.listingId,
      categoryId: complaintData.categoryId,
      reason: complaintData.reason,
      text: complaintData.text,
      authorId,
    });
  }

  resolveComplaint(id: string) {
    return this.updateComplaintStatus(id, 'resolved');
  }

  rejectComplaint(id: string) {
    return this.updateComplaintStatus(id, 'rejected');
  }

  async updateComplaintStatus(id: string, status: string) {
    await this.findOneComplaint(id);
    return this.complaintModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();
  }

  async removeComplaint(id: string) {
    await this.findOneComplaint(id);
    return this.complaintModel.findByIdAndDelete(id).exec();
  }

  // Агрегация: число сообщений по объявлениям
  getMessageStatsByListing() {
    return this.chatMessageModel
      .aggregate([
        {
          $group: {
            _id: '$listingId',
            messagesCount: { $sum: 1 },
            lastMessageAt: { $max: '$createdAt' },
          },
        },
        { $sort: { messagesCount: -1 } },
      ])
      .exec();
  }

  // Агрегация: число жалоб по категориям
  getComplaintStatsByCategory() {
    return this.complaintModel
      .aggregate([
        {
          $group: {
            _id: '$categoryId',
            complaintsCount: { $sum: 1 },
            pendingCount: {
              $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
            },
          },
        },
        { $sort: { complaintsCount: -1 } },
      ])
      .exec();
  }
}
