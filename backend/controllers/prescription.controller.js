const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const PDFDocument = require('pdfkit');
const { uploadToCloudinary } = require('../services/cloudinaryService');
const { sendEmail } = require('../services/emailService');

const createPrescription = async (req, res) => {
  try {
    const { patientId, doctorId, appointmentId, medicines, diagnosis, notes, followUpDate } = req.body;
    
    const prescription = await Prescription.create({
      patientId,
      doctorId,
      appointmentId,
      medicines,
      diagnosis,
      notes,
      followUpDate
    });
    
    // Update appointment with prescription ID
    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, { 
        prescriptionId: prescription._id,
        status: 'completed'
      });
    }
    
    // Generate PDF
    const pdfBuffer = await generatePrescriptionPDF(prescription);
    const uploadResult = await uploadToCloudinary(pdfBuffer, 'prescriptions');
    prescription.pdfUrl = uploadResult.secure_url;
    await prescription.save();
    
    // Send email to patient
    const patient = await User.findById(patientId);
    const doctor = await User.findById(doctorId);
    
    if (patient && patient.email) {
      await sendEmail(patient.email, 'New Prescription from ' + doctor.name, 
        `Your prescription is ready. Please log in to view and download it.`);
    }
    
    res.status(201).json(prescription);
  } catch (error) {
    console.error('Prescription error:', error);
    res.status(500).json({ message: error.message });
  }
};

const generatePrescriptionPDF = (prescription) => {
  return new Promise(async (resolve, reject) => {
    try {
      const patient = await User.findById(prescription.patientId);
      const doctor = await User.findById(prescription.doctorId);
      
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];
      
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      
      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('NEXUS CARE', { align: 'center' });
      doc.fontSize(10).font('Helvetica').text('Your Health, Our Priority', { align: 'center' });
      doc.moveDown();
      doc.lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();
      
      // Prescription title
      doc.fontSize(16).font('Helvetica-Bold').text('MEDICAL PRESCRIPTION', { align: 'center' });
      doc.moveDown();
      
      // Patient & Doctor Info
      doc.fontSize(10).font('Helvetica-Bold').text('Patient Information:', { continued: true });
      doc.font('Helvetica').text(` Name: ${patient.name}`);
      doc.text(` Date: ${new Date(prescription.createdAt).toLocaleDateString()}`);
      doc.moveDown();
      
      doc.font('Helvetica-Bold').text('Doctor Information:', { continued: true });
      doc.font('Helvetica').text(` Dr. ${doctor.name}`);
      doc.text(` Specialization: ${prescription.doctorSpecialization || 'General Medicine'}`);
      doc.moveDown();
      
      // Diagnosis
      doc.fontSize(12).font('Helvetica-Bold').text('Diagnosis:');
      doc.fontSize(10).font('Helvetica').text(prescription.diagnosis);
      doc.moveDown();
      
      // Medicines Table
      doc.fontSize(12).font('Helvetica-Bold').text('Medicines Prescribed:');
      doc.moveDown(0.5);
      
      // Table Header
      const tableTop = doc.y;
      doc.fontSize(9).font('Helvetica-Bold');
      doc.text('Medicine', 50, tableTop);
      doc.text('Dosage', 200, tableTop);
      doc.text('Frequency', 300, tableTop);
      doc.text('Duration', 400, tableTop);
      doc.text('Instructions', 470, tableTop);
      
      doc.lineWidth(0.5).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
      
      let y = tableTop + 25;
      prescription.medicines.forEach((med, index) => {
        if (y > 700) {
          doc.addPage();
          y = 50;
        }
        
        doc.font('Helvetica');
        doc.text(med.name, 50, y);
        doc.text(med.dosage || '-', 200, y);
        doc.text(med.frequency || '-', 300, y);
        doc.text(med.duration || '-', 400, y);
        doc.text(med.instructions || '-', 470, y, { width: 80 });
        y += 20;
      });
      
      doc.moveDown();
      
      // Notes
      if (prescription.notes) {
        doc.fontSize(10).font('Helvetica-Bold').text('Additional Notes:');
        doc.fontSize(9).font('Helvetica').text(prescription.notes);
        doc.moveDown();
      }
      
      // Follow-up
      if (prescription.followUpDate) {
        doc.fontSize(10).font('Helvetica-Bold').text(`Follow-up Date: ${new Date(prescription.followUpDate).toLocaleDateString()}`);
      }
      
      // Footer
      doc.moveDown(2);
      doc.fontSize(8).font('Helvetica').text('This is a computer-generated prescription. No signature required.', { align: 'center' });
      doc.text('Nexus Care Health Platform - www.nexuscare.com', { align: 'center' });
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

const getPatientPrescriptions = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const prescriptions = await Prescription.find({ patientId })
      .populate('doctorId', 'name specialization')
      .populate('appointmentId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Prescription.countDocuments({ patientId });
    
    res.json({
      prescriptions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPrescriptionById = async (req, res) => {
  try {
    const { id } = req.params;
    const prescription = await Prescription.findById(id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization email');
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPrescription,
  getPatientPrescriptions,
  getPrescriptionById
};