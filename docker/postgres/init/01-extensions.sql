-- PostGIS in the main database and in the test database used by Pest.
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE DATABASE aaml_test OWNER aaml;
\connect aaml_test
CREATE EXTENSION IF NOT EXISTS postgis;
