
# Use Node.js 22 Alpine as the base image
FROM node:22-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy backend source code
COPY . .

# Backend listens on port 8000
EXPOSE 8000

# Start the backend server
CMD ["npm", "start"]
