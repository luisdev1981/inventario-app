const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

console.log('Intentando conectar a MongoDB Atlas...');
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('? MongoDB Atlas conectado exitosamente!');
  })
  .catch((err) => {
    console.error('? Error al conectar a MongoDB:', err.message);
  });

const inventoryRoutes = require('./routes/inventoryRoutes');
app.use('/api/inventory', inventoryRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Sistema funcionando' });
});

app.listen(PORT, () => {
  console.log(`?? Servidor listo en http://localhost:${PORT}`);
});
