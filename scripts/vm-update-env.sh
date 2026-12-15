#!/usr/bin/env bash
set -euo pipefail

# Writes /etc/xaiht/app.env on the VM. Secrets are passed in as env vars —
# DO NOT hardcode here. See scripts/.deploy-secrets.env.example.
#
# Run from local machine via:
#   set -a; source scripts/.deploy-secrets.env; set +a
#   gcloud compute scp scripts/vm-update-env.sh xaiht-vm:vm-update-env.sh --zone=us-central1-a
#   gcloud compute ssh xaiht-vm --zone=us-central1-a --command="\
#     DB_PASSWORD='$DB_PASSWORD' \
#     GOOGLE_CLIENT_ID='$GOOGLE_CLIENT_ID' \
#     GOOGLE_CLIENT_SECRET='$GOOGLE_CLIENT_SECRET' \
#     OWNER_GOOGLE_SUB='${OWNER_GOOGLE_SUB:-}' \
#     GA_MEASUREMENT_ID='${GA_MEASUREMENT_ID:-}' \
#     GITHUB_TOKEN='${GITHUB_TOKEN:-}' \
#     GA_PROPERTY_ID='${GA_PROPERTY_ID:-}' \
#     GA_SERVICE_ACCOUNT_KEY_B64='${GA_SERVICE_ACCOUNT_KEY_B64:-}' \
#     bash ~/vm-update-env.sh"

: "${DB_PASSWORD:?DB_PASSWORD env var is required}"
: "${GOOGLE_CLIENT_ID:?GOOGLE_CLIENT_ID env var is required}"
: "${GOOGLE_CLIENT_SECRET:?GOOGLE_CLIENT_SECRET env var is required}"
OWNER_GOOGLE_SUB="${OWNER_GOOGLE_SUB:-}"

# Optional values: a value passed in wins; otherwise the one already in
# /etc/xaiht/app.env is kept, so a later run without them does not erase them.
existing_value() {
  sudo grep "^$1=" /etc/xaiht/app.env 2>/dev/null | head -n 1 | cut -d= -f2- || true
}
GA_MEASUREMENT_ID="${GA_MEASUREMENT_ID:-$(existing_value GA_MEASUREMENT_ID)}"
GITHUB_TOKEN="${GITHUB_TOKEN:-$(existing_value GITHUB_TOKEN)}"
ACCESS_LOG_DIR="${ACCESS_LOG_DIR:-$(existing_value ACCESS_LOG_DIR)}"
GA_PROPERTY_ID="${GA_PROPERTY_ID:-$(existing_value GA_PROPERTY_ID)}"
GA_SERVICE_ACCOUNT_KEY_B64="${GA_SERVICE_ACCOUNT_KEY_B64:-$(existing_value GA_SERVICE_ACCOUNT_KEY_B64)}"

# Reuse existing APP_SECRET if one is already set (otherwise generate fresh).
# Rotating APP_SECRET invalidates every existing session.
if sudo grep -q '^APP_SECRET=' /etc/xaiht/app.env 2>/dev/null \
  && [ "$(sudo grep '^APP_SECRET=' /etc/xaiht/app.env | cut -d= -f2-)" != "placeholder" ]; then
  APP_SECRET=$(sudo grep '^APP_SECRET=' /etc/xaiht/app.env | cut -d= -f2-)
  echo "==> Reusing existing APP_SECRET"
else
  APP_SECRET=$(openssl rand -hex 32)
  echo "==> Generated new APP_SECRET"
fi

sudo mkdir -p /etc/xaiht
sudo tee /etc/xaiht/app.env > /dev/null <<EOF
NODE_ENV=production
PORT=3000

DATABASE_URL=mysql://xaiht-app:${DB_PASSWORD}@127.0.0.1:3306/xaiht

APP_SECRET=${APP_SECRET}

GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET}

PUBLIC_BASE_URL=https://xaiht.org

OWNER_GOOGLE_SUB=${OWNER_GOOGLE_SUB}

GA_MEASUREMENT_ID=${GA_MEASUREMENT_ID}
GITHUB_TOKEN=${GITHUB_TOKEN}

ACCESS_LOG_DIR=${ACCESS_LOG_DIR}
GA_PROPERTY_ID=${GA_PROPERTY_ID}
GA_SERVICE_ACCOUNT_KEY_B64=${GA_SERVICE_ACCOUNT_KEY_B64}
EOF

sudo chmod 600 /etc/xaiht/app.env
echo "==> /etc/xaiht/app.env updated. Keys present:"
sudo grep -E '^[A-Z_]+=' /etc/xaiht/app.env | cut -d= -f1
