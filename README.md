 Jewelry Marketplace:

A simple platform for buying and selling jewelry and accessories.  
Users can sign up, log in, add products, view all available products and buy products.

- User authentication (Sign up / Login) using JWT.
- Product listing with images, prices, and status (sold).
- Filter products by name and price.
- Buy products from other users (cannot buy your own products).
- Cancel purchases for your own bought products.
- View your own products and orders.


** Project Structure:

 project/
 1-backend (express + supabase)
 2-frontend (react)
 3-README.md

** How to run:
1 clone the repository 
 git clone<repo-link>
 cd project

2 Backend
  cd backend
  npm install
  npm run dev

3 Frontend
   cd frontend
   npm install
   npm run dev

**Environment Variables

create a .env file inside the backend folder and add : 

SUPABASE_URL= "https://ggiartqxlnvvuqhyqsbn.supabase.co"
PORT=3000
JWT_SECRET = rahil**20

SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdnaWFydHF4bG52dnVxaHlxc2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM0NTQwNjIsImV4cCI6MjA2OTAzMDA2Mn0.CpVU8WYwZGGNi3rzlRfJDVcA3lusRmq-m0pxoqo0n-I"

 if you use the provided supabase keys , you will see the existing demo users and products in the database.

