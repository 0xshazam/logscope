# Stage 1: build React/Vite app
FROM node:20 AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

# Fix vite binary permission
RUN chmod +x node_modules/.bin/vite

COPY . .
RUN npm run build   # calls vite via npm script (works now)

# Stage 2: serve with nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
