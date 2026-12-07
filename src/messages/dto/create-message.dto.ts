import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

class AttachmentDto {
  @ApiProperty({ example: 'screenshot.png', description: 'Имя файла' })
  @IsString()
  @IsNotEmpty()
  filename: string;

  @ApiProperty({ example: 102400, description: 'Размер в байтах' })
  @IsInt()
  size: number;

  @ApiProperty({ example: 'image/png', description: 'MIME-тип' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;
}

export class CreateMessageDto {
  @ApiProperty({ example: 1, description: 'ID тикета (из PostgreSQL)' })
  @Type(() => Number)
  @IsInt()
  ticketId: number;

  @ApiProperty({ example: 'Здравствуйте, прикладываю скриншот проблемы.', description: 'Текст сообщения' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiPropertyOptional({ type: [AttachmentDto], description: 'Вложения (необязательно)' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}