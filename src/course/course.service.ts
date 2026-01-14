import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Course, CourseDocument } from './schemas/course.schema';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { QueryCourseDto } from './dto/query-course.dto';
import { CategoryService } from '../category/category.service';
import { SubCategoryService } from '../sub-category/sub-category.service';
import {
  PaginationResponse,
} from '../common/interfaces/pagination-response.interface';
import { createPaginationResponse } from '../common/utils/pagination.util';

@Injectable()
export class CourseService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
    private categoryService: CategoryService,
    private subCategoryService: SubCategoryService,
  ) {}

  private async validateSubCategoriesBelongToCategories(
    categoryIds: string[],
    subCategoryIds: string[],
  ): Promise<void> {
    if (!subCategoryIds || subCategoryIds.length === 0) {
      return;
    }

    // Get all subcategories
    const subCategories = await this.subCategoryService.findByIds(
      subCategoryIds,
    );

    if (subCategories.length !== subCategoryIds.length) {
      throw new BadRequestException('One or more SubCategories not found');
    }

    // Check if all subcategories belong to the provided categories
    const subCategoryCategoryIds = subCategories.map((sc) =>
      sc.categoryId.toString(),
    );
    const categoryIdsSet = new Set(categoryIds);

    const invalidSubCategories = subCategories.filter(
      (sc) => !categoryIdsSet.has(sc.categoryId.toString()),
    );

    if (invalidSubCategories.length > 0) {
      throw new BadRequestException(
        `The following SubCategories do not belong to the selected Categories: ${invalidSubCategories.map((sc) => sc.name).join(', ')}`,
      );
    }
  }

  async create(createCourseDto: CreateCourseDto): Promise<Course> {
    try {
      // Validate categories exist
      const categories = await this.categoryService.findByIds(
        createCourseDto.categoryIds,
      );
      if (categories.length !== createCourseDto.categoryIds.length) {
        throw new BadRequestException('One or more Categories not found');
      }

      // Validate subcategories belong to categories
      if (createCourseDto.subCategoryIds?.length > 0) {
        await this.validateSubCategoriesBelongToCategories(
          createCourseDto.categoryIds,
          createCourseDto.subCategoryIds,
        );
      }

      const course = new this.courseModel(createCourseDto);
      return await course.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new BadRequestException('Course name already exists');
      }
      throw error;
    }
  }

  async findAll(queryDto: QueryCourseDto): Promise<PaginationResponse<Course>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      isDeleted = false,
      categoryId,
      subCategoryId,
    } = queryDto;

    const skip = (page - 1) * limit;
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const filter: any = { isDeleted };

    if (categoryId) {
      filter.categoryIds = categoryId;
    }

    if (subCategoryId) {
      filter.subCategoryIds = subCategoryId;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.courseModel
        .find(filter)
        .populate('categoryIds', 'name description')
        .populate('subCategoryIds', 'name description categoryId')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.courseModel.countDocuments(filter).exec(),
    ]);

    return createPaginationResponse(data, total, queryDto);
  }

  async findOne(id: string): Promise<Course> {
    const course = await this.courseModel
      .findOne({ _id: id, isDeleted: false })
      .populate('categoryIds', 'name description')
      .populate('subCategoryIds', 'name description categoryId')
      .exec();
    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }
    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course> {
    try {
      const course = await this.courseModel
        .findOne({ _id: id, isDeleted: false })
        .exec();
      if (!course) {
        throw new NotFoundException(`Course with ID ${id} not found`);
      }

      // If categories are being updated, validate them
      if (updateCourseDto.categoryIds) {
        const categories = await this.categoryService.findByIds(
          updateCourseDto.categoryIds,
        );
        if (categories.length !== updateCourseDto.categoryIds.length) {
          throw new BadRequestException('One or more Categories not found');
        }
      }

      // If subcategories are being updated, validate they belong to categories
      if (updateCourseDto.subCategoryIds !== undefined) {
        const categoryIdsToCheck =
          updateCourseDto.categoryIds || course.categoryIds.map((id) => id.toString());
        await this.validateSubCategoriesBelongToCategories(
          categoryIdsToCheck,
          updateCourseDto.subCategoryIds,
        );
      } else if (updateCourseDto.categoryIds) {
        // Categories changed but subcategories didn't - need to validate existing subcategories
        const existingSubCategoryIds = course.subCategoryIds.map((id) =>
          id.toString(),
        );
        if (existingSubCategoryIds.length > 0) {
          await this.validateSubCategoriesBelongToCategories(
            updateCourseDto.categoryIds,
            existingSubCategoryIds,
          );
        }
      }

      Object.assign(course, updateCourseDto);
      return await course.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new BadRequestException('Course name already exists');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const course = await this.courseModel
      .findOne({ _id: id, isDeleted: false })
      .exec();
    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    course.isDeleted = true;
    await course.save();
  }
}
