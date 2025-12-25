@echo off
echo =========================================
echo   CORRIGIENDO SISTEMA DE INVENTARIO
echo =========================================

cd /d "C:\Users\admin\smart-inventory-system\backend"

echo.
echo 1. Verificando estructura de carpetas...
if not exist src\models mkdir src\models
if not exist src\controllers mkdir src\controllers
if not exist src\routes mkdir src\routes

echo.
echo 2. Creando/Actualizando Modelo de Producto...
(
echo const mongoose = require('mongoose');
echo.
echo const productSchema = new mongoose.Schema({
echo   name: {
echo     type: String,
echo     required: [true, 'El nombre es requerido'],
echo     trim: true
echo   },
echo   description: {
echo     type: String,
echo     required: [true, 'La descripción es requerida']
echo   },
echo   sku: {
echo     type: String,
echo     required: [true, 'El SKU es requerido'],
echo     unique: true,
echo     uppercase: true
echo   },
echo   category: {
echo     type: String,
echo     required: [true, 'La categoría es requerida']
echo   },
echo   price: {
echo     type: Number,
echo     required: [true, 'El precio es requerido'],
echo     min: [0, 'El precio no puede ser negativo']
echo   },
echo   stock: {
echo     type: Number,
echo     required: [true, 'El stock es requerido'],
echo     min: [0, 'El stock no puede ser negativo'],
echo     default: 0
echo   },
echo   minStock: {
echo     type: Number,
echo     required: [true, 'El stock mínimo es requerido'],
echo     min: [0, 'El stock mínimo no puede ser negativo'],
echo     default: 10
echo   },
echo   supplier: {
echo     type: String,
echo     required: [true, 'El proveedor es requerido']
echo   }
echo }, {
echo   timestamps: true
echo });
echo.
echo const Product = mongoose.model('Product', productSchema);
echo module.exports = Product;
) > src\models\Product.js
echo ✅ Modelo Producto creado

echo.
echo 3. Creando Controlador CORRECTO...
(
echo const Product = require('../models/Product');
echo.
echo // Obtener todos los productos
echo const getProducts = async (req, res) => {
echo   try {
echo     const products = await Product.find().sort({ createdAt: -1 });
echo     res.json({
echo       success: true,
echo       count: products.length,
echo       data: products
echo     });
echo   } catch (error) {
echo     res.status(500).json({
echo       success: false,
echo       message: 'Error al obtener productos',
echo       error: error.message
echo     });
echo   }
echo };
echo.
echo // Crear nuevo producto
echo const createProduct = async (req, res) => {
echo   try {
echo     // Generar SKU automático si no se proporciona
echo     if (!req.body.sku) {
echo       const timestamp = Date.now().toString().slice(-6);
echo       const random = Math.floor(Math.random() * 1000);
echo       req.body.sku = \`SKU-\${timestamp}-\${random}\`;
echo     }
echo     
echo     const product = new Product(req.body);
echo     await product.save();
echo     
echo     res.status(201).json({
echo       success: true,
echo       message: 'Producto creado exitosamente',
echo       data: product
echo     });
echo   } catch (error) {
echo     res.status(400).json({
echo       success: false,
echo       message: 'Error al crear producto',
echo       error: error.message
echo     });
echo   }
echo };
echo.
echo // Obtener producto por ID
echo const getProductById = async (req, res) => {
echo   try {
echo     const product = await Product.findById(req.params.id);
echo     
echo     if (!product) {
echo       return res.status(404).json({
echo         success: false,
echo         message: 'Producto no encontrado'
echo       });
echo     }
echo     
echo     res.json({
echo       success: true,
echo       data: product
echo     });
echo   } catch (error) {
echo     res.status(500).json({
echo       success: false,
echo       message: 'Error al obtener producto',
echo       error: error.message
echo     });
echo   }
echo };
echo.
echo // Exportar funciones
echo module.exports = {
echo   getProducts,
echo   createProduct,
echo   getProductById
echo };
) > src\controllers\productController.js
echo ✅ Controlador creado

echo.
echo 4. Creando Rutas CORRECTAS...
(
echo const express = require('express');
echo const router = express.Router();
echo const {
echo   getProducts,
echo   createProduct,
echo   getProductById
echo } = require('../controllers/productController');
echo.
echo // Rutas CRUD
echo router.get('/', getProducts);
echo router.post('/', createProduct);
echo router.get('/:id', getProductById);
echo.
echo module.exports = router;
) > src\routes\productRoutes.js
echo ✅ Rutas creadas

echo.
echo 5. Creando Server.js CORREGIDO...
(
echo const express = require('express');
echo const cors = require('cors');
echo const dotenv = require('dotenv');
echo const mongoose = require('mongoose');
echo.
echo // Configurar variables de entorno
echo dotenv.config();
echo.
echo const app = express();
echo const PORT = process.env.PORT || 5000;
echo.
echo // Middleware básico
echo app.use(cors());
echo app.use(express.json());
echo app.use(express.urlencoded({ extended: true }));
echo.
echo // ========== CONEXIÓN A MONGODB ==========
echo console.log('🔗 Intentando conectar a MongoDB Atlas...');
echo.
echo mongoose.connect(process.env.MONGODB_URI)
echo   .then(() => {
echo     console.log('✅ Conectado a MongoDB Atlas exitosamente!');
echo     console.log(\`📊 Base de datos: \${mongoose.connection.name}\`);
echo   })
echo   .catch(err => {
echo     console.error('❌ Error conectando a MongoDB:', err.message);
echo   });
echo // =========================================
echo.
echo // Importar y usar rutas
echo const productRoutes = require('./routes/productRoutes');
echo app.use('/api/products', productRoutes);
echo.
echo // Ruta de salud del sistema
echo app.get('/api/health', (req, res) => {
echo   res.json({
echo     status: 'OK',
echo     message: 'Sistema de Inventario Inteligente',
echo     timestamp: new Date().toISOString(),
echo     database: mongoose.connection.readyState === 1 ? 'Conectado' : 'Desconectado'
echo   });
echo });
echo.
echo // Ruta de prueba
echo app.get('/api/test', (req, res) => {
echo   res.json({
echo     success: true,
echo     message: '✅ Backend funcionando correctamente',
echo     time: new Date().toLocaleTimeString()
echo   });
echo });
echo.
echo // Página de inicio
echo app.get('/', (req, res) => {
echo   const html = \`
echo   <!DOCTYPE html>
echo   <html>
echo   <head>
echo     <title>Sistema de Inventario</title>
echo     <style>
echo       body { font-family: Arial; padding: 40px; background: #f0f2f5; }
echo       .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; }
echo       h1 { color: #1890ff; }
echo       .status { padding: 10px; background: #d4edda; border-radius: 5px; color: #155724; margin: 20px 0; }
echo       .endpoints { background: #f8f9fa; padding: 20px; border-radius: 5px; margin-top: 20px; }
echo       code { background: #e9ecef; padding: 2px 5px; border-radius: 3px; }
echo     </style>
echo   </head>
echo   <body>
echo     <div class="container">
echo       <h1>🏭 Sistema de Inventario Inteligente</h1>
echo       <div class="status">
echo         <p>✅ Servidor funcionando en puerto \${PORT}</p>
echo         <p>🗄️ MongoDB: \${mongoose.connection.readyState === 1 ? 'Conectado' : 'Desconectado'}</p>
echo       </div>
echo       <div class="endpoints">
echo         <h3>📡 Endpoints disponibles:</h3>
echo         <ul>
echo           <li>GET <code>/api/health</code> - Estado del sistema</li>
echo           <li>GET <code>/api/test</code> - Prueba de conexión</li>
echo           <li>GET <code>/api/products</code> - Listar productos</li>
echo           <li>POST <code>/api/products</code> - Crear producto</li>
echo           <li>GET <code>/api/products/:id</code> - Obtener producto por ID</li>
echo         </ul>
echo         <p style="margin-top: 20px;">
echo           <strong>Prueba rápida:</strong>
echo           <a href="/api/products">Ver productos</a> | 
echo           <a href="/api/health">Ver estado</a>
echo         </p>
echo       </div>
echo     </div>
echo   </body>
echo   </html>
echo   \`;
echo   res.send(html);
echo });
echo.
echo // Ruta para manejar errores 404
echo app.use((req, res) => {
echo   res.status(404).json({
echo     success: false,
echo     message: 'Ruta no encontrada'
echo   });
echo });
echo.
echo // Iniciar servidor
echo app.listen(PORT, () => {
echo   console.log(\`
echo ╔══════════════════════════════════════════╗
echo ║        🚀 SISTEMA DE INVENTARIO         ║
echo ╠══════════════════════════════════════════╣
echo ║  📍 URL: http://localhost:\${PORT}        ║
echo ║  ⚙️  Modo: \${process.env.NODE_ENV || 'development'}     ║
echo ╚══════════════════════════════════════════╝
echo   \`);
echo   console.log('\n📋 Endpoints CRUD:');
echo   console.log('   • GET  /api/products     - Listar productos');
echo   console.log('   • POST /api/products     - Crear producto');
echo   console.log('   • GET  /api/products/:id - Obtener producto');
echo });
) > src\server.js
echo ✅ Server.js creado

echo.
echo =========================================
echo   ✅ CORRECCIÓN COMPLETADA
echo =========================================
echo.
echo Ejecuta estos comandos:
echo   1. npm run dev
echo   2. Visita http://localhost:5000
echo.
pause