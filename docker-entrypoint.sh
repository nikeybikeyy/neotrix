#!/bin/sh

# Set default values if not provided
export NT_APP_TITLE="${NT_APP_TITLE:-NeoTrix}"
export NT_FAVICON_URL="${NT_FAVICON_URL:-https://cdn.neotrix.ai/brand/favicon.ico}"

# Debug: Print environment variables
echo "NT_APP_TITLE: $NT_APP_TITLE"
echo "NT_FAVICON_URL: $NT_FAVICON_URL"

# Process environment variables in index.html BEFORE starting services
envsubst '${NT_APP_TITLE} ${NT_FAVICON_URL}' < /usr/share/nginx/html/index.html > /usr/share/nginx/html/index.html.tmp && \
mv /usr/share/nginx/html/index.html.tmp /usr/share/nginx/html/index.html


# Start Nginx server
nginx -g "daemon off;" &

# Start backend server
if [ "$NT_CONTAINER_TYPE" = "APP" ] && [ "$NT_PM2_ENABLED" = "true" ]; then
    echo "Starting backend server with PM2 (APP mode)"
    pm2-runtime start dist/packages/server/api/main.cjs --name "neotrix-app" --node-args="--enable-source-maps" -i 0
else
    echo "Starting backend server with Node.js (WORKER mode or default)"
    node --enable-source-maps dist/packages/server/api/main.cjs
fi