FROM mcr.microsoft.com/playwright:v1.51.0-jammy

WORKDIR /app

# Install dependencies first for better layer caching
COPY package*.json ./
RUN npm ci

# Copy source
COPY . .

# Install all browsers (already done in base image, but ensure deps)
RUN npx playwright install --with-deps

CMD ["npm", "test"]
