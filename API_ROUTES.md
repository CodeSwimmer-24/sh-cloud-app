# API Routes Documentation

Base URL: `http://localhost:5001/api`

## Authentication Endpoints

### 1. Login

**POST** `/auth/login`

**Request Body:**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Success Response (200):**

```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

---

### 2. Register User (Admin Only)

**POST** `/auth/register`

**Headers:**

```
Authorization: Bearer <admin_token>
```

**Request Body:**

```json
{
  "username": "testuser",
  "email": "testuser@example.com",
  "password": "password123",
  "role": "user"
}
```

**Success Response (201):**

```json
{
  "message": "User created successfully",
  "userId": 2
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{"username":"testuser","email":"testuser@example.com","password":"password123","role":"user"}'
```

---

### 3. Get Current User Profile

**GET** `/auth/profile`

**Headers:**

```
Authorization: Bearer <token>
```

**Success Response (200):**

```json
{
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:5001/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 4. Get All Users (Admin Only)

**GET** `/auth/users`

**Headers:**

```
Authorization: Bearer <admin_token>
```

**Success Response (200):**

```json
{
  "users": [
    {
      "id": 1,
      "username": "admin",
      "email": "admin@example.com",
      "role": "admin",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:5001/api/auth/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## File Management Endpoints

### 5. Upload File

**POST** `/files/upload`

**Headers:**

```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body (Form Data):**

- `file`: (file) The file to upload

**Success Response (201):**

```json
{
  "message": "File uploaded successfully",
  "file": {
    "id": 1,
    "filename": "file-1234567890-123456789.pdf",
    "originalName": "document.pdf",
    "size": 1024000,
    "type": "application/pdf",
    "ftpPath": "/users/1/file-1234567890-123456789.pdf"
  }
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:5001/api/files/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@/path/to/your/file.pdf"
```

---

### 6. Get My Files

**GET** `/files/my-files`

**Headers:**

```
Authorization: Bearer <token>
```

**Success Response (200):**

```json
{
  "files": [
    {
      "id": 1,
      "user_id": 1,
      "filename": "file-1234567890-123456789.pdf",
      "original_name": "document.pdf",
      "file_path": "./uploads/file-1234567890-123456789.pdf",
      "file_size": 1024000,
      "file_type": "application/pdf",
      "ftp_path": "/users/1/file-1234567890-123456789.pdf",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:5001/api/files/my-files \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 7. Get All Files (Admin Only)

**GET** `/files/all-files`

**Headers:**

```
Authorization: Bearer <admin_token>
```

**Success Response (200):**

```json
{
  "files": [
    {
      "id": 1,
      "user_id": 1,
      "filename": "file-1234567890-123456789.pdf",
      "original_name": "document.pdf",
      "file_size": 1024000,
      "file_type": "application/pdf",
      "ftp_path": "/users/1/file-1234567890-123456789.pdf",
      "created_at": "2024-01-01T00:00:00.000Z",
      "user": {
        "username": "admin",
        "email": "admin@example.com"
      }
    }
  ]
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:5001/api/files/all-files \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

### 8. Get Files by User ID (Admin Only)

**GET** `/files/user-files/:userId`

**Headers:**

```
Authorization: Bearer <admin_token>
```

**Success Response (200):**

```json
{
  "files": [
    {
      "id": 1,
      "user_id": 1,
      "filename": "file-1234567890-123456789.pdf",
      "original_name": "document.pdf",
      "file_size": 1024000,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "user": {
    "username": "admin",
    "email": "admin@example.com"
  }
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:5001/api/files/user-files/1 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

### 9. Delete File (Admin Only)

**DELETE** `/files/delete/:fileId`

**Headers:**

```
Authorization: Bearer <admin_token>
```

**Success Response (200):**

```json
{
  "message": "File deleted successfully"
}
```

**cURL Example:**

```bash
curl -X DELETE http://localhost:5001/api/files/delete/1 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## Folder Management Endpoints

### 10. Create Folder

**POST** `/files/create-folder`

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "folderName": "MyFolder"
}
```

**Success Response (201):**

```json
{
  "message": "Folder created successfully",
  "folder": {
    "id": 1,
    "name": "MyFolder",
    "ftpPath": "/users/1/MyFolder"
  }
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:5001/api/files/create-folder \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"folderName":"MyFolder"}'
```

---

### 11. Get My Folders

**GET** `/files/my-folders`

**Headers:**

```
Authorization: Bearer <token>
```

**Success Response (200):**

```json
{
  "folders": [
    {
      "id": 1,
      "user_id": 1,
      "folder_name": "MyFolder",
      "folder_path": "./uploads/1/MyFolder",
      "ftp_path": "/users/1/MyFolder",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:5001/api/files/my-folders \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 12. Get All Folders (Admin Only)

**GET** `/files/all-folders`

**Headers:**

```
Authorization: Bearer <admin_token>
```

**Success Response (200):**

```json
{
  "folders": [
    {
      "id": 1,
      "user_id": 1,
      "folder_name": "MyFolder",
      "ftp_path": "/users/1/MyFolder",
      "created_at": "2024-01-01T00:00:00.000Z",
      "user": {
        "username": "admin",
        "email": "admin@example.com"
      }
    }
  ]
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:5001/api/files/all-folders \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

### 13. List FTP Files (Admin Only)

**GET** `/files/ftp-files?path=/`

**Headers:**

```
Authorization: Bearer <admin_token>
```

**Query Parameters:**

- `path` (optional): FTP path to list (default: "/")

**Success Response (200):**

```json
{
  "files": [
    {
      "name": "file.txt",
      "type": "file",
      "size": 1024
    }
  ],
  "path": "/"
}
```

**cURL Example:**

```bash
curl -X GET "http://localhost:5001/api/files/ftp-files?path=/" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## Health Check

### 14. Health Check

**GET** `/health`

**Success Response (200):**

```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development"
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:5001/api/health
```

---

## Authentication Flow Example

1. **Login to get token:**

```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

2. **Save the token from response and use it in subsequent requests:**

```bash
TOKEN="your_token_here"

# Get profile
curl -X GET http://localhost:5001/api/auth/profile \
  -H "Authorization: Bearer $TOKEN"

# Upload file
curl -X POST http://localhost:5001/api/files/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/file.pdf"
```

---

## Error Responses

### 401 Unauthorized

```json
{
  "message": "Access token required"
}
```

### 403 Forbidden

```json
{
  "message": "Admin access required"
}
```

### 404 Not Found

```json
{
  "message": "File not found"
}
```

### 500 Internal Server Error

```json
{
  "message": "Server error"
}
```

---

## Testing with Postman

1. Import these endpoints into Postman
2. Set up environment variables:
   - `base_url`: `http://localhost:5001/api`
   - `admin_token`: (get from login response)
   - `user_token`: (get from login response)
3. Use the `admin_token` for admin endpoints
4. Use the `user_token` for regular user endpoints
