const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();

const productRoutes = require('./routes/productRoutes');
const Product = require('./models/Product');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(productRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
  })
  .catch((error) => {
    console.log('Connection error:', error);
  });

// Home route
app.get('/', (req, res) => {
  res.send('Server is working');
});

// Integrated products page
app.get('/products-view', async (req, res) => {
  try {
    const myProducts = await Product.find();

    let juanProducts = [];
    let montherProducts = [];

    try {
      const juanResponse = await axios.get(
        'https://juan-store-api.onrender.com/products',
        { timeout: 20000 }
      );
      juanProducts = juanResponse.data;
    } catch (error) {
      console.log('Juan API error:', error.message);
    }

    try {
      const montherResponse = await axios.get(
        'https://monther-store-api-production.up.railway.app/products',
        { timeout: 20000 }
      );
      montherProducts = montherResponse.data;
    } catch (error) {
      console.log('Monther API error:', error.message);
    }

    const renderCards = (products) => {
      return products.map(product => `
        <div class="card">
          <h2>${product.productName}</h2>
          <p><strong>Store:</strong> ${product.storeName}</p>
          <p><strong>Store ID:</strong> ${product.storeId}</p>
          <p><strong>Product ID:</strong> ${product.productId}</p>
          <p class="price">Price: $${product.price}</p>
        </div>
      `).join('');
    };

    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Integrated Products</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 20px;
          }

          h1 {
            text-align: center;
            color: #333;
          }

          h2.section-title {
            margin-top: 40px;
            color: #222;
            border-bottom: 2px solid #ccc;
            padding-bottom: 8px;
          }

          .container {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 20px;
          }

          .card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
          }

          .card h2 {
            margin: 0 0 10px;
            color: #222;
          }

          .card p {
            margin: 6px 0;
            color: #555;
          }

          .price {
            font-weight: bold;
            color: #007bff;
            margin-top: 10px;
          }

          .error {
            color: red;
            font-weight: bold;
            margin-top: 10px;
          }
        </style>
      </head>
      <body>
        <h1>Integrated Store Products</h1>

        <h2 class="section-title">My Products</h2>
        <div class="container">
          ${myProducts.length ? renderCards(myProducts) : '<p class="error">Could not load my products.</p>'}
        </div>

        <h2 class="section-title">Juan\'s Products</h2>
        <div class="container">
          ${juanProducts.length ? renderCards(juanProducts) : '<p class="error">Could not load Juan\'s products.</p>'}
        </div>

        <h2 class="section-title">Monther\'s Products</h2>
        <div class="container">
          ${montherProducts.length ? renderCards(montherProducts) : '<p class="error">Could not load Monther\'s products.</p>'}
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    console.log('Products view error:', error.message);
    res.status(500).send('Error loading products view');
  }
});

// Start server
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});