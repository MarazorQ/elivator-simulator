FROM node:20 AS deps
WORKDIR /workspace
# Copy workspace package.json and shared
COPY package.json package-lock.json* ./
COPY shared/ ./shared/
# Install workspace dependencies
RUN npm ci --legacy-peer-deps || npm install

FROM node:20 AS shared-builder
WORKDIR /workspace
COPY --from=deps /workspace/ ./
# Build shared package
WORKDIR /workspace/shared
RUN npm run build

FROM node:20 AS frontend-builder
WORKDIR /workspace
# Copy workspace with built shared
COPY --from=shared-builder /workspace/ ./
# Copy frontend source
COPY frontend/ ./frontend/
# Build frontend - remove node_modules and reinstall to fix rollup issue
WORKDIR /workspace/frontend
RUN rm -rf node_modules && rm -f package-lock.json && npm install && npm run build

FROM nginx:alpine AS runner
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*
COPY --from=frontend-builder /workspace/frontend/dist .
COPY <<EOF /etc/nginx/conf.d/default.conf
server {
    listen 80;
    server_name localhost;
    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files \$uri \$uri/ /index.html;
    }
    error_page 500 502 503 504 /50x.html;
    location = /50x.html {
        root /usr/share/nginx/html;
    }
}
EOF
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
