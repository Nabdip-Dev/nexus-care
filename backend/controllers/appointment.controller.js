const Appointment = require('../models/Appointment');
const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');
const { sendAppointmentConfirmation } = require('../services/emailService');
const { io } = require('../../server');

const createAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, type, symptoms } = req.body;
    const patientId = req.user.id;
    
    // Check if slot is available
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: new Date(date),
      'timeSlot.start': timeSlot.start,
      status: { $nin: ['cancelled'] }
    });
    
    if (existingAppointment) {
      return res.status(400).json({ message: 'Time slot already booked' });
    }
    
    // Get queue number
    const todayAppointments = await Appointment.countDocuments({
      doctorId,
      date: new Date(date)
    });
    
    const appointment = await Appointment.create({
      patientId,
      doctorId,
      date: new Date(date),
      timeSlot,
      type,
      symptoms,
      queueNumber: todayAppointments + 1,
      status: 'confirmed'
    });
    
    const doctor = await User.findById(doctorId);
    const patient = await User.findById(patientId);
    
    // Send confirmation email
    await sendAppointmentConfirmation(patient.email, {
      doctorName: doctor.name,
      date: new Date(date).toLocaleDateString(),
      time: `${timeSlot.start} - ${timeSlot.end}`,
      type
    });
    
    // Real-time notification
    io.to(doctorId).emit('new-appointment', {
      patientName: patient.name,
      time: timeSlot.start,
      appointmentId: appointment._id
    });
    
    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDoctorAppointments = async (req, res) => {
  try {
    const { date, status } = req.query;
    const doctorId = req.user.id;
    
    let query = { doctorId };
    
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    if (status) query.status = status;
    
    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone profileImage')
      .populate('prescriptionId')
      .sort({ date: 1, 'timeSlot.start': 1 });
    
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('patientId doctorId');
    
    // Send notification
    io.to(appointment.patientId._id.toString()).emit('appointment-update', {
      status,
      appointmentId: id
    });
    
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPatientAppointments = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    
    const appointments = await Appointment.find({ patientId })
      .populate('doctorId', 'name profileImage')
      .populate('prescriptionId')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Appointment.countDocuments({ patientId });
    
    res.json({
      appointments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createAppointment,
  getDoctorAppointments,
  updateAppointmentStatus,
  getPatientAppointments
};