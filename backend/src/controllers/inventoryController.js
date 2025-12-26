const InventoryItem = require('../models/Inventory');

// Controlador para obtener las estadísticas del inventario desde la base de datos
const getInventoryStats = async (req, res) => {
  try {
    const stats = await InventoryItem.aggregate([
      {
        $group: {
          _id: '$estado', // Agrupar por el campo 'estado'
          value: { $sum: 1 } // Contar el número de documentos en cada grupo
        }
      },
      {
        $project: {
          _id: 0, // Excluir el campo _id por defecto
          name: '$_id', // Renombrar _id a name para que coincida con Recharts
          value: 1 // Incluir el conteo
        }
      }
    ]);

    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las estadísticas', error: error.message });
  }
};

module.exports = {
  getInventoryStats,
};
