import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './ticket.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { FilterTicketDto } from './dto/filter-ticket.dto';
import { TicketStatus } from './ticket-status.enum';
import { User } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Priority } from '../priorities/priority.entity';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private ticketsRepository: Repository<Ticket>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(Priority)
    private prioritiesRepository: Repository<Priority>,
  ) {}

  findAll() {
    return this.ticketsRepository.find({
      relations: { client: true, agent: true, category: true, priority: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const ticket = await this.ticketsRepository.findOne({
      where: { id },
      relations: { client: true, agent: true, category: true, priority: true },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async create(ticketData: CreateTicketDto, clientId: number) {
    const client = await this.usersRepository.findOneBy({ id: clientId });
    if (!client) throw new NotFoundException('Client not found');

    const category = await this.categoriesRepository.findOneBy({
      id: ticketData.categoryId,
    });
    if (!category) throw new NotFoundException('Category not found');

    const priority = await this.prioritiesRepository.findOneBy({
      id: ticketData.priorityId,
    });
    if (!priority) throw new NotFoundException('Priority not found');

    const ticket = this.ticketsRepository.create({
      title: ticketData.title,
      description: ticketData.description,
      client,
      category,
      priority,
    });
    return this.ticketsRepository.save(ticket);
  }

  async update(id: number, ticketData: UpdateTicketDto) {
    await this.findOne(id);
    await this.ticketsRepository.update(id, ticketData);
    return this.findOne(id);
  }

  async updateStatus(id: number, newStatus: TicketStatus, agentId: number) {
    const ticket = await this.findOne(id);

    if (!ticket.agentId) {
      ticket.agentId = agentId;
    }
    ticket.status = newStatus;

    return this.ticketsRepository.save(ticket);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.ticketsRepository.delete(id);
  }

  findWithFilters(filter: FilterTicketDto) {
    const qb = this.ticketsRepository
      .createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.client', 'client')
      .leftJoinAndSelect('ticket.agent', 'agent')
      .leftJoinAndSelect('ticket.category', 'category')
      .leftJoinAndSelect('ticket.priority', 'priority');

    if (filter.status) {
      qb.andWhere('ticket.status = :status', { status: filter.status });
    }

    if (filter.priorityId) {
      qb.andWhere('ticket.priorityId = :priorityId', {
        priorityId: filter.priorityId,
      });
    }

    if (filter.categoryId) {
      qb.andWhere('ticket.categoryId = :categoryId', {
        categoryId: filter.categoryId,
      });
    }

    return qb.orderBy('ticket.createdAt', 'DESC').getMany();
  }
}