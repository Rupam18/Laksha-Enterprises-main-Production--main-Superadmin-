#!/bin/bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/openjdk-17.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:/usr/local/bin:/opt/homebrew/bin:$PATH

echo "Starting Backend..."
cd poultrypro360
./mvnw spring-boot:run -Dmaven.repo.local=./.m2/repository > ../backend_test.log 2>&1 &
BACKEND_PID=$!
echo "Backend started with PID $BACKEND_PID"

echo "Starting Frontend..."
cd ../frontend
export PORT=3000
npm start > ../frontend_test.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend started with PID $FRONTEND_PID"

echo "Waiting for services to initialize..."
sleep 30

echo "Backend Status:"
ps -p $BACKEND_PID
echo "Frontend Status:"
ps -p $FRONTEND_PID

echo "Logs check:"
echo "--- Backend ---"
tail -n 20 ../backend_test.log
echo "--- Frontend ---"
tail -n 20 ../frontend_test.log
