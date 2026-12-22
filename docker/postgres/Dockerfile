# Official Postgres 17 plus PostGIS from the PostgreSQL apt repository (works on Intel and Apple Silicon).
FROM postgres:17
RUN apt-get update \
    && apt-get install -y --no-install-recommends postgresql-17-postgis-3 \
    && rm -rf /var/lib/apt/lists/*
# Enables PostGIS and creates the test database on first start.
COPY init/ /docker-entrypoint-initdb.d/
