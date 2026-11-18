# ===========================================================
# School Management System — Frontend Production Dockerfile
# Multi-stage build: Node.js 20 -> Nginx Alpine
# ===========================================================

# Stage 1: Build Angular Application
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json bun.lock* ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration=production

# Stage 2: Minimal Nginx runtime
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/school-management-frontend/browser /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
