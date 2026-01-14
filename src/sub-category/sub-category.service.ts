import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SubCategory, SubCategoryDocument } from './schemas/sub-category.schema';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { QuerySubCategoryDto } from './dto/query-sub-category.dto';
import { CategoryService } from '../category/category.service';
import {
  PaginationResponse,
} from '../common/interfaces/pagination-response.interface';
import { createPaginationResponse } from '../common/utils/pagination.util';

@Injectable()
export class SubCategoryService {
  constructor(
    @InjectModel(SubCategory.name)
    private subCategoryModel: Model<SubCategoryDocument>,
    private categoryService: CategoryService,
  ) {}

  async create(
    createSubCategoryDto: CreateSubCategoryDto,
  ): Promise<SubCategory> {
    // Validate that category exists
    await this.categoryService.findOne(createSubCategoryDto.categoryId);

    try {
      const subCategory = new this.subCategoryModel(createSubCategoryDto);
      return await subCategory.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new BadRequestException('SubCategory name already exists');
      }
      throw error;
    }
  }

  async findAll(
    queryDto: QuerySubCategoryDto,
  ): Promise<PaginationResponse<SubCategory>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      isDeleted = false,
      categoryId,
    } = queryDto;

    const skip = (page - 1) * limit;
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const filter: any = { isDeleted };

    if (categoryId) {
      filter.categoryId = categoryId;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.subCategoryModel
        .find(filter)
        .populate('categoryId', 'name description')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.subCategoryModel.countDocuments(filter).exec(),
    ]);

    return createPaginationResponse(data, total, queryDto);
  }

  async findOne(id: string): Promise<SubCategory> {
    const subCategory = await this.subCategoryModel
      .findOne({ _id: id, isDeleted: false })
      .populate('categoryId', 'name description')
      .exec();
    if (!subCategory) {
      throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }
    return subCategory;
  }

  async update(
    id: string,
    updateSubCategoryDto: UpdateSubCategoryDto,
  ): Promise<SubCategory> {
    const subCategory = await this.subCategoryModel
      .findOne({ _id: id, isDeleted: false })
      .exec();
    if (!subCategory) {
      throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }

    // Validate category if it's being updated
    if (updateSubCategoryDto.categoryId) {
      await this.categoryService.findOne(updateSubCategoryDto.categoryId);
    }

    try {
      Object.assign(subCategory, updateSubCategoryDto);
      return await subCategory.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new BadRequestException('SubCategory name already exists');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const subCategory = await this.subCategoryModel
      .findOne({ _id: id, isDeleted: false })
      .exec();
    if (!subCategory) {
      throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }

    subCategory.isDeleted = true;
    await subCategory.save();
  }

  async findByCategoryId(categoryId: string): Promise<SubCategoryDocument[]> {
    return this.subCategoryModel.find({
      categoryId,
      isDeleted: false,
    });
  }

  async findByIds(ids: string[]): Promise<SubCategoryDocument[]> {
    return this.subCategoryModel.find({
      _id: { $in: ids },
      isDeleted: false,
    });
  }
}
