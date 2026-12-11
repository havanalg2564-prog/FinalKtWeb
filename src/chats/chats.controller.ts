import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    UseGuards,
  } from '@nestjs/common';
  import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
  import { ChatsService } from './chats.service';
  import { CreateChatMessageDto } from './dto/create-chat-message.dto';
  import { UpdateChatMessageDto } from './dto/update-chat-message.dto';
  import { CreateComplaintDto } from './dto/create-complaint.dto';
  import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
  import { RolesGuard } from '../auth/guards/roles.guard';
  import { Roles } from '../auth/decorators/roles.decorator';
  import { CurrentUser } from '../auth/decorators/current-user.decorator';
  import { Role } from '../users/role.enum';

  interface AuthUser {
    id: number;
    email: string;
    role: Role;
  }

  @ApiTags('chats')
  @ApiBearerAuth()
  @Controller('chats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  export class ChatsController {
    constructor(private readonly chatsService: ChatsService) {}

    @Get('messages')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Список всех сообщений переписки' })
    findAllMessages() {
      return this.chatsService.findAllMessages();
    }

    @Get('messages/listing/:listingId')
    @ApiOperation({ summary: 'Переписка по объявлению' })
    findMessagesByListing(@Param('listingId', ParseIntPipe) listingId: number) {
      return this.chatsService.findMessagesByListing(listingId);
    }

    @Get('messages/stats/by-listing')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Агрегация: число сообщений по объявлениям' })
    messageStatsByListing() {
      return this.chatsService.getMessageStatsByListing();
    }

    @Get('messages/:id')
    @ApiOperation({ summary: 'Одно сообщение переписки' })
    findOneMessage(@Param('id') id: string) {
      return this.chatsService.findOneMessage(id);
    }

    @Post('messages')
    @ApiOperation({ summary: 'Написать сообщение в переписку по объявлению' })
    createMessage(
      @Body() messageData: CreateChatMessageDto,
      @CurrentUser() currentUser: AuthUser,
    ) {
      return this.chatsService.createMessage(
        messageData,
        currentUser.id,
        currentUser.role,
      );
    }

    @Patch('messages/:id')
    @ApiOperation({ summary: 'Обновить сообщение переписки' })
    updateMessage(
      @Param('id') id: string,
      @Body() messageData: UpdateChatMessageDto,
    ) {
      return this.chatsService.updateMessage(id, messageData);
    }

    @Delete('messages/:id')
    @Roles(Role.Admin)
    @ApiOperation({ summary: 'Удалить сообщение переписки (только админ)' })
    removeMessage(@Param('id') id: string) {
      return this.chatsService.removeMessage(id);
    }

    @Get('complaints')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Список всех жалоб' })
    findAllComplaints() {
      return this.chatsService.findAllComplaints();
    }

    @Get('complaints/stats/by-category')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Агрегация: число жалоб по категориям' })
    complaintStatsByCategory() {
      return this.chatsService.getComplaintStatsByCategory();
    }

    @Get('complaints/listing/:listingId')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Жалобы на объявление' })
    findComplaintsByListing(@Param('listingId', ParseIntPipe) listingId: number) {
      return this.chatsService.findComplaintsByListing(listingId);
    }

    @Get('complaints/:id')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Одна жалоба' })
    findOneComplaint(@Param('id') id: string) {
      return this.chatsService.findOneComplaint(id);
    }

    @Post('complaints')
    @Roles(Role.Buyer, Role.Seller, Role.Admin)
    @ApiOperation({ summary: 'Пожаловаться на объявление (buyer / seller / admin)' })
    createComplaint(
      @Body() complaintData: CreateComplaintDto,
      @CurrentUser() currentUser: AuthUser,
    ) {
      return this.chatsService.createComplaint(complaintData, currentUser.id);
    }

    @Patch('complaints/:id/resolve')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Принять жалобу (moderator / admin)' })
    resolveComplaint(@Param('id') id: string) {
      return this.chatsService.resolveComplaint(id);
    }

    @Patch('complaints/:id/reject')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Отклонить жалобу (moderator / admin)' })
    rejectComplaint(@Param('id') id: string) {
      return this.chatsService.rejectComplaint(id);
    }

    @Delete('complaints/:id')
    @Roles(Role.Admin)
    @ApiOperation({ summary: 'Удалить жалобу (только админ)' })
    removeComplaint(@Param('id') id: string) {
      return this.chatsService.removeComplaint(id);
    }
  }
