const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config({ quiet: true });
const app = express();
const productRoutes = require('../routes/productRoutes');

app.use(express.json());
app.use(productRoutes);

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('GET /products', () => {
  it('should return all products', async () => {
    const res = await request(app).get('/products');
    expect(res.statusCode).toBe(200);

    console.log('mayada.saoud@email.com - getAll to show all product - 200 - PASSED');
  }, 10000);
});