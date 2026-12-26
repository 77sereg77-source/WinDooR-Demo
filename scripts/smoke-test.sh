#!/bin/sh
# Checks a running copy of the project from the outside.
# Usage: sh scripts/smoke-test.sh [address]
set -eu

SITE="${1:-http://localhost:3000}"
[ -f .env ] && . ./.env
JAR=$(mktemp)
BODY=$(mktemp)
trap 'rm -f "$JAR" "$BODY" "$BODY.png"' EXIT

# check <name> <expected status> <text the answer must contain> <curl arguments...>
check() {
  name=$1; want=$2; text=$3; shift 3
  got=$(curl -s -o "$BODY" -w '%{http_code}' -b "$JAR" -c "$JAR" "$@")
  if [ "$got" != "$want" ] || ! grep -qF -- "$text" "$BODY"; then
    echo "FAIL  $name: status $got, expected $want containing: $text"
    head -c 400 "$BODY"; echo
    exit 1
  fi
  echo "ok    $name"
}

json='Content-Type: application/json'
mark="smoke-$(date +%s)"

check "database is connected"          200 '"connected"'     "$SITE/health"
check "home page"                      200 'WinDooR'         "$SITE/"
check "styles"                         200 '.hero'           "$SITE/home.css"
check "slides come from the database"  200 'imageUrl'        "$SITE/api/v1/content/hero-slides"
check "API documentation"              200 'swagger'         "$SITE/docs/"
check "request with errors is refused" 400 'Name is required' -H "$json" -d '{"name":"","phone":"1"}' "$SITE/api/v1/contact"
check "request is accepted"            201 '"success":true'  -H "$json" -d "{\"name\":\"$mark\",\"phone\":\"1\",\"message\":\"test\"}" "$SITE/api/v1/contact"
check "admin data is closed"           401 'Authentication'  "$SITE/api/v1/admin/requests"
check "wrong password is refused"      401 'Invalid'         -H "$json" -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"wrong\"}" "$SITE/api/v1/auth/login"
check "admin can log in"               200 "$ADMIN_EMAIL"    -H "$json" -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" "$SITE/api/v1/auth/login"
check "search finds the request"       200 "$mark"           "$SITE/api/v1/admin/requests?search=$mark"
check "search hides other requests"    200 '"requests":[]'   "$SITE/api/v1/admin/requests?search=no-such-name"

# Smallest valid PNG: proves the unprivileged user can write to the uploads volume
printf '%s' 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' | base64 -d > "$BODY.png"
check "photo upload"                   201 '/api/v1/uploads/' -F "file=@$BODY.png;type=image/png" "$SITE/api/v1/admin/media"
photo=$(sed 's/.*"url":"\([^"]*\)".*/\1/' "$BODY")
check "uploaded photo opens"           200 'PNG'             "$SITE$photo"

echo "All checks passed: $SITE"
