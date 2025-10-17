# Multi-stage build for production
FROM node:14.21.3-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
# RUN npm ci --only=production --silent
RUN npm install

# Copy source code
COPY . .

# Create a non-root user and group to run the application
# RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# # change ownership of appuser and appgroup
# RUN chown -R appuser:appgroup /app

# # Switch to the non-root user
# USER appuser

# Build the applicationq
RUN npm run build

# Production stage
FROM nginx:stable-alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
CMD curl -f http://localhost:3000/ || exit 1

# Start nginx in production environment
CMD ["nginx", "-g", "daemon off;"]

# Start development server
# CMD ["npm", "start"]