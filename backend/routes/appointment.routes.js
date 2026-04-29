const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Appointment = require('../models/Appointment');

router.use(protect);

router.post('/', authorize('patient', 'receptionist'), async (req, res) => {
  try {
    const { doctorId, date, timeSlot, type, symptoms } = req.body;
    const patientId = req.user.role === 'patient' ? req.user.id : req.body.patientId;
    
    const existing = await Appointment.findOne({
      doctorId,
      date: new Date(date),
      'timeSlot.start': timeSlot.start,
      status: { $nin: ['cancelled'] }
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Slot already booked' });
    }
    
    const appointment = await Appointment.create({
      patientId,
      doctorId,
      date: new Date(date),
      timeSlot,
      type,
      symptoms,
      status: 'confirmed'
    });
    
    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/patient', authorize('patient'), async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { patientId: req.user.id };
    if (status && status !== 'all') query.status = status;
    
    const appointments = await Appointment.find(query)
      .populate('doctorId', 'name specialization profileImage')
      .populate('prescriptionId')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Appointment.countDocuments(query);
    
    res.json({ appointments, totalPages: Math.ceil(total / limit), currentPage: page, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/doctor', authorize('doctor'), async (req, res) => {
  try {
    const { date, status } = req.query;
    const query = { doctorId: req.user.id };
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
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
});

router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;