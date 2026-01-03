Overview
This is a scalable e-commerce API backend with asynchronous processing and state management. It handles user auth, product management, carts, orders with payment simulation, and admin features.
Features

JWT auth with roles (USER, ADMIN).
Atomic stock reservation during checkout using MongoDB transactions.
Asynchronous email queuing with Bull.
15-min order timeout with auto-cancellation.
Pagination, sorting, filtering on products/orders.
Validation and error handling.

Setup
(See above setup instructions)
API Documentation
All endpoints are protected where specified. Use JWT in Authorization: Bearer <token> header for authenticated routes.
Authentication

POST /auth/register: { name, email, password } → Creates user (role: USER).
POST /auth/login: { email, password } → Returns JWT.

Products

POST /products: (Admin) { name, price, description, availableStock } → Add product.
PUT /products/:id: (Admin) Update product.
DELETE /products/:id: (Admin) Delete product.
GET /products?page=1&limit=10&sort=price&name=filter → List with pagination/sorting/filtering.

Cart

GET /cart: (User) View cart.
POST /cart/items: (User) { productId, quantity } → Add/update item.
DELETE /cart/items/:productId: (User) Remove item.

Orders

POST /orders/checkout: (User) → Creates order from cart, reserves stock, queues timeout job.
POST /orders/:id/pay: (User) → Simulates payment, updates to PAID, decrements reserved stock, queues email.
GET /orders?page=1&limit=10: (User) User order history.
GET /orders/:id: (User) Order details.

Admin

GET /admin/orders?page=1&limit=10&status=PAID: (Admin) All orders with filters.
PATCH /admin/orders/:id/status: (Admin) { status } → Update status (SHIPPED, DELIVERED).

Testing
Import the Postman collection (JSON below) and test the workflow:

Register/login as user.
Add products (as admin if needed).
Add to cart, checkout, pay.
Check timeouts (wait 15 mins or adjust in code).