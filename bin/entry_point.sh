#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
export BUNDLE_FROZEN=true

npm run prepare-assets
exec bundle exec jekyll serve "$@"
