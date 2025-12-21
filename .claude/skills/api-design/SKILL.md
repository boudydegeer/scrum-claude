---
name: API Design Standards
description: RESTful API design guidelines and conventions. Use when designing or implementing API endpoints.
---

# API Design Standards

## REST Principles

### 1. Resource-Oriented URLs
GET    /api/users
GET    /api/users/123
POST   /api/users
PUT    /api/users/123
DELETE /api/users/123

### 2. HTTP Methods
- **GET**: Retrieve resources (safe, idempotent)
- **POST**: Create new resources
- **PUT**: Update/replace entire resource (idempotent)
- **PATCH**: Partial update
- **DELETE**: Remove resource (idempotent)

### 3. Status Codes
- **200 OK**: Successful GET, PUT, PATCH
- **201 Created**: Successful POST
- **204 No Content**: Successful DELETE
- **400 Bad Request**: Invalid client request
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Authenticated but no permission
- **404 Not Found**: Resource doesn't exist
- **422 Unprocessable Entity**: Validation errors
- **500 Internal Server Error**: Server error

## Pagination
GET /api/users?page=2&limit=20

## Filtering & Sorting
GET /api/users?status=active&role=admin&sort=-created_at,name

## Versioning
Option 1: URL - GET /api/v1/users
Option 2: Header - Accept: application/vnd.api.v1+json

## Authentication
Authorization: Bearer <jwt-token>

## Rate Limiting Headers
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 987
X-RateLimit-Reset: 1640995200
