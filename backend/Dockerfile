FROM node:20-alpine AS deps
WORKDIR /workspace
# Copy workspace package.json and shared
COPY package.json package-lock.json* ./
COPY shared/ ./shared/
# Install workspace dependencies
RUN npm ci --legacy-peer-deps || npm install

FROM node:20-alpine AS shared-builder
WORKDIR /workspace
COPY --from=deps /workspace/ ./
# Build shared package
WORKDIR /workspace/shared
RUN npm run build

FROM node:20-alpine AS backend-builder
WORKDIR /workspace
# Copy workspace with built shared
COPY --from=shared-builder /workspace/ ./
# Copy backend source
COPY backend/ ./backend/
# Build backend
WORKDIR /workspace/backend
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
# Copy built backend
COPY --from=backend-builder /workspace/backend/dist ./dist
COPY --from=backend-builder /workspace/backend/package.json ./
# Remove shared dependency for production
RUN sed -i '/"@elevator-sim\/shared"/d' package.json && \
    npm ci --omit=dev --legacy-peer-deps || npm install --omit=dev
EXPOSE 3000
CMD ["node", "dist/src/main.js"]
