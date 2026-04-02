FROM node:20-alpine

# Create app directory
WORKDIR /usr/src/app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install --production

# Copy source
COPY . .

# Env & port
ENV PORT=3031
EXPOSE 3031

CMD ["npm", "start"]