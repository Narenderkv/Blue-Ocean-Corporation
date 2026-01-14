import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsArray,
  IsMongoId,
  ArrayMinSize,
} from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  categoryIds: string[];

  @IsArray()
  @IsMongoId({ each: true })
  subCategoryIds?: string[];
}
