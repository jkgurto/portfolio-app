FROM python:3.12-slim AS builder
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --prefix=/install -r requirements.txt

FROM python:3.12-slim
WORKDIR /app
COPY --from=builder /install /usr/local
COPY backend/app/ ./app/
COPY frontend/public/data ./app/data

RUN useradd -m appuser && chown -R appuser /app
USER appuser

EXPOSE 8000
ENV PYTHONUNBUFFERED=1 DATA_DIR=/app/app/data
HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz')" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]