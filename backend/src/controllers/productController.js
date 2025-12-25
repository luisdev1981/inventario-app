const Product = require('../models/Product'); 
  const products = await Product.find(); 
  res.json(products); 
}; 
