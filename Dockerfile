FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npx prisma generate && npm run build
RUN chown -R node:node /app
USER node
EXPOSE 3000
CMD ["npm","run","start","--","-H","0.0.0.0"]
