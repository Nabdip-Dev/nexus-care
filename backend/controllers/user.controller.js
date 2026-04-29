const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');
const Appointment = require('../models/Appointment');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -otp');
    
    let profile = { user };
    
    if (user.role === 'doctor') {
      const doctorProfile = await DoctorProfile.findOne({ userId: user._id });
      profile.doctorProfile = doctorProfile;
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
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
};

const getDoctors = async (req, res) => {
  try {
    const { specialization, page = 1, limit = 10 } = req.query;
    
    let query = { role: 'doctor', isVerified: true, isActive: true };
    
    const doctorUsers = await User.find(query).select('_id');
    const doctorIds = doctorUsers.map(d => d._id);
    
    let profileQuery = { userId: { $in: doctorIds }, isApproved: true };
    if (specialization) {
      profileQuery.specialization = specialization;
    }
    
    const doctorProfiles = await DoctorProfile.find(profileQuery)
      .populate('userId', 'name email profileImage')
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await DoctorProfile.countDocuments(profileQuery);
    
    res.json({
      doctors: doctorProfiles,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const doctorProfile = await DoctorProfile.findOne({ userId: id })
      .populate('userId', 'name email profileImage phone');
    
    if (!doctorProfile) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    
    // Get available slots for next 7 days
    const availableSlots = await getAvailableSlots(doctorProfile.userId._id);
    
    res.json({
      ...doctorProfile.toObject(),
      availableSlots
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAvailableSlots = async (doctorId) => {
  const slots = [];
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    
    // Check if doctor works on this day
    const bookedSlots = await Appointment.find({
      doctorId,
      date: { $gte: new Date(date.setHours(0,0,0)), $lt: new Date(date.setHours(23,59,59)) },
      status: { $nin: ['cancelled'] }
    });
    
    const timeSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
      '16:00', '16:30'
    ];
    
    const available = timeSlots.filter(time => 
      !bookedSlots.some(slot => slot.timeSlot.start === time)
    );
    
    slots.push({
      date: date.toISOString().split('T')[0],
      day: dayName,
      availableSlots: available
    });
  }
  
  return slots;
};

const getPatientStats = async (req, res) => {
  try {
    const patientId = req.user.id;
    
    const [totalAppointments, completedAppointments, prescriptions, reports] = await Promise.all([
      Appointment.countDocuments({ patientId }),
      Appointment.countDocuments({ patientId, status: 'completed' }),
      require('../models/Prescription').countDocuments({ patientId }),
      require('../models/Report').countDocuments({ patientId })
    ]);
    
    const healthScore = completedAppointments > 0 ? 
      Math.min(100, Math.floor((completedAppointments / totalAppointments) * 100)) : 85;
    
    res.json({
      totalAppointments,
      completedAppointments,
      activePrescriptions: prescriptions,
      totalReports: reports,
      healthScore
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getDoctors,
  getDoctorById,
  getPatientStats
};