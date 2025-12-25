const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre es requerido'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'La descripción es requerida']
  },
  sku: {
    type: String,
    required: [true, 'El SKU es requerido'],
    unique: true,
    uppercase: true
  },
  category: {
    type: String,
    required: [true, 'La categoría es requerida'],
    enum: ['Electrónica', 'Ropa', 'Alimentos', 'Bebidas', 'Hogar', 'Oficina', 'Herramientas', 'Otros']
  },
  price: {
    type: Number,
    required: [true, 'El precio es requerido'],
    min: [0, 'El precio no puede ser negativo']
  },
  cost: {
    type: Number,
    required: [true, 'El costo es requerido'],
    min: [0, 'El costo no puede ser negativo'],
    default: 0
  },
  stock: {
    type: Number,
    required: [true, 'El stock es requerido'],
    min: [0, 'El stock no puede ser negativo'],
    default: 0
  },
  minStock: {
    type: Number,
    required: [true, 'El stock mínimo es requerido'],
    min: [0, 'El stock mínimo no puede ser negativo'],
    default: 10
  },
  supplier: {
    type: String,
    required: [true, 'El proveedor es requerido']
  },
  location: {
    type: String,
    default: 'Almacén Principal'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'discontinued', 'out_of_stock'],
    default: 'active'
  },
  lastRestocked: {
    type: Date,
    default: Date.now
  },
  reorderPoint: {
    type: Number,
    min: [0, 'El punto de reorden no puede ser negativo'],
    default: function() {
      return this.minStock * 1.5;
    }
  }
}, {
  timestamps: true
});

// Índices para mejorar búsquedas
productSchema.index({ sku: 1 });
productSchema.index({ category: 1 });
productSchema.index({ status: 1 });

// Campo virtual para valor total en inventario
productSchema.virtual('totalValue').get(function() {
  return this.price * this.stock;
});

// Generar SKU automático si no se proporciona
productSchema.pre('save', function(next) {
  if (!this.sku) {
    const prefix = this.category.substring(0, 3).toUpperCase();
    const random = Math.floor(1000 + Math.random() * 9000);
    this.sku = `${prefix}-${random}`;
  }
  this.sku = this.sku.toUpperCase();
  next();
});

const Product = mongoose.model('Product', productSchema);
module.exports = Product;