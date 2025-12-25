const express = require('express'); 
const mongoose = require('mongoose'); 
require('dotenv').config(); 
 
const app = express(); 
const PORT = 5000; 
 
app.use(express.json()); 
 
console.log('Conectando a MongoDB Atlas...'); 
mongoose.connect(process.env.MONGODB_URI) 
  .then(function() { 
    console.log('? MongoDB Atlas conectado!'); 
  }) 
  .catch(function(err) { 
    console.log('? Error MongoDB:', err.message); 
  }); 
 
app.get('/', function(req, res) { 
}); 
 
app.get('/api/health', function(req, res) { 
  res.json({ status: 'OK', message: 'Sistema funcionando' }); 
}); 
 
app.listen(PORT, function() { 
  console.log('?? Servidor listo en http://localhost:' + PORT); 
}); 
