#!/bin/bash

# API Test Script
# Make sure your backend server is running on port 5001

BASE_URL="http://localhost:5001/api"

echo "=========================================="
echo "File Management API Test Script"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${YELLOW}1. Testing Health Check...${NC}"
response=$(curl -s -w "\n%{http_code}" $BASE_URL/health)
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')
if [ "$http_code" -eq 200 ]; then
    echo -e "${GREEN}✓ Health check passed${NC}"
    echo "$body" | jq '.' 2>/dev/null || echo "$body"
else
    echo -e "${RED}✗ Health check failed (HTTP $http_code)${NC}"
fi
echo ""

# Test 2: Login as Admin
echo -e "${YELLOW}2. Testing Admin Login...${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" -eq 200 ]; then
    echo -e "${GREEN}✓ Login successful${NC}"
    ADMIN_TOKEN=$(echo "$body" | jq -r '.token' 2>/dev/null)
    if [ -n "$ADMIN_TOKEN" ] && [ "$ADMIN_TOKEN" != "null" ]; then
        echo "Admin Token: ${ADMIN_TOKEN:0:50}..."
        export ADMIN_TOKEN
    fi
    echo "$body" | jq '.' 2>/dev/null || echo "$body"
else
    echo -e "${RED}✗ Login failed (HTTP $http_code)${NC}"
    echo "$body"
    exit 1
fi
echo ""

# Test 3: Get Profile
if [ -n "$ADMIN_TOKEN" ]; then
    echo -e "${YELLOW}3. Testing Get Profile...${NC}"
    response=$(curl -s -w "\n%{http_code}" -X GET $BASE_URL/auth/profile \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    if [ "$http_code" -eq 200 ]; then
        echo -e "${GREEN}✓ Get profile successful${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    else
        echo -e "${RED}✗ Get profile failed (HTTP $http_code)${NC}"
    fi
    echo ""
fi

# Test 4: Get All Users (Admin)
if [ -n "$ADMIN_TOKEN" ]; then
    echo -e "${YELLOW}4. Testing Get All Users (Admin)...${NC}"
    response=$(curl -s -w "\n%{http_code}" -X GET $BASE_URL/auth/users \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    if [ "$http_code" -eq 200 ]; then
        echo -e "${GREEN}✓ Get all users successful${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    else
        echo -e "${RED}✗ Get all users failed (HTTP $http_code)${NC}"
    fi
    echo ""
fi

# Test 5: Get My Files
if [ -n "$ADMIN_TOKEN" ]; then
    echo -e "${YELLOW}5. Testing Get My Files...${NC}"
    response=$(curl -s -w "\n%{http_code}" -X GET $BASE_URL/files/my-files \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    if [ "$http_code" -eq 200 ]; then
        echo -e "${GREEN}✓ Get my files successful${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    else
        echo -e "${RED}✗ Get my files failed (HTTP $http_code)${NC}"
    fi
    echo ""
fi

# Test 6: Get All Files (Admin)
if [ -n "$ADMIN_TOKEN" ]; then
    echo -e "${YELLOW}6. Testing Get All Files (Admin)...${NC}"
    response=$(curl -s -w "\n%{http_code}" -X GET $BASE_URL/files/all-files \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    if [ "$http_code" -eq 200 ]; then
        echo -e "${GREEN}✓ Get all files successful${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    else
        echo -e "${RED}✗ Get all files failed (HTTP $http_code)${NC}"
    fi
    echo ""
fi

# Test 7: Get My Folders
if [ -n "$ADMIN_TOKEN" ]; then
    echo -e "${YELLOW}7. Testing Get My Folders...${NC}"
    response=$(curl -s -w "\n%{http_code}" -X GET $BASE_URL/files/my-folders \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    if [ "$http_code" -eq 200 ]; then
        echo -e "${GREEN}✓ Get my folders successful${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    else
        echo -e "${RED}✗ Get my folders failed (HTTP $http_code)${NC}"
    fi
    echo ""
fi

echo -e "${GREEN}=========================================="
echo "Test completed!"
echo "==========================================${NC}"
echo ""
echo "To test file upload, use:"
echo "curl -X POST $BASE_URL/files/upload \\"
echo "  -H \"Authorization: Bearer \$ADMIN_TOKEN\" \\"
echo "  -F \"file=@/path/to/your/file.pdf\""
echo ""
echo "Full API documentation: See API_ROUTES.md"
