import { PartialType } from '@nestjs/mapped-types';
import { CreateCourseDto } from './create-course.dto';
import { IsArray, IsMongoId, IsOptional } from 'class-validator';

export class UpdateCourseDto extends PartialType(CreateCourseDto) {
  @IsArray()
  @IsOptional()
  @IsMongoId({ each: true })
  categoryIds?: string[];

  @IsArray()
  @IsOptional()
  @IsMongoId({ each: true })
  subCategoryIds?: string[];
}
