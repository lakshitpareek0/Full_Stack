# Stage 1: Build
FROM node:22-alpine AS builder

WORKDIR /app

# Copy root workspace configurations
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

RUN npm install --workspace=server

# Copy server source code
COPY server/ ./server/

# Build server TypeScript
RUN npm run build --workspace=server

# Stage 2: Production Runtime
FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Install curl for healthchecks
RUN apk add --no-cache curl

# Copy root workspace package files
COPY package*.json ./
COPY server/package*.json ./server/

# Install only production dependencies
RUN npm install --workspace=server --omit=dev

# Copy compiled artifacts from builder
COPY --from=builder /app/server/dist ./server/dist

# Use non-root node user
USER node

EXPOSE 5000

CMD ["node", "server/dist/index.js"]
