FROM python:3.11-slim

# Install system-level dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    libcairo2-dev \
    libpango1.0-0 \
    libpangocairo-1.0-0 \
    libjpeg-dev \
    libz-dev \
    pkg-config \
    python3-dev \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app files
COPY . .

# Expose port
EXPOSE 4000

ENV PYTHONPATH=/app

CMD ["python", "api/http/HttpMain.py"]

