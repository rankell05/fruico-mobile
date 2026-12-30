import bcrypt from 'bcryptjs';
import { sampleProducts, sampleUsers } from './seedData.js';

let users = [];
let products = [];

// Initialize store with cloned seed data
export const initStore = async () => {
  users = await Promise.all(
    sampleUsers.map(async (u, idx) => ({
      _id: `user_${idx + 1}`,
      id: `user_${idx + 1}`,
      name: u.name,
      email: u.email.toLowerCase().trim(),
      passwordHash: await bcrypt.hash(u.password, 10),
      role: u.role,
      createdAt: new Date().toISOString()
    }))
  );

  products = sampleProducts.map((p, idx) => ({
    _id: `prod_${idx + 1}`,
    id: `prod_${idx + 1}`,
    ...p,
    image: p.imageUrl || p.image,
    imageUrl: p.imageUrl || p.image,
    stockCount: p.stock,
    createdAt: new Date().toISOString()
  }));
};

initStore();

export const memoryStore = {
  getProducts: () => [...products],
  getProductById: (id) =>
    products.find((p) => p._id === id || p.id === id || String(p.id) === String(id)),
  createProduct: (productData) => {
    const id = `prod_${Date.now()}`;
    const newProduct = {
      _id: id,
      id: id,
      ...productData,
      image: productData.imageUrl || productData.image,
      imageUrl: productData.imageUrl || productData.image,
      stockCount: productData.stock,
      createdAt: new Date().toISOString()
    };
    products.unshift(newProduct);
    return newProduct;
  },
  updateProduct: (id, updateData) => {
    const index = products.findIndex((p) => p._id === id || p.id === id || String(p.id) === String(id));
    if (index === -1) return null;
    products[index] = { ...products[index], ...updateData };
    if (updateData.imageUrl) {
      products[index].image = updateData.imageUrl;
      products[index].imageUrl = updateData.imageUrl;
    }
    if (updateData.stock !== undefined) products[index].stockCount = updateData.stock;
    return products[index];
  },
  deleteProduct: (id) => {
    const index = products.findIndex((p) => p._id === id || p.id === id || String(p.id) === String(id));
    if (index === -1) return false;
    const deleted = products.splice(index, 1)[0];
    return deleted;
  },
  getUsers: () => [...users],
  findUserByEmail: (email) => users.find((u) => u.email === email.toLowerCase().trim()),
  findUserById: (id) => users.find((u) => u._id === id || u.id === id),
  createUser: async (userData) => {
    const id = `user_${Date.now()}`;
    const newUser = {
      _id: id,
      id: id,
      name: userData.name.trim(),
      email: userData.email.toLowerCase().trim(),
      passwordHash: userData.passwordHash,
      role: userData.role || 'customer',
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    return newUser;
  }
};
