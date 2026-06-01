FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

# In production you would run npm run build and start
# But for dev environment, we use dev command
CMD ["npm", "run", "dev"]
