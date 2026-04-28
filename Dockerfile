# СТАДІЯ 1: Збірка (Build)
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# СТАДІЯ 2: Продакшн (Production)
FROM node:18-alpine
WORKDIR /app

# Створюємо безпечного користувача (Вимога №2)
RUN addgroup -S primegroup && adduser -S primeuser -G primegroup
USER primeuser

# Копіюємо тільки необхідне з першої стадії
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
COPY --from=builder /app/package*.json ./

# Перевірка працездатності (Вимога №3)
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

EXPOSE 3000
CMD ["node", "src/main.js"]