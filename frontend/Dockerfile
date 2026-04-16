# Multi-stage Dockerfile for optimized production builds

# Stage 1: Build stage
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with npm ci for faster, reliable builds
RUN npm ci --only=production --silent

# Copy source code
COPY . .

# Set production environment
ENV NODE_ENV=production
ENV REACT_APP_ENVIRONMENT=production

# Build the application
RUN npm run build:production

# Optimize build
RUN npm run optimize:analyze

# Stage 2: Production stage with Nginx
FROM nginx:alpine AS production

# Install additional tools for optimization
RUN apk add --no-cache gzip brotli

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built application from builder stage
COPY --from=builder /app/build /usr/share/nginx/html

# Copy optimization scripts
COPY --from=builder /app/analysis /usr/share/nginx/html/analysis

# Create gzip compressed versions of static files
RUN find /usr/share/nginx/html -type f \( -name "*.js" -o -name "*.css" -o -name "*.html" \) \
    -exec gzip -k -9 {} \;

# Create brotli compressed versions of static files
RUN find /usr/share/nginx/html -type f \( -name "*.js" -o -name "*.css" -o -name "*.html" \) \
    -exec brotli -k -9 {} \;

# Set proper permissions
RUN chown -R nginx:nginx /usr/share/nginx/html

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/ || exit 1

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]

# Stage 3: Development stage
FROM node:18-alpine AS development

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies including dev dependencies
RUN npm ci --silent

# Copy source code
COPY . .

# Set development environment
ENV NODE_ENV=development
ENV REACT_APP_ENVIRONMENT=development

# Expose port
EXPOSE 3000

# Start development server
CMD ["npm", "start"]