const Product = require('../models/Product');

// @desc    Obtener todos los productos
// @route   GET /api/products
// @access  Público
exports.getProducts = async (req, res) => {
  try {
    const { category, search } = req.query;
    
    let query = {};
    
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } }
      ];
    }
    
    const products = await Product.find(query).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener productos',
      error: error.message
    });
  }
};

// @desc    Crear un nuevo producto
// @route   POST /api/products
// @access  Público (luego será privado)
exports.createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    
    res.status(201).json({
      success: true,
      message: '✅ Producto creado exitosamente',
      data: product
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: '❌ El SKU ya existe'
      });
    }
    
    res.status(400).json({
      success: false,
      message: 'Error al crear producto',
      error: error.message
    });
  }
};

// @desc    Obtener un producto por ID
// @route   GET /api/products/:id
// @access  Público
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '❌ Producto no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener producto',
      error: error.message
    });
  }
};

// @desc    Actualizar un producto
// @route   PUT /api/products/:id
// @access  Público (luego será privado)
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '❌ Producto no encontrado'
      });
    }
    
    res.json({
      success: true,
      message: '✅ Producto actualizado exitosamente',
      data: product
    });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(400).json({
      success: false,
      message: 'Error al actualizar producto',
      error: error.message
    });
  }
};

// @desc    Eliminar un producto
// @route   DELETE /api/products/:id
// @access  Público (luego será privado)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '❌ Producto no encontrado'
      });
    }
    
    // Marcar como inactivo en lugar de eliminar
    product.status = 'inactive';
    await product.save();
    
    res.json({
      success: true,
      message: '✅ Producto marcado como inactivo'
    });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar producto',
      error: error.message
    });
  }
};

// @desc    Actualizar stock de un producto
// @route   PATCH /api/products/:id/stock
// @access  Público (luego será privado)
exports.updateStock = async (req, res) => {
  try {
    const { quantity, type } = req.body;
    
    if (!quantity || !['in', 'out'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Se requieren cantidad y tipo (in/out) válidos'
      });
    }
    
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: '❌ Producto no encontrado'
      });
    }
    
    if (type === 'out' && product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `❌ Stock insuficiente. Disponible: ${product.stock}`,
        currentStock: product.stock
      });
    }
    
    // Actualizar stock
    if (type === 'in') {
      product.stock += quantity;
    } else {
      product.stock -= quantity;
    }
    
    product.lastRestocked = Date.now();
    await product.save();
    
    res.json({
      success: true,
      message: `✅ Stock ${type === 'in' ? 'aumentado' : 'disminuido'} exitosamente`,
      data: product
    });
  } catch (error) {
    console.error('Error al actualizar stock:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar stock',
      error: error.message
    });
  }
};

// @desc    Obtener productos con bajo stock
// @route   GET /api/products/low-stock
// @access  Público
exports.getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      status: 'active',
      stock: { $lte: 10 } // Stock menor o igual a 10
    }).sort({ stock: 1 });
    
    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Error al obtener productos con bajo stock:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener productos con bajo stock',
      error: error.message
    });
  }
};

// @desc    Obtener análisis de inventario
// @route   GET /api/products/analysis
// @access  Público
exports.getInventoryAnalysis = async (req, res) => {
  try {
    const products = await Product.find({ status: 'active' });
    
    const analysis = {
      totalProducts: products.length,
      totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
      lowStockCount: products.filter(p => p.stock <= p.minStock).length,
      categories: {}
    };
    
    // Agrupar por categoría
    products.forEach(product => {
      if (!analysis.categories[product.category]) {
        analysis.categories[product.category] = {
          count: 0,
          totalValue: 0,
          lowStock: 0
        };
      }
      
      analysis.categories[product.category].count++;
      analysis.categories[product.category].totalValue += product.price * product.stock;
      
      if (product.stock <= product.minStock) {
        analysis.categories[product.category].lowStock++;
      }
    });
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Error en análisis de inventario:', error);
    res.status(500).json({
      success: false,
      message: 'Error en análisis de inventario',
      error: error.message
    });
  }
};