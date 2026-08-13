#!/usr/bin/env bash
set -euo pipefail
echo "===> Cleaning demo / mock data …"

# 1. Remove seed + mock directories
rm -rf seed \
       firestore_export \
       storage/uploads/demo \
       **/__mocks__ \
       **/*.mock.ts \
       **/*.fixture.* \
       public/demo || true

# 2. Remove local emulator artifacts
rm -rf .firebase *.log .runtimeconfig.json || true

# 3. Remove staging / dev env files (keep template)
find . -maxdepth 1 -type f -name ".env.*" ! -name ".env.example" -exec rm {} \; 2>/dev/null || true

echo "✅ Demo / mock artefacts removed."
