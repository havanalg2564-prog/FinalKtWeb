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
  import { MessagesService } from './messages.service';
  import { CreateMessageDto } from './dto/create-message.dto';
  import { UpdateMessageDto } from './dto/update-message.dto';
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
  
  @ApiTags('messages')
  @ApiBearerAuth()
  @Controller('messages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  export class MessagesController {
    constructor(private readonly messagesService: MessagesService) {}
  
    @Get()
    @Roles(Role.Agent, Role.Admin)
    @ApiOperation({ summary: 'Список всех сообщений' })
    findAll() {
      return this.messagesService.findAll();
    }
  
    @Get('ticket/:ticketId')
    @ApiOperation({ summary: 'Сообщения по тикету' })
    findByTicket(@Param('ticketId', ParseIntPipe) ticketId: number) {
      return this.messagesService.findByTicket(ticketId);
    }
  
    @Get('stats/by-ticket')
    @Roles(Role.Agent, Role.Admin)
    @ApiOperation({ summary: 'Агрегация: число сообщений по тикетам' })
    statsByTicket() {
      return this.messagesService.getStatsByTicket();
    }
  
    @Get('stats/attachments')
    @Roles(Role.Agent, Role.Admin)
    @ApiOperation({ summary: 'Агрегация: суммарный размер вложений по MIME-типу' })
    statsAttachments() {
      return this.messagesService.getAttachmentStats();
    }
  
    @Get(':id')
    @ApiOperation({ summary: 'Одно сообщение' })
    findOne(@Param('id') id: string) {
      return this.messagesService.findOne(id);
    }
  
    @Post()
    @ApiOperation({ summary: 'Создать сообщение в тикете' })
    create(
      @Body() messageData: CreateMessageDto,
      @CurrentUser() currentUser: AuthUser,
    ) {
      return this.messagesService.create(
        messageData,
        currentUser.id,
        currentUser.role,
      );
    }
  
    @Patch(':id')
    @ApiOperation({ summary: 'Обновить сообщение (только автор)' })
    update(
      @Param('id') id: string,
      @Body() messageData: UpdateMessageDto,
    ) {
      return this.messagesService.update(id, messageData);
    }
  
    @Delete(':id')
    @Roles(Role.Admin)
    @ApiOperation({ summary: 'Удалить сообщение (только админ)' })
    remove(@Param('id') id: string) {
      return this.messagesService.remove(id);
    }
  }