const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');
const Appointment = require('../models/Appointment');
const mongoose = require('mongoose');

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, isVerified } = req.query;
    let query = {};
    
    if (role) query.role = role;
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    
    const users = await User.find(query)
      .select('-password -otp')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, isActive, isVerified } = req.body;
    
    const user = await User.findByIdAndUpdate(
      id,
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
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    await User.findByIdAndDelete(id);
    await DoctorProfile.findOneAndDelete({ userId: id });
    await Appointment.deleteMany({ $or: [{ patientId: id }, { doctorId: id }] });
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const approveDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body;
    
    const doctorProfile = await DoctorProfile.findOneAndUpdate(
      { userId: id },
      { isApproved },
      { new: true }
    );
    
    if (!doctorProfile) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }
    
    res.json(doctorProfile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const [
      totalUsers,
      totalDoctors,
      totalPatients,
      totalAppointments,
      todayAppointments,
      pendingApprovals
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'doctor' }),
      User.countDocuments({ role: 'patient' }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
      DoctorProfile.countDocuments({ isApproved: false })
    ]);
    
    const revenue = await Appointment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$consultationFee' } } }
    ]);
    
    res.json({
      totalUsers,
      totalDoctors,
      totalPatients,
      totalAppointments,
      todayAppointments,
      pendingApprovals,
      totalRevenue: revenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllUsers,
  updateUser,
  deleteUser,
  approveDoctor,
  getDashboardStats
};