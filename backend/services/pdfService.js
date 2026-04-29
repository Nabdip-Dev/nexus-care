const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateInvoice = (invoiceData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];
      
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      
      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('NEXUS CARE', { align: 'center' });
      doc.fontSize(10).font('Helvetica').text('INVOICE', { align: 'center' });
      doc.moveDown();
      doc.lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();
      
      // Invoice Details
      doc.fontSize(10).font('Helvetica');
      doc.text(`Invoice #: ${invoiceData.invoiceNo}`, 50, doc.y);
      doc.text(`Date: ${invoiceData.date}`, 400, doc.y - 12);
      doc.text(`Patient: ${invoiceData.patientName}`, 50, doc.y);
      doc.text(`Email: ${invoiceData.patientEmail}`, 50, doc.y + 15);
      
      doc.moveDown(2);
      
      // Items Table
      const tableTop = doc.y;
      doc.font('Helvetica-Bold');
      doc.text('Description', 50, tableTop);
      doc.text('Quantity', 300, tableTop);
      doc.text('Unit Price', 400, tableTop);
      doc.text('Total', 480, tableTop);
      
      doc.lineWidth(0.5).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
      
      let y = tableTop + 25;
      let subtotal = 0;
      
      invoiceData.items.forEach((item) => {
        const total = item.quantity * item.price;
        subtotal += total;
        
        doc.font('Helvetica');
        doc.text(item.name, 50, y);
        doc.text(item.quantity.toString(), 300, y);
        doc.text(`$${item.price.toFixed(2)}`, 400, y);
        doc.text(`$${total.toFixed(2)}`, 480, y);
        y += 20;
      });
      
      doc.lineWidth(0.5).moveTo(50, y).lineTo(550, y).stroke();
      y += 10;
      
      // Totals
      const tax = subtotal * 0.1;
      const total = subtotal + tax;
      
      doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 400, y);
      doc.text(`Tax (10%): $${tax.toFixed(2)}`, 400, y + 15);
      doc.font('Helvetica-Bold').text(`Total: $${total.toFixed(2)}`, 400, y + 30);
      
      // Footer
      doc.moveDown(3);
      doc.fontSize(8).font('Helvetica');
      doc.text('Thank you for choosing Nexus Care', { align: 'center' });
      doc.text('For any queries, contact support@nexuscare.com', { align: 'center' });
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

const generateMedicalCertificate = (certificateData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];
      
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      
      doc.fontSize(20).font('Helvetica-Bold').text('MEDICAL CERTIFICATE', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).font('Helvetica');
      doc.text(`This is to certify that ${certificateData.patientName} is under my medical care.`, { align: 'center' });
      doc.moveDown();
      doc.text(`Diagnosis: ${certificateData.diagnosis}`, { align: 'center' });
      doc.text(`Recommended leave from ${certificateData.startDate} to ${certificateData.endDate}`, { align: 'center' });
      doc.moveDown(2);
      doc.text(`Dr. ${certificateData.doctorName}`, { align: 'center' });
      doc.text(certificateData.doctorSpecialization, { align: 'center' });
      doc.text(`License No: ${certificateData.licenseNo}`, { align: 'center' });
      doc.text(`Date: ${certificateData.date}`, { align: 'center' });
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateInvoice,
  generateMedicalCertificate
};