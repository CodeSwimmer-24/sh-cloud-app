#!/bin/bash

echo "🚀 Setting up File Management System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL is not installed. Please install MySQL first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Create .env file from example
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating environment configuration..."
    cp backend/config.example.env backend/.env
    echo "⚠️  Please update backend/.env with your actual configuration"
else
    echo "✅ Environment file already exists"
fi

# Create uploads directory
mkdir -p backend/uploads

echo ""
echo "🎉 Setup completed!"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your database and FTP credentials"
echo "2. Create MySQL database and run the schema:"
echo "   mysql -u your_username -p file_management_db < backend/database/schema.sql"
echo "3. Start the backend server:"
echo "   cd backend && npm run dev"
echo "4. Start the frontend (in a new terminal):"
echo "   npm start"
echo ""
echo "Default admin credentials:"
echo "Username: admin"
echo "Password: admin123"
