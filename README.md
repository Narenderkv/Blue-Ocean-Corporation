# Blue Ocean Corporation - NestJS Backend API

A comprehensive NestJS backend application with MongoDB (Mongoose) for managing Categories, SubCategories, and Courses with full CRUD operations, pagination, filtering, and relationship validations.

## Features

- ✅ Full CRUD operations for Category, SubCategory, and Course modules
- ✅ Relationship validations (SubCategory → Category, Course → Categories & SubCategories)
- ✅ Pagination, Sorting, Filtering, and Search for all modules
- ✅ Soft Delete functionality using `isDeleted` flag
- ✅ MongoDB Aggregation for Category with SubCategory count
- ✅ MongoDB Transactions for multi-document operations
- ✅ DTO validation with class-validator and class-transformer
- ✅ Proper HTTP status codes and error handling
- ✅ Clean, readable, and well-organized code structure

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

1. Clone the repository or extract the project files

2. Install dependencies:
```bash
npm install
```

3. Set up MongoDB connection:
   - Update the MongoDB connection string in `src/app.module.ts` or set the `MONGODB_URI` environment variable
   - Default connection: `mongodb://localhost:27017/blue-ocean-corporation`

4. Start the application:
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The application will run on `http://localhost:3000` by default.

## API Endpoints

### Categories

- `POST /categories` - Create a new category
- `GET /categories` - Get all categories (with pagination, sorting, filtering, search)
- `GET /categories/:id` - Get a category by ID
- `PATCH /categories/:id` - Update a category
- `DELETE /categories/:id` - Soft delete a category
- `GET /categories/aggregation/with-subcategory-count` - Get categories with subcategory count (aggregation)

### SubCategories

- `POST /sub-categories` - Create a new subcategory (requires valid categoryId)
- `GET /sub-categories` - Get all subcategories (with pagination, sorting, filtering, search)
- `GET /sub-categories/:id` - Get a subcategory by ID
- `PATCH /sub-categories/:id` - Update a subcategory
- `DELETE /sub-categories/:id` - Soft delete a subcategory

### Courses

- `POST /courses` - Create a new course (requires categoryIds, optional subCategoryIds)
- `GET /courses` - Get all courses (with pagination, sorting, filtering, search)
- `GET /courses/:id` - Get a course by ID
- `PATCH /courses/:id` - Update a course
- `DELETE /courses/:id` - Soft delete a course

## Query Parameters

All GET endpoints support the following query parameters:

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `sortBy` - Field to sort by (default: createdAt)
- `sortOrder` - Sort order: `asc` or `desc` (default: desc)
- `search` - Search term (searches in name and description fields)
- `isDeleted` - Filter by deleted status (boolean)

Additional filters:
- SubCategories: `categoryId` - Filter by category
- Courses: `categoryId` - Filter by category, `subCategoryId` - Filter by subcategory

## Request/Response Examples

### Create Category
```json
POST /categories
{
  "name": "Programming",
  "description": "Programming related courses"
}
```

### Create SubCategory
```json
POST /sub-categories
{
  "name": "JavaScript",
  "description": "JavaScript programming",
  "categoryId": "507f1f77bcf86cd799439011"
}
```

### Create Course
```json
POST /courses
{
  "name": "Advanced JavaScript",
  "description": "Learn advanced JavaScript concepts",
  "categoryIds": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "subCategoryIds": ["507f1f77bcf86cd799439013", "507f1f77bcf86cd799439014"]
}
```

### Get All Categories (with pagination)
```
GET /categories?page=1&limit=10&sortBy=name&sortOrder=asc&search=programming
```

Response:
```json
{
  "data": [...],
  "total": 50,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
```

## Relationship Rules

1. **SubCategory → Category**: Every SubCategory must belong to a valid Category. The API validates this on create and update.

2. **Course → Categories & SubCategories**: 
   - A Course can be linked to multiple Categories and multiple SubCategories
   - All selected SubCategories must belong to the Categories chosen for the Course
   - This validation is enforced before saving the Course
   - Note: The code works with standalone MongoDB instances. For production environments with replica sets, transactions can be enabled for additional data consistency guarantees

## MongoDB Aggregation

The endpoint `GET /categories/aggregation/with-subcategory-count` returns each Category with the count of SubCategories associated with it.

Example response:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Programming",
    "description": "Programming related courses",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "subCategoryCount": 5
  }
]
```

## Error Handling

The API returns proper HTTP status codes:
- `200` - Success
- `201` - Created
- `204` - No Content (for DELETE)
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Internal Server Error

Error response format:
```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "Bad Request"
}
```

## Project Structure

```
src/
├── category/
│   ├── dto/
│   │   ├── create-category.dto.ts
│   │   ├── update-category.dto.ts
│   │   └── query-category.dto.ts
│   ├── schemas/
│   │   └── category.schema.ts
│   ├── category.controller.ts
│   ├── category.service.ts
│   └── category.module.ts
├── sub-category/
│   ├── dto/
│   │   ├── create-sub-category.dto.ts
│   │   ├── update-sub-category.dto.ts
│   │   └── query-sub-category.dto.ts
│   ├── schemas/
│   │   └── sub-category.schema.ts
│   ├── sub-category.controller.ts
│   ├── sub-category.service.ts
│   └── sub-category.module.ts
├── course/
│   ├── dto/
│   │   ├── create-course.dto.ts
│   │   ├── update-course.dto.ts
│   │   └── query-course.dto.ts
│   ├── schemas/
│   │   └── course.schema.ts
│   ├── course.controller.ts
│   ├── course.service.ts
│   └── course.module.ts
├── common/
│   ├── dto/
│   │   └── pagination.dto.ts
│   ├── interfaces/
│   │   └── pagination-response.interface.ts
│   └── utils/
│       └── pagination.util.ts
├── app.module.ts
└── main.ts
```

## Testing with Postman

Import the `postman_collection.json` file into Postman to test all API endpoints. The collection includes:
- All CRUD operations for each module
- Sample request payloads
- Query parameter examples

Make sure to:
1. Set the `baseUrl` variable in Postman to `http://localhost:3000`
2. Replace placeholder IDs (`category_id_here`, `subcategory_id_here`, etc.) with actual IDs from your database

## Environment Variables

You can set the following environment variables:

- `MONGODB_URI` - MongoDB connection string (default: `mongodb://localhost:27017/blue-ocean-corporation`)
- `PORT` - Server port (default: 3000)

## Scripts

- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with watch
- `npm run start:debug` - Start in debug mode
- `npm run build` - Build the application
- `npm run start:prod` - Start in production mode
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## License

MIT
