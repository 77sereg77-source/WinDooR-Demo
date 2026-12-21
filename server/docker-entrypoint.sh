#!/bin/sh
# Runs before the server on every container start. Both steps are safe to repeat.
set -e

echo "Applying database migrations"
npx prisma migrate deploy

echo "Creating the admin user and default content if they are missing"
node prisma/seed.js

# exec: the server replaces this shell and receives the stop signal directly
exec "$@"
