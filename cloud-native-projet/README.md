# Simple E-Commerce API

Small REST API with Node.js, Express, MongoDB, and Docker.

## Structure

- `index.js` app startup
- `src/config/db.js` Mongo connection
- `src/controllers/productController.js` logic
- `src/routes/productRoutes.js` routes

## Routes

- `GET /`
- `GET /health`
- `GET /products`
- `POST /products`
- `DELETE /products/:id`

## Example body

```json
{
  "name": "Laptop",
  "price": 5000
}
```

## Local run

```bash
npm install
docker compose up --build
```

## Cloud

- deploy with the `Dockerfile`
- add `PORT`
- add `MONGODB_URI`
- add `MONGODB_DB`
- use `/health` as health check
