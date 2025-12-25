@echo off
echo ====================================
echo   RECREANDO SISTEMA DESDE CERO
echo ====================================

cd /d "C:\Users\admin\smart-inventory-system\backend"

echo.
echo 1. Creando carpetas...
if not exist src mkdir src
if not exist src\models mkdir src\models
if not exist src\controllers mkdir src\controllers 
if not exist src\routes mkdir src\routes

echo.
echo 2. Creando Modelo CORRECTO...
(
echo const mongoose = require('mongoose');
echo.
echo const productSchema = new mongoose.Schema({
echo   name: {
echo     type: String,
echo     required: true,
echo     trim: true
echo   },
echo   description: {
echo     type: String,
echo     required: true
echo   },
echo   sku: {
echo     type: String,
echo     required: true,
echo     unique: true
echo   },
echo   category: {
echo     type: String,
echo     required: true
echo   },
echo   price: {
echo     type: Number,
echo     required: true,
echo     min: 0
echo   },
echo   stock: {
echo     type: Number,
echo     required: true,
echo     min: 0,
echo     default: 0
echo   }
echo }, {
echo   timestamps: true
echo });
echo.
echo const Product = mongoose.model('Product', productSchema);
echo module.exports = Product;
) > src\models\Product.js
echo ✅ Modelo creado

echo.
echo 3. Creando Controlador CORRECTO...
(
echo const Product = require('../models/Product');
echo.
echo exports.getProducts = async (req, res) => {
echo   try {
echo     const products = await Product.find();
echo     res.json({ success: true, data: products });
echo   } catch (error) {
echo     res.status(500).json({ success: false, message: error.message });
echo   }
echo };
echo.
echo exports.createProduct = async (req, res) => {
echo   try {
echo     const product = new Product(req.body);
echo     await product.save();
echo     res.status(201).json({ success: true, data: product });
echo   } catch (error) {
echo     res.status(400).json({ success: false, message: error.message });
echo   }
echo };
echo.
echo exports.getProductById = async (req, res) => {
echo   try {
echo     const product = await Product.findById(req.params.id);
echo     if (!product) {
echo       return res.status(404).json({ success: false, message: 'No encontrado' });
echo     }
echo     res.json({ success: true, data: product });
echo   } catch (error) {
echo     res.status(500).json({ success: false, message: error.message });
echo   }
echo };
) > src\controllers\productController.js
echo ✅ Controlador creado

echo.
echo 4. Creando Rutas CORRECTAS...
(
echo const express = require('express');
echo const router = express.Router();
echo const productController = require('../controllers/productController');
echo.
echo router.get('/', productController.getProducts);
echo router.post('/', productController.createProduct);
echo router.get('/:id', productController.getProductById);
echo.
echo module.exports = router;
) > src\routes\productRoutes.js
echo ✅ Rutas creadas

echo.
echo 5. Creando Server.js CORRECTO...
(
echo const express = require('express');
echo const cors = require('cors');
echo const dotenv = require('dotenv');
echo const mongoose = require('mongoose');
echo.
echo dotenv.config();
echo.
echo const app = express();
echo const PORT = process.env.PORT || 5000;
echo.
echo app.use(cors());
echo app.use(express.json());
echo.
echo console.log('Conectando a MongoDB...');
echo mongoose.connect(process.env.MONGODB_URI);
echo console.log('MongoDB conectado');
echo.
echo const productRoutes = require('./routes/productRoutes');
echo app.use('/api/products', productRoutes);
echo.
echo app.get('/api/health', (req, res) => {
echo   res.json({ status: 'OK', time: new Date().toISOString() });
echo });
echo.
echo app.get('/', (req, res) => {
echo   res.send('<h1>Sistema de Inventario</h1><p><a href="/api/products">Ver productos</a></p>');
echo });
echo.
echo app.listen(PORT, () => {
echo   console.log('Servidor: http://localhost:' + PORT);
echo });
) > src\server.js
echo ✅ Server.js creado

echo.
echo ====================================
echo   ✅ RECONSTRUCCIÓN COMPLETADA
echo ====================================
echo.
echo Ejecuta: node src/server.js
echo.
pause