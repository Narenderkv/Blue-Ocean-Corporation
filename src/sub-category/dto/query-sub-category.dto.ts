import { PaginationDto } from '../../common/dto/pagination.dto';
import { IsOptional, IsBoolean, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';

export class QuerySubCategoryDto extends PaginationDto {
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isDeleted?: boolean;

  @IsOptional()
  @IsMongoId()
  categoryId?: string;
}
