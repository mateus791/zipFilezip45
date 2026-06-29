#!/bin/bash
set -e

export PORT=8080
(cd /home/runner/workspace && pnpm --filter @workspace/api-server run dev) &
API_PID=$!

sleep 3

export PORT=5000
export BASE_PATH=/
(cd /home/runner/workspace && pnpm --filter @workspace/univelpay run dev) &
FRONTEND_PID=$!

wait $API_PID $FRONTEND_PID
