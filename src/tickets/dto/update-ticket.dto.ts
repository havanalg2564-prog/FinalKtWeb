import { PartialType } from '@nestjs/mapped-types';
import { CreateTicketDto } from './create-ticket.dto';
import { IsEnum } from 'class-validator';
import { TicketStatus } from '../ticket-status.enum';

export class UpdateTicketStatusDto {
  @IsEnum(TicketStatus)
  status: TicketStatus;
}

export class UpdateTicketDto extends PartialType(CreateTicketDto) {}