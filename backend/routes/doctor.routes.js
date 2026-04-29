const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const DoctorProfile = require('../models/DoctorProfile');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

router.use(protect, authorize('doctor'));

router.get('/stats', async (req, res) => {
  try {
    const doctorId = req.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const [todayPatients, totalPatients, completedToday] = await Promise.all([
      Appointment.countDocuments({ doctorId, date: { $gte: today, $lt: tomorrow }, status: 'confirmed' }),
      Appointment.distinct('patientId', { doctorId }),
      Appointment.countDocuments({ doctorId, date: { $gte: today, $lt: tomorrow }, status: 'completed' })
    ]);
    
    res.json({
      todayPatients,
      totalPatients: totalPatients.length,
      completedToday
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/patients', async (req, res) => {
  try {
    const doctorId = req.user.id;
    const patients = await Appointment.find({ doctorId })
      .populate('patientId', 'name email phone profileImage')
      .distinct('patientId');
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/schedule', async (req, res) => {
  try {
    const doctorProfile = await DoctorProfile.findOne({ userId: req.user.id });
    res.json(doctorProfile?.availableSlots || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/schedule', async (req, res) => {
  try {
    const { availableSlots } = req.body;
    const doctorProfile = await DoctorProfile.findOneAndUpdate(
      { userId: req.user.id },
      { availableSlots },
      { new: true, upsert: true }
    );
    res.json(doctorProfile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/specializations', async (req, res) => {
  try {
    const specializations = await DoctorProfile.distinct('specialization');
    res.json(specializations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;