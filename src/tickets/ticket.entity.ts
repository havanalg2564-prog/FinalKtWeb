import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
  } from 'typeorm';
  import { User } from '../users/user.entity';
  import { Category } from '../categories/category.entity';
  import { Priority } from '../priorities/priority.entity';
  import { TicketStatus } from './ticket-status.enum';
  
  @Entity('tickets')
  export class Ticket {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column()
    title: string;
  
    @Column({ type: 'text' })
    description: string;
  
    @Column({ type: 'enum', enum: TicketStatus, default: TicketStatus.Open })
    status: TicketStatus;
  
    @ManyToOne(() => User, (user) => user.clientTickets, { nullable: false })
    @JoinColumn({ name: 'clientId' })
    client: User;
  
    @Column()
    clientId: number;
  
    @ManyToOne(() => User, (user) => user.agentTickets, { nullable: true })
    @JoinColumn({ name: 'agentId' })
    agent: User | null;
  
    @Column({ nullable: true })
    agentId: number | null;
  
    @ManyToOne(() => Category, (category) => category.tickets, { nullable: false })
    @JoinColumn({ name: 'categoryId' })
    category: Category;
  
    @Column()
    categoryId: number;
  
    @ManyToOne(() => Priority, (priority) => priority.tickets, { nullable: false })
    @JoinColumn({ name: 'priorityId' })
    priority: Priority;
  
    @Column()
    priorityId: number;
  
    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;
  }