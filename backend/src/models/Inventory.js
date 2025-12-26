const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  nombreEquipo: {
    type: String,
    required: true,
    trim: true
  },
  numeroSerie: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  categoria: {
    type: String,
    required: true,
    enum: ['Laptop', 'Periférico', 'Redes', 'Servidor', 'Otro']
  },
  estado: {
    type: String,
    required: true,
    enum: ['Repuestos nuevos', 'Equipos dañados', 'Equipos reparados', 'Equipos en uso', 'En garantía', 'De baja']
  },
  fechaIngreso: {
    type: Date,
    default: Date.now
  },
  usuarioAsignado: {
    type: String,
    trim: true
  },
  notasTecnicas: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

const InventoryItem = mongoose.model('InventoryItem', inventorySchema);

module.exports = InventoryItem;
