#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
umask 077

params() {
  aws ssm get-parameters-by-path --path "$1" --with-decryption \
    --query 'Parameters[].[Name,Value]' --output text |
    while IFS=$'\t' read -r name value; do
      printf '%s=%s\n' "${name##*/}" "$value"
    done
}

touch images.env
services=()
registry=""

for pair in "$@"; do
  service="${pair%%=*}"
  image="${pair#*=}"
  key="${service^^}_IMAGE"
  grep -v "^${key}=" images.env >images.env.next || true
  printf '%s=%s\n' "$key" "$image" >>images.env.next
  mv images.env.next images.env
  services+=("$service")
  registry="${image%%/*}"
done

{
  params /zaped/compose/
  cat images.env
  printf 'AWS_REGION=%s\n' "$AWS_REGION"
} >.env
params /zaped/app/ >app.env

aws ecr get-login-password | docker login --username AWS --password-stdin "$registry"

docker compose pull "${services[@]}"
docker compose up -d --wait postgres

if [[ " ${services[*]} " == *" server "* ]]; then
  docker compose run --rm migrate
fi

docker compose up -d --no-deps --wait "${services[@]}"
docker compose up -d --remove-orphans caddy
docker image prune -af

install -m 644 zaped-backup.service zaped-backup.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now zaped-backup.timer
