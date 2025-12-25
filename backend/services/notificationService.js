const nodemailer = require('nodemailer');

class NotificationService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendEmail(to, subject, html) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: Array.isArray(to) ? to.join(',') : to,
        subject,
        html
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`📧 Email enviado a: ${to}`);
    } catch (error) {
      console.error('Error enviando email:', error);
    }
  }

  async sendStockAlert(products, alertType) {
    const subject = alertType === 'critical' 
      ? '⚠️ ALERTA CRÍTICA DE STOCK'
      : '📉 Stock bajo en productos';
    
    let html = `<h2>${subject}</h2>`;
    html += '<ul>';
    
    products.forEach(product => {
      html += `<li>
        <strong>${product.name}</strong> (SKU: ${product.sku})<br/>
        Stock actual: ${product.stock} | Mínimo: ${product.minStock}<br/>
        Categoría: ${product.category}
      </li>`;
    });
    
    html += '</ul>';
    
    return this.sendEmail('manager@empresa.com', subject, html);
  }
}

module.exports = new NotificationService();