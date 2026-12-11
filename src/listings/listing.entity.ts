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
  import { Status } from '../statuses/status.entity';

  @Entity('listings')
  export class Listing {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column({ type: 'text' })
    description: string;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    price: number;

    @ManyToOne(() => Status, (status) => status.listings, { nullable: false })
    @JoinColumn({ name: 'statusId' })
    status: Status;

    @Column()
    statusId: number;

    @ManyToOne(() => User, (user) => user.listings, { nullable: false })
    @JoinColumn({ name: 'sellerId' })
    seller: User;

    @Column()
    sellerId: number;

    @ManyToOne(() => Category, (category) => category.listings, { nullable: false })
    @JoinColumn({ name: 'categoryId' })
    category: Category;

    @Column()
    categoryId: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
  }
