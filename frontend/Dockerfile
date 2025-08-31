# Stage 1: build React/Vite app
FROM node:20 AS build
WORKDIR /app

# Copy only package files first (better cache)
COPY package*.json ./

# Install deps deterministically
RUN npm ci

# Make vite executable (fixes Linux permission issue)
RUN chmod +x node_modules/.bin/vite

# Copy the rest of the app
COPY . .

# Build with npx instead of raw npm script (avoids vite permission issues)
RUN npx vite build

# Stage 2: serve with nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
