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
  import { ListingsService } from './listings.service';
  import { CreateListingDto } from './dto/create-listing.dto';
  import { UpdateListingDto } from './dto/update-listing.dto';
  import { FilterListingDto } from './dto/filter-listing.dto';
  import { UpdateListingStatusDto } from './dto/update-listing.dto';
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

  @ApiTags('listings')
  @ApiBearerAuth()
  @Controller('listings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  export class ListingsController {
    constructor(private readonly listingsService: ListingsService) {}

    @Get()
    @ApiOperation({ summary: 'Список объявлений' })
    findAll() {
      return this.listingsService.findAll();
    }

    @Get('filter')
    @ApiOperation({ summary: 'Фильтр объявлений по статусу, категории, цене' })
    filter(@Query() filter: FilterListingDto) {
      return this.listingsService.findWithFilters(filter);
    }

    @Get('stats/by-category')
    @ApiOperation({ summary: 'Агрегация: число объявлений по категориям' })
    statsByCategory() {
      return this.listingsService.getListingsCountByCategory();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Одно объявление' })
    findOne(@Param('id', ParseIntPipe) id: number) {
      return this.listingsService.findOne(id);
    }

    @Post()
    @Roles(Role.Seller, Role.Admin)
    @ApiOperation({ summary: 'Создать объявление (seller / admin)' })
    create(
      @Body() listingData: CreateListingDto,
      @CurrentUser() currentUser: AuthUser,
    ) {
      return this.listingsService.create(listingData, currentUser.id);
    }

    @Patch(':id')
    @Roles(Role.Seller, Role.Admin)
    @ApiOperation({ summary: 'Обновить объявление (seller / admin)' })
    update(
      @Param('id', ParseIntPipe) id: number,
      @Body() listingData: UpdateListingDto,
    ) {
      return this.listingsService.update(id, listingData);
    }

    @Patch(':id/status')
    @Roles(Role.Moderator, Role.Admin)
    @ApiOperation({ summary: 'Сменить статус объявления (moderator / admin)' })
    updateStatus(
      @Param('id', ParseIntPipe) id: number,
      @Body() { statusId }: UpdateListingStatusDto,
    ) {
      return this.listingsService.updateStatus(id, statusId);
    }

    @Delete(':id')
    @Roles(Role.Admin)
    @ApiOperation({ summary: 'Удалить объявление (только admin)' })
    remove(@Param('id', ParseIntPipe) id: number) {
      return this.listingsService.remove(id);
    }
  }
