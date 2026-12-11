import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Электроника',
    description: 'Название категории'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    example: 'Смартфоны, ноутбуки и другая техника',
    description: 'Описание категории'
  })
  @IsOptional()
  @IsString()
  description?: string;
}
