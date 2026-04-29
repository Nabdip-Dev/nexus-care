const Order = require('../models/Order');
const Prescription = require('../models/Prescription');
const User = require('../models/User');

const pharmacies = [
  { id: 1, name: 'MedLife Pharmacy', address: '123 Health Street', rating: 4.8, deliveryTime: '30-45 min', price: 'competitive' },
  { id: 2, name: 'Wellness Drugs', address: '456 Care Avenue', rating: 4.6, deliveryTime: '45-60 min', price: 'affordable' },
  { id: 3, name: 'QuickMeds', address: '789 Cure Road', rating: 4.9, deliveryTime: '20-30 min', price: 'premium' },
];

const medicines = [
  { id: 1, name: 'Paracetamol 500mg', price: 5.99, manufacturer: 'GSK', requiresPrescription: false },
  { id: 2, name: 'Amoxicillin 250mg', price: 12.99, manufacturer: 'Pfizer', requiresPrescription: true },
  { id: 3, name: 'Omeprazole 20mg', price: 8.99, manufacturer: 'AstraZeneca', requiresPrescription: false },
  { id: 4, name: 'Atorvastatin 10mg', price: 15.99, manufacturer: 'Pfizer', requiresPrescription: true },
  { id: 5, name: 'Metformin 500mg', price: 7.99, manufacturer: 'Merck', requiresPrescription: true },
  { id: 6, name: 'Vitamin D3 1000IU', price: 4.99, manufacturer: 'NatureMade', requiresPrescription: false },
];

const getPharmacies = async (req, res) => {
  try {
    const { lat, lng } = req.query;
    // In production, sort by distance
    res.json(pharmacies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMedicines = async (req, res) => {
  try {
    const { search, prescription } = req.query;
    let filtered = medicines;
    
    if (search) {
      filtered = filtered.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
    }
    
    if (prescription === 'required') {
      filtered = filtered.filter(m => m.requiresPrescription);
    } else if (prescription === 'otc') {
      filtered = filtered.filter(m => !m.requiresPrescription);
    }
    
    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const { patientId, items, pharmacyId, prescriptionId, deliveryAddress, totalAmount } = req.body;
    
    // Verify prescription if required
    if (prescriptionId) {
      const prescription = await Prescription.findById(prescriptionId);
      if (!prescription) {
        return res.status(404).json({ message: 'Prescription not found' });
      }
    }
    
    const order = await Order.create({
      patientId,
      items,
      pharmacyId,
      prescriptionId,
      deliveryAddress,
      totalAmount,
      status: 'pending',
      orderDate: new Date()
    });
    
    // Send confirmation email
    const patient = await User.findById(patientId);
    if (patient && patient.email) {
      await sendEmail(patient.email, 'Order Confirmation - Nexus Care Pharmacy', 
        `Your order #${order._id} has been placed successfully. Total amount: $${totalAmount}`);
    }
    
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const { patientId } = req.params;
    const orders = await Order.find({ patientId })
      .sort({ orderDate: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPharmacies,
  getMedicines,
  createOrder,
  getOrders,
  updateOrderStatus
};