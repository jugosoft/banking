FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./

RUN npm ci
COPY . .
# Собираем production-билд (код упадет в папку dist/ваше-название-проекта)
RUN npm run build

FROM nginx:1.25-alpine
COPY --from=builder /app/dist/banking/browser /usr/share/nginx/html

# Подменяем дефолтный конфиг Nginx, чтобы работал Angular Router (HTML5 History API)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]