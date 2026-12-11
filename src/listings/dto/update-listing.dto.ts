import { PartialType } from '@nestjs/mapped-types';
import { CreateListingDto } from './create-listing.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

export class UpdateListingStatusDto {
  @ApiProperty({ example: 2, description: 'ID статуса (из таблицы statuses)' })
  @Type(() => Number)
  @IsInt()
  statusId: number;
}

export class UpdateListingDto extends PartialType(CreateListingDto) {}
