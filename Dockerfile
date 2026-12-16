FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
ENV NODE_ENV=production DATA_FILE=/data/duka.json
VOLUME /data
EXPOSE 3000
CMD ["node", "server/index.js"]
