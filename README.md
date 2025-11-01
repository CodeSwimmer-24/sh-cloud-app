# File Management System with Hostinger FTP Integration

A comprehensive file management application with React frontend and Node.js backend, integrated with Hostinger File Manager (FTP) for data storage.

## Features

### Admin Features
- Create and manage users
- View all user files and folders
- Delete files from the system
- Access FTP file management
- User role management

### User Features
- Upload files to personal storage
- View personal files and folders
- Create folders for organization
- Cannot delete files (admin-only feature)

## Tech Stack

### Frontend
- React 19.2.0
- React Router DOM
- Tailwind CSS
- Axios for API calls
- React Dropzone for file uploads
- Lucide React for icons
- React Toastify for notifications

### Backend
- Node.js with Express
- MySQL database
- JWT authentication
- FTP integration for Hostinger
- Multer for file uploads
- Bcrypt for password hashing

## Prerequisites

Before running this application, you need:

1. **Node.js** (v14 or higher)
2. **MySQL** database
3. **Hostinger FTP** account details

## Required Configuration

You need to provide the following information:

### Database Configuration
- `DB_HOST`: Your MySQL host (e.g., localhost)
- `DB_USER`: Your MySQL username
- `DB_PASSWORD`: Your MySQL password
- `DB_NAME`: Database name (e.g., file_management_db)

### Hostinger FTP Configuration
- `FTP_HOST`: Your Hostinger FTP host
- `FTP_USER`: Your Hostinger FTP username
- `FTP_PASSWORD`: Your Hostinger FTP password
- `FTP_PORT`: FTP port (usually 21)

### JWT Secret
- `JWT_SECRET`: A secure random string for JWT token signing

## Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
```

### 2. Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE file_management_db;
```

2. Run the database schema:
```bash
mysql -u your_username -p file_management_db < backend/database/schema.sql
```

### 3. Environment Configuration

1. Copy the example environment file:
```bash
cp backend/config.example.env backend/.env
```

2. Update `backend/.env` with your actual configuration:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=file_management_db

# JWT Secret
JWT_SECRET=your_secure_jwt_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Hostinger FTP Configuration
FTP_HOST=your_hostinger_ftp_host
FTP_USER=your_hostinger_ftp_user
FTP_PASSWORD=your_hostinger_ftp_password
FTP_PORT=21

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

### 4. Run the Application

#### Start the Backend Server
```bash
cd backend
npm run dev
```

#### Start the Frontend (in a new terminal)
```bash
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Default Login Credentials

- **Username**: admin
- **Password**: admin123

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Create new user (admin only)
- `GET /api/auth/profile` - Get current user profile
- `GET /api/auth/users` - Get all users (admin only)

### File Management
- `POST /api/files/upload` - Upload file
- `GET /api/files/my-files` - Get user's files
- `GET /api/files/all-files` - Get all files (admin only)
- `GET /api/files/user-files/:userId` - Get files by user (admin only)
- `DELETE /api/files/delete/:fileId` - Delete file (admin only)

### Folder Management
- `POST /api/files/create-folder` - Create folder
- `GET /api/files/my-folders` - Get user's folders
- `GET /api/files/all-folders` - Get all folders (admin only)

### FTP Management
- `GET /api/files/ftp-files` - List FTP files (admin only)

## Project Structure

```
file-managment/
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── ftp.js
│   ├── database/
│   │   └── schema.sql
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── files.js
│   ├── config.example.env
│   ├── package.json
│   └── server.js
├── src/
│   ├── components/
│   │   ├── Dashboard.js
│   │   ├── FileList.js
│   │   ├── FileUpload.js
│   │   ├── Login.js
│   │   └── UserManagement.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── index.js
│   └── index.css
├── package.json
├── tailwind.config.js
└── README.md
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Rate limiting
- Input validation
- CORS protection
- Helmet security headers

## File Storage

Files are stored in two locations:
1. **Temporary local storage** during upload process
2. **Hostinger FTP** for permanent storage

The system automatically:
- Creates user-specific folders on FTP
- Manages file metadata in MySQL database
- Cleans up temporary files after FTP upload

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify MySQL is running
   - Check database credentials in `.env`
   - Ensure database exists

2. **FTP Connection Error**
   - Verify Hostinger FTP credentials
   - Check FTP host and port
   - Ensure FTP account is active

3. **File Upload Issues**
   - Check file size limits
   - Verify upload directory permissions
   - Check FTP storage space

### Logs

Backend logs are displayed in the console. Check for error messages and stack traces.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.