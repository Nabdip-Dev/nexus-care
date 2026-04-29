const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Prescription = require('../models/Prescription');
const PDFDocument = require('pdfkit');

router.use(protect);

router.post('/', async (req, res) => {
  try {
    const { patientId, doctorId, appointmentId, medicines, diagnosis, notes, followUpDate } = req.body;
    
    const prescription = await Prescription.create({
      patientId,
      doctorId: doctorId || req.user.id,
      appointmentId,
      medicines,
      diagnosis,
      notes,
      followUpDate
    });
    
    res.status(201).json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') {
      query.patientId = req.user.id;
    } else if (req.user.role === 'doctor') {
      query.doctorId = req.user.id;
    }
    
    const prescriptions = await Prescription.find(query)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization')
      .sort({ createdAt: -1 });
    
    res.json({ prescriptions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization');
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/generate-pdf', async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId')
      .populate('doctorId');
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    const doc = new PDFDocument({ margin: 50 });
    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=prescription_${prescription._id}.pdf`);
      res.send(pdfData);
    });
    
    // Header
    doc.fontSize(20).font('Helvetica-Bold').text('NEXUS CARE', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('Your Health, Our Priority', { align: 'center' });
    doc.moveDown();
    doc.lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();
    
    doc.fontSize(16).font('Helvetica-Bold').text('MEDICAL PRESCRIPTION', { align: 'center' });
    doc.moveDown();
    
    // Patient & Doctor Info
    doc.fontSize(10).font('Helvetica-Bold').text('Patient Information:', { continued: true });
    doc.font('Helvetica').text(` Name: ${prescription.patientId.name}`);
    doc.text(` Date: ${new Date(prescription.createdAt).toLocaleDateString()}`);
    doc.moveDown();
    
    doc.font('Helvetica-Bold').text('Doctor Information:', { continued: true });
    doc.font('Helvetica').text(` Dr. ${prescription.doctorId.name}`);
    doc.moveDown();
    
    // Diagnosis
    doc.fontSize(12).font('Helvetica-Bold').text('Diagnosis:');
    doc.fontSize(10).font('Helvetica').text(prescription.diagnosis);
    doc.moveDown();
    
    // Medicines Table
    doc.fontSize(12).font('Helvetica-Bold').text('Medicines Prescribed:');
    doc.moveDown(0.5);
    
    const tableTop = doc.y;
    doc.fontSize(9).font('Helvetica-Bold');
    doc.text('Medicine', 50, tableTop);
    doc.text('Dosage', 200, tableTop);
    doc.text('Frequency', 300, tableTop);
    doc.text('Duration', 400, tableTop);
    
    doc.lineWidth(0.5).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
    
    let y = tableTop + 25;
    prescription.medicines.forEach((med) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
      doc.font('Helvetica');
      doc.text(med.name, 50, y);
      doc.text(med.dosage || '-', 200, y);
      doc.text(med.frequency || '-', 300, y);
      doc.text(med.duration || '-', 400, y);
      y += 20;
    });
    
    doc.moveDown();
    if (prescription.notes) {
      doc.fontSize(10).font('Helvetica-Bold').text('Additional Notes:');
      doc.fontSize(9).font('Helvetica').text(prescription.notes);
    }
    
    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/download', async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId')
      .populate('doctorId');
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=prescription_${prescription._id}.pdf`);
    doc.pipe(res);
    
    // Similar PDF generation as above
    doc.fontSize(20).font('Helvetica-Bold').text('NEXUS CARE', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('Your Health, Our Priority', { align: 'center' });
    doc.moveDown();
    doc.lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();
    doc.fontSize(16).font('Helvetica-Bold').text('MEDICAL PRESCRIPTION', { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(10).font('Helvetica-Bold').text('Patient:', { continued: true });
    doc.font('Helvetica').text(` ${prescription.patientId.name}`);
    doc.text(`Date: ${new Date(prescription.createdAt).toLocaleDateString()}`);
    doc.moveDown();
    doc.font('Helvetica-Bold').text('Doctor:', { continued: true });
    doc.font('Helvetica').text(` Dr. ${prescription.doctorId.name}`);
    doc.moveDown();
    doc.fontSize(12).font('Helvetica-Bold').text('Diagnosis:');
    doc.fontSize(10).font('Helvetica').text(prescription.diagnosis);
    doc.moveDown();
    doc.fontSize(12).font('Helvetica-Bold').text('Medicines:');
    doc.moveDown(0.5);
    
    prescription.medicines.forEach((med, i) => {
      doc.fontSize(9).font('Helvetica');
      doc.text(`${i + 1}. ${med.name} - ${med.dosage || ''} - ${med.frequency || ''} - ${med.duration || ''}`, 50, doc.y);
      if (med.instructions) {
        doc.text(`   Instructions: ${med.instructions}`, 70, doc.y);
      }
      doc.moveDown(0.5);
    });
    
    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;