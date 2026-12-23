#!/usr/bin/env bash
# Build the website and upload it to S3, then tell CloudFront to serve the new version.
# Run from the repo root: ./scripts/deploy_site.sh
set -euo pipefail

BUCKET=$(terraform -chdir=infra output -raw site_bucket)
DIST=$(terraform -chdir=infra output -raw distribution_id)

(cd web && npm run build)

# Hashed asset files can be cached for a year; everything else should be re-checked.
aws s3 sync web/dist/assets "s3://$BUCKET/assets" --delete --cache-control "public, max-age=31536000, immutable"
aws s3 sync web/dist "s3://$BUCKET" --delete --exclude "assets/*" --cache-control "public, max-age=300"

aws cloudfront create-invalidation --distribution-id "$DIST" --paths "/*" --query 'Invalidation.Id' --output text
echo "Deployed. Live at: $(terraform -chdir=infra output -raw site_url)"
