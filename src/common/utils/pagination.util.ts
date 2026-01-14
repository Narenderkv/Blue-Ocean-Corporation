import { PaginationResponse } from '../interfaces/pagination-response.interface';
import { PaginationDto } from '../dto/pagination.dto';

export function createPaginationResponse<T>(
  data: T[],
  total: number,
  paginationDto: PaginationDto,
): PaginationResponse<T> {
  const page = paginationDto.page || 1;
  const limit = paginationDto.limit || 10;
  const totalPages = Math.ceil(total / limit);

  return {
    data,
    total,
    page,
    limit,
    totalPages,
  };
}
