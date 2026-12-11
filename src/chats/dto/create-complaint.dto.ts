import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsString } from 'class-validator';
import { ComplaintReason } from '../schemas/complaint.schema';

export class CreateComplaintDto {
  @ApiProperty({ example: 1, description: 'ID объявления (из PostgreSQL)' })
  @Type(() => Number)
  @IsInt()
  listingId: number;

  @ApiProperty({ example: 2, description: 'ID категории объявления (для агрегации жалоб)' })
  @Type(() => Number)
  @IsInt()
  categoryId: number;

  @ApiProperty({ example: 'fraud', enum: ComplaintReason, description: 'Причина жалобы' })
  @IsEnum(ComplaintReason)
  reason: ComplaintReason;

  @ApiProperty({ example: 'Продавец просит предоплату и исчезает', description: 'Текст жалобы' })
  @IsString()
  @IsNotEmpty()
  text: string;
}
