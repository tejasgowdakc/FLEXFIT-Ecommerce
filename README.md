 # FLEXFIT – Full-Stack E-Commerce Website

A modern, responsive e-commerce web application for performance wear, fitness clothing, gym wear, yoga wear, and running apparel.

## Project Overview

FLEXFIT is a full-stack e-commerce application developed to provide customers with a simple and convenient online shopping experience. It includes product browsing, product details, shopping cart functionality, checkout, and an admin dashboard for managing products and orders.

## Features

- **Product Browsing:** Explore fitness and performance-wear products.
- **Product Categories:** Browse men's, women's, yoga, gym, and running collections.
- **Product Details:** View product information and multiple product images where available.
- **Shopping Cart:** Add, remove, and manage products in the cart.
- **Cart Persistence:** Cart data is stored using localStorage.
- **Checkout:** Enter customer details and place orders.
- **Order Management:** Manage customer orders through the application.
- **Admin Dashboard:** Add, update, and delete products and manage orders.
- **Responsive Design:** User-friendly interface for different screen sizes.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- MongoDB Atlas

### Tools
- Visual Studio Code
- Git
- GitHub
- Postman

## Project Structure

```text
FLEXFIT/
│
├── client/
│   ├── public/
│   │   └── images/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── routes/
│   ├── models/
│   ├── controllers/
│   ├── server.js
│   └── package.json
│
└── README.md
```

*Note: The folder structure above is illustrative. Adjust it to match the actual folders in your repository.*

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/tejasgowdakc/FLEXFIT-Ecommerce.git
```

### 2. Open the project

```bash
cd FLEXFIT-Ecommerce
```

### 3. Install frontend dependencies

```bash
cd client
npm install
```

### 4. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 5. Configure environment variables

Create a `.env` file inside the server folder and configure the required environment variables.

For example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Add any other variables required by your application. Never upload passwords, API keys, or actual database credentials to GitHub.

### 6. Start the backend

From the server folder, use the start command defined in its `package.json`. For example:

```bash
npm start
```

### 7. Start the frontend

From the client folder:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Future Improvements

- Online payment gateway integration
- Product reviews and ratings
- Order tracking
- Improved product search and filtering
- Deployment with a live website

## Author

**Tejas Gowda KC**

GitHub: [@tejasgowdakc](https://github.com/tejasgowdakc)

## License

This project is available for learning and portfolio demonstration. Add a specific open-source license if you intend to grant reuse rights.