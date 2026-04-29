const Appointment = require('../models/Appointment');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

// Create a new video consultation room
const createRoom = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment ID is required' });
    }
    
    const appointment = await Appointment.findById(appointmentId)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name email');
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Check if user is authorized (doctor or patient)
    if (appointment.doctorId._id.toString() !== req.user.id && 
        appointment.patientId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access to this consultation' });
    }
    
    // Generate unique room ID
    const roomId = uuidv4();
    const meetingLink = `https://nexuscare.com/video/${roomId}`;
    
    appointment.meetingLink = meetingLink;
    appointment.status = 'confirmed';
    await appointment.save();
    
    res.json({
      success: true,
      roomId,
      meetingLink,
      appointmentId: appointment._id,
      doctor: appointment.doctorId,
      patient: appointment.patientId,
      expiresAt: new Date(Date.now() + 3600000) // 1 hour expiry
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get room details
const getRoomDetails = async (req, res) => {
  try {
    const { roomId } = req.params;
    
    if (!roomId) {
      return res.status(400).json({ message: 'Room ID is required' });
    }
    
    const appointment = await Appointment.findOne({ 
      meetingLink: { $regex: roomId, $options: 'i' } 
    })
      .populate('patientId', 'name email profileImage phone')
      .populate('doctorId', 'name email specialization profileImage phone');
    
    if (!appointment) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    // Check authorization
    if (appointment.doctorId._id.toString() !== req.user.id && 
        appointment.patientId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }
    
    // Check if call time has passed (optional)
    const appointmentTime = new Date(appointment.date);
    const now = new Date();
    const timeDiff = (appointmentTime - now) / (1000 * 60); // minutes difference
    
    res.json({
      success: true,
      roomId,
      appointmentId: appointment._id,
      patient: appointment.patientId,
      doctor: appointment.doctorId,
      scheduledTime: {
        date: appointment.date,
        start: appointment.timeSlot?.start,
        end: appointment.timeSlot?.end
      },
      status: appointment.status,
      meetingLink: appointment.meetingLink,
      canJoin: appointment.status === 'confirmed' && timeDiff <= 30, // Can join 30 mins before
      isExpired: timeDiff > 60 // Expires after 60 mins
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ message: error.message });
  }
};

// End video consultation
const endCall = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment ID is required' });
    }
    
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Only doctor can end the call (or optionally patient)
    if (appointment.doctorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the doctor can end the consultation' });
    }
    
    appointment.status = 'completed';
    await appointment.save();
    
    res.json({ 
      success: true, 
      message: 'Consultation ended successfully',
      appointment 
    });
  } catch (error) {
    console.error('End call error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Generate token for WebRTC authentication
const generateToken = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment ID is required' });
    }
    
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Check if user is authorized
    if (appointment.doctorId.toString() !== req.user.id && 
        appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Generate temporary token for video call
    const videoToken = jwt.sign(
      { 
        appointmentId: appointment._id,
        userId: req.user.id,
        role: req.user.role,
        roomId: appointment.meetingLink?.split('/').pop()
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    
    res.json({ 
      success: true,
      token: videoToken,
      expiresIn: 3600 
    });
  } catch (error) {
    console.error('Generate token error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Save call recording info (optional feature)
const saveRecording = async (req, res) => {
  try {
    const { appointmentId, recordingUrl, duration, fileSize } = req.body;
    
    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment ID is required' });
    }
    
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Only doctor can save recording (privacy)
    if (appointment.doctorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only doctor can save recordings' });
    }
    
    // Save recording info (you might want a separate Recording model)
    appointment.recordingUrl = recordingUrl;
    appointment.callDuration = duration;
    appointment.recordingFileSize = fileSize;
    appointment.hasRecording = true;
    await appointment.save();
    
    res.json({ 
      success: true, 
      message: 'Recording saved successfully' 
    });
  } catch (error) {
    console.error('Save recording error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createRoom,
  getRoomDetails,
  endCall,
  generateToken,
  saveRecording
};