# Segora API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the `Authorization` header:
```
Authorization: Bearer <your-token>
```

---

## 🔐 Auth Endpoints

### POST /auth/register
Register a new user

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "campusId": "uuid-campus-id",
  "phone": "081234567890" // optional
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { ... },
    "token": "jwt-token"
  }
}
```

### POST /auth/login
Login user

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### GET /auth/me
Get current user (Protected)

---

## 🏫 Campus Endpoints

### GET /campus
Get all campuses

**Query Parameters:**
- `type` - Filter by campus type (PTN, PTS, KEDINASAN, etc.)
- `province` - Filter by province
- `search` - Search by name
- `limit` - Number of results (default: 50)

### GET /campus/:id
Get campus by ID

### GET /campus/:id/stats
Get campus statistics

---

## 👤 User Endpoints

### GET /user/:id
Get user profile by ID

### PATCH /user/profile
Update current user profile (Protected)

**Body:**
```json
{
  "fullName": "New Name",
  "phone": "081234567890",
  "bio": "About me",
  "avatar": "https://..."
}
```

### POST /user/toggle-seller
Toggle seller mode (Protected)

### POST /user/change-password
Change password (Protected)

**Body:**
```json
{
  "currentPassword": "old-password",
  "newPassword": "new-password"
}
```

### GET /user/:id/posts
Get user's posts

---

## 📝 Post Endpoints

### GET /posts
Get all posts (feed)

**Query Parameters:**
- `campusId` - Filter by campus
- `type` - JUAL or CARI
- `category` - Filter by category
- `search` - Search in title/description
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `condition` - BARU, BEKAS_LAYAK, BEKAS_RUSAK
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `sortBy` - newest, oldest, price_low, price_high, popular

### GET /posts/:id
Get post by ID

### POST /posts
Create new post (Protected)

**Body:**
```json
{
  "type": "JUAL",
  "title": "Item title",
  "description": "Description",
  "category": "Electronics",
  "price": 100000,
  "originalPrice": 150000,
  "condition": "BEKAS_LAYAK",
  "location": "Depok",
  "isNegotiable": true,
  "images": ["url1", "url2"]
}
```

### PATCH /posts/:id
Update post (Owner only)

### DELETE /posts/:id
Delete post (Owner only)

### GET /posts/my/posts
Get current user's posts (Protected)

---

## ❤️ Interaction Endpoints

### POST /interactions/:postId/like
Like/unlike a post (Protected)

### POST /interactions/:postId/comment
Comment on a post (Protected)

**Body:**
```json
{
  "content": "Comment text",
  "parentId": "uuid" // optional, for replies
}
```

### GET /interactions/:postId/comments
Get comments for a post

### DELETE /interactions/comment/:commentId
Delete comment (Owner only)

### POST /interactions/:postId/save
Save/bookmark a post (Protected)

### GET /interactions/saved
Get saved posts (Protected)

### POST /interactions/:postId/report
Report a post (Protected)

**Body:**
```json
{
  "reason": "SPAM", // SPAM, FRAUD, INAPPROPRIATE, DUPLICATE, WRONG_CATEGORY, OTHER
  "description": "Additional details" // optional
}
```

---

## 💳 Transaction Endpoints

### GET /transactions/my
Get current user's transactions (Protected)

**Query Parameters:**
- `role` (optional): Filter by role - 'buyer' or 'seller'
- `status` (optional): Filter by status - PENDING, CONFIRMED, PAID, SHIPPED, DELIVERED, COMPLETED, CANCELLED, REFUNDED
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "success": true,
  "message": "Transactions retrieved successfully",
  "data": {
    "transactions": [
      {
        "id": "uuid",
        "buyerId": "uuid",
        "sellerId": "uuid",
        "postId": "uuid",
        "price": 100000,
        "quantity": 1,
        "totalPrice": 100000,
        "status": "PENDING",
        "shippingAddress": "Jl. Contoh No. 123",
        "trackingNumber": "JNE123456789",
        "notes": "Mohon dikemas dengan baik",
        "createdAt": "2024-01-01T00:00:00Z",
        "buyer": {
          "id": "uuid",
          "fullName": "John Doe",
          "avatar": "url",
          "email": "john@example.com",
          "isVerified": true
        },
        "seller": {
          "id": "uuid",
          "fullName": "Jane Smith",
          "avatar": "url",
          "email": "jane@example.com",
          "isVerified": true
        },
        "post": {
          "id": "uuid",
          "title": "Produk Contoh",
          "type": "JUAL",
          "images": ["url1", "url2"],
          "category": "Electronics"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

### GET /transactions/:id
Get transaction detail by ID (Protected)

**Response:** Returns transaction object with full details

### POST /transactions
Create new transaction (Protected)

**Body:**
```json
{
  "postId": "uuid-post-id",
  "quantity": 1, // optional, default: 1
  "shippingAddress": "Jl. Contoh No. 123, Jakarta", // optional
  "notes": "Mohon dikemas dengan baik" // optional
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaction created successfully",
  "data": { ...transaction object... }
}
```

### PATCH /transactions/:id/status
Update transaction status (Protected)

**Body:**
```json
{
  "status": "CONFIRMED" // New status
}
```

**Status Transitions:**
- `PENDING` → `CONFIRMED` (seller only) or `CANCELLED`
- `CONFIRMED` → `PAID` (buyer only) or `CANCELLED`
- `PAID` → `SHIPPED` (seller only)
- `SHIPPED` → `DELIVERED` (buyer only)
- `DELIVERED` → `COMPLETED` (buyer only)
- `COMPLETED` → (terminal state)
- `CANCELLED` → (terminal state)

**Permissions:**
- `CONFIRMED`: Seller only
- `PAID`: Buyer only
- `SHIPPED`: Seller only
- `DELIVERED`: Buyer only
- `COMPLETED`: Buyer only
- `CANCELLED`: Buyer or seller

### PATCH /transactions/:id
Update transaction details (Protected)

**Body:**
```json
{
  "shippingAddress": "New address", // optional
  "trackingNumber": "JNE123456789", // optional
  "notes": "New notes", // optional
  "paymentMethod": "Bank Transfer" // optional
}
```

### DELETE /transactions/:id
Cancel transaction (Protected)

**Response:**
```json
{
  "success": true,
  "message": "Transaction cancelled successfully",
  "data": { ...transaction object with status CANCELLED... }
}
```

### GET /transactions/:id/review-status
Check if transaction can be reviewed (Protected)

**Response:**
```json
{
  "success": true,
  "message": "Review status retrieved successfully",
  "data": {
    "canReview": true,
    "hasReview": false,
    "transactionStatus": "COMPLETED",
    "review": null
  }
}
```

---

## 🛡️ Admin Endpoints

All admin endpoints require authentication and admin privileges. Non-admin users will receive a `403 Forbidden` error.

### GET /admin/dashboard
Get dashboard overview and analytics (Admin only)

**Response:**
```json
{
  "success": true,
  "message": "Dashboard data retrieved successfully",
  "data": {
    "overview": {
      "totalUsers": 100,
      "activeUsers": 95,
      "totalPosts": 500,
      "activePosts": 450,
      "totalReports": 20,
      "pendingReports": 5,
      "totalTransactions": 150,
      "totalRevenue": 50000000
    },
    "statistics": {
      "newUsersLast7Days": 15,
      "newPostsLast7Days": 30,
      "transactionsLast7Days": 25
    },
    "recent": {
      "users": [...],
      "posts": [...],
      "pendingReports": [...]
    }
  }
}
```

---

## 👥 Admin - User Management

### GET /admin/users
Get all users with filters (Admin only)

**Query Parameters:**
- `search` (optional): Search by name or email
- `campusId` (optional): Filter by campus
- `isSeller` (optional): Filter by seller status (true/false)
- `isActive` (optional): Filter by active status (true/false)
- `page` (optional): Page number
- `limit` (optional): Items per page

### GET /admin/users/:id
Get user detail (Admin only)

### PATCH /admin/users/:id/toggle-status
Ban/Unban user (Admin only)

**Body:**
```json
{
  "isActive": false
}
```

### PATCH /admin/users/:id/verify
Verify/Unverify user (Admin only)

**Body:**
```json
{
  "isVerified": true,
  "verifiedBadge": "student" // "student", "alumni", "staff"
}
```

### DELETE /admin/users/:id
Delete user (Admin only)

---

## 📦 Admin - Post Moderation

### GET /admin/posts
Get all posts with filters (Admin only)

**Query Parameters:**
- `search` (optional): Search by title or description
- `type` (optional): Filter by type (JUAL/CARI)
- `category` (optional): Filter by category
- `status` (optional): Filter by status
- `campusId` (optional): Filter by campus
- `page` (optional): Page number
- `limit` (optional): Items per page

### DELETE /admin/posts/:id
Delete post (Admin only)

**Body:**
```json
{
  "reason": "Violation of community guidelines"
}
```

### PATCH /admin/posts/:id/status
Update post status (Admin only)

**Body:**
```json
{
  "status": "ACTIVE" // ACTIVE, SOLD, INACTIVE, REPORTED, DELETED
}
```

---

## 🚩 Admin - Report Management

### GET /admin/reports
Get all reports (Admin only)

**Query Parameters:**
- `status` (optional): Filter by status (PENDING, REVIEWED, RESOLVED, REJECTED)
- `page` (optional): Page number
- `limit` (optional): Items per page

### GET /admin/reports/:id
Get report detail (Admin only)

### PATCH /admin/reports/:id/resolve
Resolve report (Admin only)

**Body:**
```json
{
  "status": "RESOLVED", // or "REJECTED"
  "resolution": "Post has been removed due to violation"
}
```

---

## 📋 Admin - Activity Logs

### GET /admin/activity-logs
Get admin activity logs (Admin only)

**Query Parameters:**
- `adminId` (optional): Filter by admin
- `action` (optional): Filter by action type
- `page` (optional): Page number
- `limit` (optional): Items per page

**Actions:**
- `USER_BAN` / `USER_UNBAN`
- `USER_VERIFY`
- `USER_DELETE`
- `POST_DELETE` / `POST_APPROVE`
- `REPORT_RESOLVE` / `REPORT_REJECT`
- `FLASH_SALE_DELETE`
- `SYSTEM_CONFIG`

---

## Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Examples

### Using fetch
```javascript
// Login
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'demo@segora.com',
    password: 'password123'
  })
});
const data = await response.json();

// Get posts with token
const posts = await fetch('http://localhost:5000/api/posts', {
  headers: {
    'Authorization': `Bearer ${data.data.token}`
  }
});
```

### Using axios
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const { data } = await api.get('/posts');
```
