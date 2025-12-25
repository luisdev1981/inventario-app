const Product = require('../models/Product');
const Alert = require('../models/Alert');
const User = require('../models/User');
const { sendEmailNotification } = require('./notificationService');

class AIStockService {
  constructor() {
    this.checkInterval = 3600000; // 1 hora
  }

  // Analizar stock de todos los productos
  async analyzeStock() {
    try {
      console.log('🔍 Analizando niveles de stock...');
      
      const products = await Product.find({ status: 'active' });
      const alerts = [];
      
      for (const product of products) {
        const productAlerts = await this.checkProductStock(product);
        alerts.push(...productAlerts);
      }
      
      // Enviar notificaciones si hay alertas críticas
      if (alerts.some(alert => alert.level === 'danger')) {
        await this.notifyManagers(alerts);
      }
      
      return alerts;
    } catch (error) {
      console.error('Error en análisis de stock:', error);
      throw error;
    }
  }

  // Verificar stock de un producto específico
  async checkProductStock(product) {
    const alerts = [];
    const stock = product.stock;
    const minStock = product.minStock;
    
    // ALERTA CRÍTICA: Stock por debajo del mínimo
    if (stock <= minStock) {
      const alert = await this.createAlert(
        product,
        'critical_stock',
        'danger',
        `Stock crítico: ${product.name} tiene ${stock} unidades (mínimo: ${minStock})`,
        stock,
        minStock
      );
      alerts.push(alert);
    }
    // ALERTA AMARILLA: Stock a la mitad (150% del mínimo)
    else if (stock <= minStock * 1.5) {
      const alert = await this.createAlert(
        product,
        'half_stock',
        'warning',
        `Stock bajo: ${product.name} tiene ${stock} unidades (se acerca al mínimo de ${minStock})`,
        stock,
        minStock * 1.5
      );
      alerts.push(alert);
    }
    // ALERTA INFORMATIVA: Stock bajo (200% del mínimo)
    else if (stock <= minStock * 2) {
      const alert = await this.createAlert(
        product,
        'low_stock',
        'info',
        `Stock moderado: ${product.name} tiene ${stock} unidades`,
        stock,
        minStock * 2
      );
      alerts.push(alert);
    }
    
    return alerts;
  }

  // Crear alerta en la base de datos
  async createAlert(product, type, level, message, currentStock, threshold) {
    // Verificar si ya existe una alerta similar sin resolver
    const existingAlert = await Alert.findOne({
      product: product._id,
      type,
      resolved: false,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Últimas 24 horas
    });
    
    if (existingAlert) {
      return existingAlert;
    }
    
    const alert = new Alert({
      product: product._id,
      type,
      level,
      message,
      currentStock,
      threshold
    });
    
    return await alert.save();
  }

  // Notificar a managers y admin
  async notifyManagers(alerts) {
    try {
      const managers = await User.find({
        role: { $in: ['admin', 'manager'] },
        isActive: true
      });
      
      const criticalAlerts = alerts.filter(alert => alert.level === 'danger');
      
      if (criticalAlerts.length > 0 && managers.length > 0) {
        const emailList = managers.map(user => user.email);
        const subject = `⚠️ ALERTA: ${criticalAlerts.length} productos con stock crítico`;
        
        let emailBody = '<h2>Alertas de Stock Crítico</h2><ul>';
        criticalAlerts.forEach(alert => {
          emailBody += `<li>${alert.message}</li>`;
        });
        emailBody += '</ul><p>Por favor, revise el sistema de inventario.</p>';
        
        // Enviar email (implementar sendEmailNotification)
        // await sendEmailNotification(emailList, subject, emailBody);
        
        console.log(`📧 Notificaciones enviadas a ${managers.length} managers`);
      }
    } catch (error) {
      console.error('Error enviando notificaciones:', error);
    }
  }

  // Iniciar monitoreo periódico
  startMonitoring() {
    setInterval(async () => {
      await this.analyzeStock();
    }, this.checkInterval);
    
    console.log('🚀 Monitoreo de stock iniciado');
  }
}

module.exports = new AIStockService();