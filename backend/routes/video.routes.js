const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Appointment = require('../models/Appointment');

// Generate unique room ID
const generateRoomId = () => {
  return 'room_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

// Create video consultation room
router.post('/create-room', protect, async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const roomId = generateRoomId();
    
    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { 
        meetingLink: roomId,
        status: 'confirmed'
      },
      { new: true }
    );
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    res.json({ 
      roomId, 
      appointmentId,
      link: `/video/${roomId}`,
      expiresAt: new Date(Date.now() + 3600000) // 1 hour expiry
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get room details
router.get('/room/:roomId', protect, async (req, res) => {
  try {
    const { roomId } = req.params;
    
    const appointment = await Appointment.findOne({ meetingLink: roomId })
      .populate('patientId', 'name email')
      .populate('doctorId', 'name email specialization');
    
    if (!appointment) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    // Check if user is authorized (either doctor or patient)
    if (appointment.patientId._id.toString() !== req.user.id && 
        appointment.doctorId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json({
      roomId,
      appointmentId: appointment._id,
      patient: appointment.patientId,
      doctor: appointment.doctorId,
      status: appointment.status,
      scheduledTime: appointment.timeSlot
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// End video consultation
router.post('/end-call', protect, async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { status: 'completed' },
      { new: true }
    );
    
    res.json({ message: 'Call ended successfully', appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;