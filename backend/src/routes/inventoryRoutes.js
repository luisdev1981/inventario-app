const express = require('express');
const router = express.Router();
const { getInventoryStats } = require('../controllers/inventoryController');

// GET /api/inventory/stats - Obtener estadísticas de inventario
router.get('/stats', getInventoryStats);

// --- Rutas Placeholder (sin controlador por ahora) ---
router.get('/', (req, res) => res.json({ msg: "Obtener todos los artículos" }));
router.post('/', (req, res) => res.json({ msg: "Crear un nuevo artículo" }));
router.patch('/:id', (req, res) => res.json({ msg: `Actualizar artículo con ID ${req.params.id}` }));
router.delete('/:id', (req, res) => res.json({ msg: `Eliminar artículo con ID ${req.params.id}` }));

module.exports = router;
