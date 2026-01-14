import { IsString, IsNotEmpty, IsOptional, MaxLength, IsMongoId } from 'class-validator';

export class CreateSubCategoryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsMongoId()
  @IsNotEmpty()
  categoryId: string;
}
