#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
set -a
. ./.env
set +a

: "${BACKUP_BUCKET:?}"
stamp=$(date -u +%Y-%m-%dT%H-%M-%SZ)
dump=$(mktemp)
trap 'rm -f "$dump"' EXIT

for db in zaped zaped_dbos; do
  docker compose exec -T postgres pg_dump -U postgres -Fc "$db" >"$dump"
  aws s3 cp "$dump" "s3://$BACKUP_BUCKET/postgres/$db/$stamp.dump" --only-show-errors
  echo "backed up $db to s3://$BACKUP_BUCKET/postgres/$db/$stamp.dump"
done
