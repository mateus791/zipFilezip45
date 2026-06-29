#!/bin/bash
set -e

echo "Installing dependencies..."
pnpm install --frozen-lockfile

echo "Building frontend..."
PORT=5000 BASE_PATH=/ pnpm --filter @workspace/univelpay run build

echo "Building API server..."
pnpm --filter @workspace/api-server run build

echo "Copying frontend to API server dist..."
mkdir -p artifacts/api-server/dist/public
cp -r artifacts/univelpay/dist/public/. artifacts/api-server/dist/public/

echo "Build complete!"
