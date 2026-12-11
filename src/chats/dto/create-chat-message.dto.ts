import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateChatMessageDto {
  @ApiProperty({ example: 1, description: 'ID объявления (из PostgreSQL)' })
  @Type(() => Number)
  @IsInt()
  listingId: number;

  @ApiProperty({ example: 'Здравствуйте, ещё продаётся?', description: 'Текст сообщения' })
  @IsString()
  @IsNotEmpty()
  text: string;
}
