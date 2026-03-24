const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const productRoutes = require('./routes/productRoutes');

const app = express();

app.use(express.json());
app.use(productRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
  })
  .catch((error) => {
    console.log('Connection error:', error);
  });

app.get('/', (req, res) => {
  res.send('Server is working');
});
app.get('/products-view', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Products</title>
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

        .container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-top: 30px;
        }

        .card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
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
      </style>
    </head>
    <body>
      <h1>Store Products</h1>
      <div class="container" id="productContainer"></div>

      <script>
        fetch('/products')
          .then(response => response.json())
          .then(products => {
            const container = document.getElementById('productContainer');

            products.forEach(product => {
              const card = document.createElement('div');
              card.className = 'card';

              card.innerHTML = \`
                <h2>\${product.productName}</h2>
                <p><strong>Store:</strong> \${product.storeName}</p>
                <p><strong>Store ID:</strong> \${product.storeId}</p>
                <p><strong>Product ID:</strong> \${product.productId}</p>
                <p class="price">Price: $\${product.price}</p>
              \`;

              container.appendChild(card);
            });
          })
          .catch(error => {
            document.getElementById('productContainer').innerHTML =
              '<p>Could not load products.</p>';
            console.error(error);
          });
      </script>
    </body>
    </html>
  `);
});
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});