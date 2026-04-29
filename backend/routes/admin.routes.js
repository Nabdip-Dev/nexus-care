const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const Report = require('../models/Report');

router.use(protect, authorize('admin'));

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const [
      totalUsers,
      totalDoctors,
      totalPatients,
      totalReceptionists,
      totalAppointments,
      todayAppointments,
      pendingApprovals,
      totalRevenue
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'doctor' }),
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'receptionist' }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
      DoctorProfile.countDocuments({ isApproved: false }),
      Appointment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$consultationFee' } } }
      ])
    ]);
    
    // Get recent activities
    const recentAppointments = await Appointment.find()
      .populate('patientId', 'name')
      .populate('doctorId', 'name')
      .sort({ createdAt: -1 })
      .limit(10);
    
    const recentUsers = await User.find()
      .select('-password -otp')
      .sort({ createdAt: -1 })
      .limit(10);
    
    res.json({
      totalUsers,
      totalDoctors,
      totalPatients,
      totalReceptionists,
      totalAppointments,
      todayAppointments,
      pendingApprovals,
      totalRevenue: totalRevenue[0]?.total || 0,
      recentActivities: {
        appointments: recentAppointments,
        users: recentUsers
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, role, isVerified, search } = req.query;
    let query = {};
    
    if (role) query.role = role;
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    const users = await User.find(query)
      .select('-password -otp')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single user
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -otp');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  try {
    const { role, isActive, isVerified } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, isActive, isVerified },
      { new: true }
    ).select('-password -otp');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Delete associated data
    await DoctorProfile.findOneAndDelete({ userId: user._id });
    await Appointment.deleteMany({ $or: [{ patientId: user._id }, { doctorId: user._id }] });
    await Prescription.deleteMany({ $or: [{ patientId: user._id }, { doctorId: user._id }] });
    await Report.deleteMany({ patientId: user._id });
    
    await user.deleteOne();
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all doctors (for approval)
router.get('/doctors', async (req, res) => {
  try {
    const { isApproved } = req.query;
    let query = {};
    if (isApproved !== undefined) query.isApproved = isApproved === 'true';
    
    const doctors = await DoctorProfile.find(query)
      .populate('userId', 'name email phone profileImage createdAt')
      .sort({ createdAt: -1 });
    
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Approve doctor
router.put('/doctors/:id/approve', async (req, res) => {
  try {
    const { isApproved } = req.body;
    
    const doctorProfile = await DoctorProfile.findOneAndUpdate(
      { userId: req.params.id },
      { isApproved },
      { new: true }
    ).populate('userId', 'name email');
    
    if (!doctorProfile) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }
    
    res.json(doctorProfile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all appointments
router.get('/appointments', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, date } = req.query;
    let query = {};
    
    if (status) query.status = status;
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name email specialization')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ date: -1 });
    
    const total = await Appointment.countDocuments(query);
    
    res.json({
      appointments,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete appointment
router.delete('/appointments/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get platform analytics
router.get('/analytics', async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    
    const [dailyAppointments, topDoctors, revenueByDay] = await Promise.all([
      Appointment.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Appointment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: '$doctorId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'doctor' } }
      ]),
      Appointment.aggregate([
        { $match: { status: 'completed', createdAt: { $gte: startDate } } },
        { $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenue: { $sum: '$consultationFee' }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);
    
    res.json({
      dailyAppointments,
      topDoctors,
      revenueByDay,
      summary: {
        totalRevenue: revenueByDay.reduce((sum, day) => sum + day.revenue, 0),
        averageDailyAppointments: dailyAppointments.reduce((sum, day) => sum + day.count, 0) / dailyAppointments.length,
        completionRate: (await Appointment.countDocuments({ status: 'completed' }) / await Appointment.countDocuments()) * 100
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;