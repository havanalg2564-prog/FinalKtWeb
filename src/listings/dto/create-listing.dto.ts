import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsNumber, IsString, Min, MinLength } from 'class-validator';

export class CreateListingDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price: number;

  @Type(() => Number)
  @IsInt()
  categoryId: number;
}
