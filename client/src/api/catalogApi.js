// src/api/catalogApi.js

import axios from "axios";

const API_URL = "http://localhost:5000/api/catalog";

export const getCategories = async () => {
  const response = await axios.get(`${API_URL}/categories`);

  return response.data.data;
};

export const getProducts = async () => {
  const response = await axios.get(`${API_URL}/products`);

  return response.data.data;
};