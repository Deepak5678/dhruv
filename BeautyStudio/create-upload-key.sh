#!/usr/bin/env bash
set -euo pipefail

echo "=================================================="
echo " AI BeautyStudio - Create Play Store Upload Key"
echo "=================================================="

KEY_DIR="${HOME}/AI_BeautyStudio_Keys"
KEY_FILE="${KEY_DIR}/ai-beautystudio-upload.jks"
KEY_ALIAS="ai_beautystudio"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

mkdir -p "${KEY_DIR}"

if [ -f "${KEY_FILE}" ]; then
  mv -f "${KEY_FILE}" "${KEY_DIR}/ai-beautystudio-upload.bak.jks"
  echo "Backed up existing keystore to ai-beautystudio-upload.bak.jks"
fi

read -rsp "Enter a strong password (min 6 characters): " KEY_PASS
echo
if [ "${#KEY_PASS}" -lt 6 ]; then
  echo "ERROR: Password must be at least 6 characters."
  exit 1
fi

read -rp "Your Name or Studio Name [AI BeautyStudio]: " OWNER_NAME
OWNER_NAME="${OWNER_NAME:-AI BeautyStudio}"

keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore "${KEY_FILE}" \
  -alias "${KEY_ALIAS}" \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass "${KEY_PASS}" -keypass "${KEY_PASS}" \
  -dname "CN=${OWNER_NAME}, OU=Mobile, O=AI BeautyStudio, C=IN"

cat > "${SCRIPT_DIR}/keystore.properties" <<EOF
storeFile=${KEY_FILE}
storePassword=${KEY_PASS}
keyAlias=${KEY_ALIAS}
keyPassword=${KEY_PASS}
storeType=PKCS12
EOF

echo
echo "SUCCESS!"
echo "  Keystore: ${KEY_FILE}"
echo "  Alias:    ${KEY_ALIAS}"
echo "  Config:   ${SCRIPT_DIR}/keystore.properties"
echo
echo "In Android Studio: Sync Gradle, then run :app -> Tasks -> build -> bundleRelease"
echo "Output AAB: app/build/outputs/bundle/release/app-release.aab"
