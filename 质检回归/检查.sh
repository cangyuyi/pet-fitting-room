#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
for test in bugs mirror camera studio controls audit faults directions; do
  echo "检查 $test"
  LABEL="qa-$test" node "$test.cjs"
done
