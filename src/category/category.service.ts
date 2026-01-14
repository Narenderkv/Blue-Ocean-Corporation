import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import {
  PaginationResponse,
} from '../common/interfaces/pagination-response.interface';
import { createPaginationResponse } from '../common/utils/pagination.util';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    try {
      const category = new this.categoryModel(createCategoryDto);
      return await category.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new BadRequestException('Category name already exists');
      }
      throw error;
    }
  }

  async findAll(queryDto: QueryCategoryDto): Promise<PaginationResponse<Category>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      isDeleted = false,
    } = queryDto;

    const skip = (page - 1) * limit;
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const filter: any = { isDeleted };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.categoryModel.find(filter).sort(sort).skip(skip).limit(limit).exec(),
      this.categoryModel.countDocuments(filter).exec(),
    ]);

    return createPaginationResponse(data, total, queryDto);
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryModel
      .findOne({ _id: id, isDeleted: false })
      .exec();
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async update(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.categoryModel
      .findOne({ _id: id, isDeleted: false })
      .exec();
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    try {
      Object.assign(category, updateCategoryDto);
      return await category.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new BadRequestException('Category name already exists');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const category = await this.categoryModel
      .findOne({ _id: id, isDeleted: false })
      .exec();
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    category.isDeleted = true;
    await category.save();
  }

  async findByIds(ids: string[]): Promise<CategoryDocument[]> {
    return this.categoryModel.find({
      _id: { $in: ids },
      isDeleted: false,
    });
  }

  async getCategoriesWithSubCategoryCount(): Promise<any[]> {
    return this.categoryModel.aggregate([
      {
        $match: { isDeleted: false },
      },
      {
        $lookup: {
          from: 'subcategories',
          let: { categoryId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$categoryId', '$$categoryId'] },
                    { $eq: ['$isDeleted', false] },
                  ],
                },
              },
            },
          ],
          as: 'subCategories',
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          createdAt: 1,
          updatedAt: 1,
          subCategoryCount: { $size: '$subCategories' },
        },
      },
      {
        $sort: { name: 1 },
      },
    ]);
  }
}
