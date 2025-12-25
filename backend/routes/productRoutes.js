const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getLowStockProducts,
  getInventoryAnalysis
} = require('../controllers/productController');

// Rutas CRUD
router.get('/', getProducts);
router.post('/', createProduct);
router.get('/analysis', getInventoryAnalysis);
router.get('/low-stock', getLowStockProducts);
router.get('/:id', getProductById);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);
router.patch('/:id/stock', updateStock);

module.exports = router;