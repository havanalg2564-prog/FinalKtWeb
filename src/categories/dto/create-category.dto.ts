import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ 
    example: 'Техническая поддержка', 
    description: 'Название категории' 
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ 
    example: 'Проблемы с компьютерами и ПО', 
    description: 'Описание категории' 
  })
  @IsOptional()
  @IsString()
  description?: string;
}