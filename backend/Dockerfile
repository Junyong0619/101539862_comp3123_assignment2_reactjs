FROM node:22-alpine

WORKDIR /app

# install dependencies first so this layer is cached until package files change
COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# uploads and logs are mounted as volumes; create them owned by the non-root user
RUN mkdir -p uploads logs && chown -R node:node /app
USER node

ENV NODE_ENV=production
EXPOSE 5000

CMD ["node", "src/server.js"]
