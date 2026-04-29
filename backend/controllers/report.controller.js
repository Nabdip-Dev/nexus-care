const Report = require('../models/Report');
const User = require('../models/User');
const { uploadToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');
const { sendEmail } = require('../services/emailService');

const uploadReport = async (req, res) => {
  try {
    const { patientId, title, type, reportDate, values } = req.body;
    const doctorId = req.user.id;
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // Upload to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer, 'reports');
    
    // Check for abnormal values
    let isAbnormal = false;
    let abnormalParameters = [];
    
    if (values && Array.isArray(values)) {
      values.forEach(value => {
        if (value.isAbnormal) {
          isAbnormal = true;
          abnormalParameters.push(value.parameter);
        }
      });
    }
    
    const report = await Report.create({
      patientId,
      doctorId,
      title,
      type,
      fileUrl: result.secure_url,
      filePublicId: result.public_id,
      reportDate: reportDate || new Date(),
      values: values || [],
      isAbnormal,
      summary: isAbnormal ? `Abnormal values detected in: ${abnormalParameters.join(', ')}` : 'All values within normal range'
    });
    
    // Send notification to patient
    const patient = await User.findById(patientId);
    if (patient && patient.email) {
      await sendEmail(patient.email, 'New Medical Report Available', 
        `A new report "${title}" has been added to your account. Please log in to view it.`);
    }
    
    res.status(201).json(report);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: error.message });
  }
};

const getPatientReports = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { page = 1, limit = 10, type } = req.query;
    
    let query = { patientId };
    if (type) query.type = type;
    
    const reports = await Report.find(query)
      .populate('doctorId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Report.countDocuments(query);
    
    res.json({
      reports,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getReportById = async (req, res) => {
  try {
    const { id } = req.params;
    const report = await Report.findById(id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization');
    
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const analyzeReport = async (req, res) => {
  try {
    const { id } = req.params;
    const report = await Report.findById(id);
    
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    
    // AI-based analysis of report values
    const analysis = {
      summary: report.summary,
      abnormalCount: report.values.filter(v => v.isAbnormal).length,
      recommendations: [],
      followUpRequired: report.isAbnormal,
      detailedAnalysis: []
    };
    
    for (const value of report.values) {
      if (value.isAbnormal) {
        let recommendation = '';
        if (value.parameter.toLowerCase().includes('blood')) {
          recommendation = 'Consult with hematologist for further evaluation';
        } else if (value.parameter.toLowerCase().includes('sugar')) {
          recommendation = 'Monitor blood sugar levels and consult endocrinologist';
        } else if (value.parameter.toLowerCase().includes('pressure')) {
          recommendation = 'Regular blood pressure monitoring recommended';
        } else {
          recommendation = 'Further investigation recommended';
        }
        
        analysis.recommendations.push({
          parameter: value.parameter,
          value: value.value,
          normalRange: value.normalRange,
          recommendation
        });
      }
    }
    
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;
    const report = await Report.findById(id);
    
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    
    if (report.filePublicId) {
      await deleteFromCloudinary(report.filePublicId);
    }
    
    await report.deleteOne();
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadReport,
  getPatientReports,
  getReportById,
  analyzeReport,
  deleteReport
};