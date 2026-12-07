import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    UseGuards,
  } from '@nestjs/common';
  import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
  import { TicketsService } from './tickets.service';
  import { CreateTicketDto } from './dto/create-ticket.dto';
  import { UpdateTicketDto } from './dto/update-ticket.dto';
  import { FilterTicketDto } from './dto/filter-ticket.dto';
  import { UpdateTicketStatusDto } from './dto/update-ticket.dto';  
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
  
  @ApiTags('tickets')
  @ApiBearerAuth()
  @Controller('tickets')
  @UseGuards(JwtAuthGuard, RolesGuard)
  export class TicketsController {
    constructor(private readonly ticketsService: TicketsService) {}
  
    @Get()
    @ApiOperation({ summary: 'Список тикетов' })
    findAll() {
      return this.ticketsService.findAll();
    }
  
    @Get('filter')
    @ApiOperation({ summary: 'Фильтр тикетов по статусу, приоритету, категории' })
    filter(@Query() filter: FilterTicketDto) {
      return this.ticketsService.findWithFilters(filter);
    }
  
    @Get(':id')
    @ApiOperation({ summary: 'Один тикет' })
    findOne(@Param('id', ParseIntPipe) id: number) {
      return this.ticketsService.findOne(id);
    }
  
    @Post()
    @Roles(Role.Client)
    @ApiOperation({ summary: 'Создать тикет (только client)' })
    create(
      @Body() ticketData: CreateTicketDto,
      @CurrentUser() currentUser: AuthUser,
    ) {
      return this.ticketsService.create(ticketData, currentUser.id);
    }
  
    @Patch(':id')
    @Roles(Role.Client)
    @ApiOperation({ summary: 'Обновить тикет (только client)' })
    update(
      @Param('id', ParseIntPipe) id: number,
      @Body() ticketData: UpdateTicketDto,
    ) {
      return this.ticketsService.update(id, ticketData);
    }
  
    @Patch(':id/status')
    @Roles(Role.Agent, Role.Admin)
    @ApiOperation({ summary: 'Сменить статус тикета (agent / admin)' })
    updateStatus(
      @Param('id', ParseIntPipe) id: number,
      @Body() { status }: UpdateTicketStatusDto,
      @CurrentUser() currentUser: AuthUser,
    ) {
      return this.ticketsService.updateStatus(id, status, currentUser.id);
    }
  
    @Delete(':id')
    @Roles(Role.Admin)
    @ApiOperation({ summary: 'Удалить тикет (только admin)' })
    remove(@Param('id', ParseIntPipe) id: number) {
      return this.ticketsService.remove(id);
    }
  }