import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Listing } from './listing.entity';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { FilterListingDto } from './dto/filter-listing.dto';
import { User } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Status } from '../statuses/status.entity';

@Injectable()
export class ListingsService {
  constructor(
    @InjectRepository(Listing)
    private listingsRepository: Repository<Listing>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(Status)
    private statusesRepository: Repository<Status>,
  ) {}

  findAll() {
    return this.listingsRepository.find({
      relations: { seller: true, category: true, status: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const listing = await this.listingsRepository.findOne({
      where: { id },
      relations: { seller: true, category: true, status: true },
    });
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }

  async create(listingData: CreateListingDto, sellerId: number) {
    const seller = await this.usersRepository.findOneBy({ id: sellerId });
    if (!seller) throw new NotFoundException('Seller not found');

    const category = await this.categoriesRepository.findOneBy({
      id: listingData.categoryId,
    });
    if (!category) throw new NotFoundException('Category not found');

    const defaultStatus = await this.statusesRepository.findOneBy({
      name: 'active',
    });
    if (!defaultStatus) throw new NotFoundException('Status not found');

    const listing = this.listingsRepository.create({
      title: listingData.title,
      description: listingData.description,
      price: listingData.price,
      seller,
      category,
      status: defaultStatus,
    });
    return this.listingsRepository.save(listing);
  }

  async update(id: number, listingData: UpdateListingDto) {
    await this.findOne(id);
    await this.listingsRepository.update(id, listingData);
    return this.findOne(id);
  }

  async updateStatus(id: number, statusId: number) {
    const listing = await this.findOne(id);

    const status = await this.statusesRepository.findOneBy({ id: statusId });
    if (!status) throw new NotFoundException('Status not found');

    listing.status = status;
    listing.statusId = status.id;

    return this.listingsRepository.save(listing);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.listingsRepository.delete(id);
  }

  findWithFilters(filter: FilterListingDto) {
    const qb = this.listingsRepository
      .createQueryBuilder('listing')
      .leftJoinAndSelect('listing.seller', 'seller')
      .leftJoinAndSelect('listing.category', 'category')
      .leftJoinAndSelect('listing.status', 'status');

    if (filter.statusId) {
      qb.andWhere('listing.statusId = :statusId', {
        statusId: filter.statusId,
      });
    }

    if (filter.categoryId) {
      qb.andWhere('listing.categoryId = :categoryId', {
        categoryId: filter.categoryId,
      });
    }

    if (filter.minPrice !== undefined) {
      qb.andWhere('listing.price >= :minPrice', {
        minPrice: filter.minPrice,
      });
    }

    if (filter.maxPrice !== undefined) {
      qb.andWhere('listing.price <= :maxPrice', {
        maxPrice: filter.maxPrice,
      });
    }

    return qb.orderBy('listing.createdAt', 'DESC').getMany();
  }

  // Агрегация: число объявлений по категориям
  getListingsCountByCategory() {
    return this.listingsRepository
      .createQueryBuilder('listing')
      .leftJoin('listing.category', 'category')
      .select('category.id', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('COUNT(listing.id)', 'listingsCount')
      .groupBy('category.id')
      .addGroupBy('category.name')
      .orderBy('COUNT(listing.id)', 'DESC')
      .getRawMany();
  }
}
