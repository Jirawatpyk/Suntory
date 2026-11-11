#!/usr/bin/env bash
# Kept for convenience: the build is build.cjs (Node only, works on Windows too).
exec node "$(dirname "$0")/build.cjs" "$@"
