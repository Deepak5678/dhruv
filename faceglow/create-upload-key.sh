#!/usr/bin/env bash
set -euo pipefail

echo "=================================================="
echo " faceglow - Create Google Play Upload Key"
echo "=================================================="

KEY_DIR="${HOME}/faceglow_keys"
KEY_FILE="${KEY_DIR}/faceglow-upload.jks"
KEY_ALIAS="faceglow"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

mkdir -p "${KEY_DIR}"

if [ -f "${KEY_FILE}" ]; then
  mv -f "${KEY_FILE}" "${KEY_DIR}/faceglow-upload.bak.jks"
fi

read -rsp "Type a strong password (min 6 characters, write it down!): " KEY_PASS
echo
if [ "${#KEY_PASS}" -lt 6 ]; then
  echo "ERROR: Password must be at least 6 characters."
  exit 1
fi

read -rp "Your Name [faceglow]: " OWNER_NAME
OWNER_NAME="${OWNER_NAME:-faceglow}"

keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore "${KEY_FILE}" \
  -alias "${KEY_ALIAS}" \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass "${KEY_PASS}" -keypass "${KEY_PASS}" \
  -dname "CN=${OWNER_NAME}, OU=Mobile, O=faceglow, C=IN"

cat > "${SCRIPT_DIR}/keystore.properties" <<EOF
storeFile=${KEY_FILE}
storePassword=${KEY_PASS}
keyAlias=${KEY_ALIAS}
keyPassword=${KEY_PASS}
storeType=PKCS12
EOF

echo
echo "SUCCESS!"
echo "  Key file: ${KEY_FILE}"
echo "  Alias:    ${KEY_ALIAS}"
echo "  Config:   ${SCRIPT_DIR}/keystore.properties"
echo
echo "Next: Open faceglow in Android Studio, wait for sync,"
echo "then run Gradle -> app -> Tasks -> build -> bundleRelease"
echo "Output AAB: app/build/outputs/bundle/release/app-release.aab"
