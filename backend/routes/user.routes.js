const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');

router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -otp');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/me', protect, async (req, res) => {
  try {
    const { name, phone, profileImage } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, profileImage },
      { new: true }
    ).select('-password -otp');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/doctors', async (req, res) => {
  try {
    const { specialization, page = 1, limit = 10 } = req.query;
    const query = { isApproved: true };
    if (specialization) query.specialization = specialization;
    
    const doctors = await DoctorProfile.find(query)
      .populate('userId', 'name email profileImage phone')
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await DoctorProfile.countDocuments(query);
    
    res.json({
      doctors,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/doctors/:id', async (req, res) => {
  try {
    const doctor = await DoctorProfile.findOne({ userId: req.params.id })
      .populate('userId', 'name email profileImage phone');
    
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/doctors/:id/slots', async (req, res) => {
  try {
    const doctor = await DoctorProfile.findOne({ userId: req.params.id });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    const slots = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      const booked = await Appointment.find({
        doctorId: req.params.id,
        date: { $gte: new Date(dateStr), $lt: new Date(new Date(dateStr).setDate(new Date(dateStr).getDate() + 1)) },
        status: { $ne: 'cancelled' }
      });
      
      const bookedTimes = booked.map(b => b.timeSlot?.start);
      const available = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00']
        .filter(time => !bookedTimes.includes(time));
      
      slots.push({ date: dateStr, availableSlots: available });
    }
    
    res.json(slots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;