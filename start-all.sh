#!/bin/bash

# PoultryPro360 - Unified Start Script (Mac)

# ---------------------------------------------------------
# 1. Backend Setup & Start
# ---------------------------------------------------------
echo "🚀 Starting Backend (PoultryPro360)..."
cd poultrypro360

# Re-switch to Java 17 for this session
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
echo "✅ Using Java version:"
java -version

# Start the backend in the background
# We use -Dmaven.repo.local to avoid permission issues if they exist
./mvnw spring-boot:run > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "✅ Backend started with PID $BACKEND_PID. Logs: backend.log"

cd ..

# ---------------------------------------------------------
# 2. Frontend Setup & Start
# ---------------------------------------------------------
echo "🚀 Starting Frontend..."
cd frontend

# Install dependencies if node_modules is missing
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies (this may take a minute)..."
    npm install
fi

# Start the frontend dev server in the background
npm start > ../frontend.log 2>&1 &
FRONTEND_PID=$!
echo "✅ Frontend started with PID $FRONTEND_PID. Logs: frontend.log"

cd ..

# ---------------------------------------------------------
# 3. Summary
# ---------------------------------------------------------
echo "---------------------------------------------------------"
echo "🎉 All services are launching!"
echo "📡 Backend: http://localhost:8080"
echo "🌐 Frontend: http://localhost:3000"
echo "---------------------------------------------------------"
echo "To stop both services later, run:"
echo "kill $BACKEND_PID $FRONTEND_PID"
echo "---------------------------------------------------------"
