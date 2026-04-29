const DoctorProfile = require('../models/DoctorProfile');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// Get doctor dashboard stats
const getDoctorStats = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayAppointments, totalAppointments, completedAppointments, totalPatients] = await Promise.all([
      Appointment.countDocuments({ 
        doctorId, 
        date: { $gte: today, $lt: tomorrow },
        status: { $ne: 'cancelled' }
      }),
      Appointment.countDocuments({ doctorId }),
      Appointment.countDocuments({ doctorId, status: 'completed' }),
      Appointment.distinct('patientId', { doctorId })
    ]);

    res.json({
      todayAppointments,
      totalAppointments,
      completedAppointments,
      totalPatients: totalPatients.length,
      completionRate: totalAppointments > 0 ? (completedAppointments / totalAppointments * 100).toFixed(1) : 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get doctor profile
const getDoctorProfile = async (req, res) => {
  try {
    const doctorProfile = await DoctorProfile.findOne({ userId: req.user.id })
      .populate('userId', 'name email phone profileImage');
    
    if (!doctorProfile) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }
    
    res.json(doctorProfile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update doctor profile
const updateDoctorProfile = async (req, res) => {
  try {
    const {
      specialization,
      experience,
      consultationFee,
      qualifications,
      bio,
      clinicAddress,
      languages,
      availableSlots
    } = req.body;

    const doctorProfile = await DoctorProfile.findOneAndUpdate(
      { userId: req.user.id },
      {
        specialization,
        experience,
        consultationFee,
        qualifications,
        bio,
        clinicAddress,
        languages,
        availableSlots
      },
      { new: true, upsert: true }
    );

    res.json(doctorProfile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get doctor's patients
const getDoctorPatients = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { page = 1, limit = 20 } = req.query;

    const patients = await Appointment.aggregate([
      { $match: { doctorId: doctorId, status: 'completed' } },
      { $group: { _id: '$patientId', lastVisit: { $max: '$date' }, totalVisits: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'patientInfo' } },
      { $unwind: '$patientInfo' },
      { $sort: { lastVisit: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: parseInt(limit) }
    ]);

    const total = await Appointment.distinct('patientId', { doctorId }).length;

    res.json({
      patients,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get doctor's schedule
const getDoctorSchedule = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { date } = req.query;
    
    let query = { doctorId };
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name phone')
      .sort({ date: 1, 'timeSlot.start': 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update doctor schedule (available slots)
const updateDoctorSchedule = async (req, res) => {
  try {
    const { availableSlots } = req.body;
    
    const doctorProfile = await DoctorProfile.findOneAndUpdate(
      { userId: req.user.id },
      { availableSlots },
      { new: true }
    );
    
    res.json(doctorProfile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all specializations
const getSpecializations = async (req, res) => {
  try {
    const specializations = await DoctorProfile.distinct('specialization');
    res.json(specializations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDoctorStats,
  getDoctorProfile,
  updateDoctorProfile,
  getDoctorPatients,
  getDoctorSchedule,
  updateDoctorSchedule,
  getSpecializations
};