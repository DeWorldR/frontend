// services/product.service.ts
import axios from 'axios';

export const createProduct = (data: any) =>
  axios.post('http://localhost:3000/products', data);
