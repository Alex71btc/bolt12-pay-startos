#!/bin/sh
set -eu

export APP_DATA_DIR=/data
export APP_CONFIG_PATH=/data/config.json
export CONFIG_JSON_PATH=/data/config.json
export SECRETS_JSON_PATH=/data/config/secrets.json

export PYTHONPATH=/app
export BOLT12_PAY_LND_ACCESS_MANAGED=true

# The app owns /data/lndk even after StartOS removes the LND mount.
export BOLT12_PAY_MANAGE_LNDK=true

if [ -n "${LND_REST_URL:-}" ] && [ -n "${LND_GRPC_ADDRESS:-}" ]; then
  export LND_TLS_CERT_PATH=/mnt/lnd/tls.cert
  export LND_MACAROON_PATH=/mnt/lnd/admin.macaroon
  export LND_REST_INSECURE=true
  export LNDK_CLI=/usr/local/bin/lndk-cli
  export LNDK_NETWORK=bitcoin
  export LNDK_GRPC_HOST=https://127.0.0.1
  export LNDK_GRPC_PORT=7000
  export LNDK_CERT_PATH=/data/lndk/tls-cert.pem
  export LNDK_MACAROON_PATH="$LND_MACAROON_PATH"
fi
export ALLOW_PAY_OFFER=true

export LNURL_MIN_SENDABLE_MSAT=1000
export LNURL_MAX_SENDABLE_MSAT=1000000000
export LNURL_COMMENT_ALLOWED=120
export LNURL_ALIAS_MODE=shared
export LNURL_SHARED_DESCRIPTION="LNURL payment"
export LNURL_DEFAULT_DESCRIPTION="Lightning payment"
export LNURL_ALIAS_MAP=""

export PAY_UI_COOKIE_SECURE=true

cd /app
exec /bin/sh /app/entrypoint.sh
