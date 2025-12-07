#!/bin/bash

echo "==================================="
echo "🔍 Monitoring Backend Services"
echo "==================================="
echo ""
echo "Node Service: http://localhost:3001"
echo "API Gateway: http://localhost:3000"
echo "Test Page: file:///Users/vprajapa/Desktop/poc-int/RKID/test-backend.html"
echo ""
echo "Watching for OTP codes..."
echo "-----------------------------------"
echo ""

tail -f /Users/vprajapa/Desktop/poc-int/RKID/ID-BE/node-service/logs.txt | grep --line-buffered -E "(OTP|📱|Error|error)"
