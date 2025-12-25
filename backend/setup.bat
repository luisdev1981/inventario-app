@echo off
echo 🔧 Configurando proyecto de inventario...

cd C:\Users\admin\smart-inventory-system\backend

echo Creando carpetas...
mkdir src\models 2>nul
mkdir src\controllers 2>nul
mkdir src\routes 2>nul
mkdir src\config 2>nul

echo Creando archivos...

REM Crear database.js
echo const mongoose = require('mongoose');> src\config\database.js
echo.>> src\config\database.js
echo const connectDB = async () => {>> src\config\database.js
echo   try {>> src\config\database.js
echo     console.log('🔄 Conectando a MongoDB Atlas...');>> src\config\database.js
echo.>> src\config\database.js
echo     await mongoose.connect(process.env.MONGODB_URI);>> src\config\database.js
echo.>> src\config\database.js
echo     console.log('✅ MongoDB Atlas conectado exitosamente!');>> src\config\database.js
echo     console.log(`📊 Base de datos: ${mongoose.connection.name}`);>> src\config\database.js
echo.>> src\config\database.js
echo     return mongoose.connection;>> src\config\database.js
echo   } catch (error) {>> src\config\database.js
echo     console.error('❌ Error de conexión a MongoDB:', error.message);>> src\config\database.js
echo     process.exit(1);>> src\config\database.js
echo   }>> src\config\database.js
echo };>> src\config\database.js
echo.>> src\config\database.js
echo module.exports = connectDB;>> src\config\database.js

echo ✅ Estructura creada!
echo.
echo 📋 Siguientes pasos:
echo 1. npm run dev
echo 2. Visita http://localhost:5000
echo.
pause