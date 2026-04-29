const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

const medicines = [
  { id: 'med1', name: 'Paracetamol 500mg', price: 5.99, manufacturer: 'GSK', requiresPrescription: false, stock: 100 },
  { id: 'med2', name: 'Amoxicillin 250mg', price: 12.99, manufacturer: 'Pfizer', requiresPrescription: true, stock: 50 },
  { id: 'med3', name: 'Omeprazole 20mg', price: 8.99, manufacturer: 'AstraZeneca', requiresPrescription: false, stock: 75 },
  { id: 'med4', name: 'Atorvastatin 10mg', price: 15.99, manufacturer: 'Pfizer', requiresPrescription: true, stock: 40 },
  { id: 'med5', name: 'Metformin 500mg', price: 7.99, manufacturer: 'Merck', requiresPrescription: true, stock: 60 },
  { id: 'med6', name: 'Vitamin D3 1000IU', price: 4.99, manufacturer: 'NatureMade', requiresPrescription: false, stock: 200 },
  { id: 'med7', name: 'Ibuprofen 200mg', price: 6.99, manufacturer: 'Advil', requiresPrescription: false, stock: 150 },
  { id: 'med8', name: 'Azithromycin 500mg', price: 18.99, manufacturer: 'Pfizer', requiresPrescription: true, stock: 30 }
];

const pharmacies = [
  { id: 'ph1', name: 'MedLife Pharmacy', address: '123 Health Street, Downtown', rating: 4.8, deliveryTime: '30-45 min', phone: '+1 234-567-8900' },
  { id: 'ph2', name: 'Wellness Drugs', address: '456 Care Avenue, Westside', rating: 4.6, deliveryTime: '45-60 min', phone: '+1 234-567-8901' },
  { id: 'ph3', name: 'QuickMeds', address: '789 Cure Road, Eastside', rating: 4.9, deliveryTime: '20-30 min', phone: '+1 234-567-8902' }
];

router.use(protect);

router.get('/medicines', async (req, res) => {
  try {
    const { search, prescription } = req.query;
    let filtered = [...medicines];
    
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
});

router.get('/pharmacies', async (req, res) => {
  try {
    res.json(pharmacies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

let orders = [];
let orderIdCounter = 1;

router.post('/orders', async (req, res) => {
  try {
    const { items, pharmacyId, totalAmount, deliveryAddress } = req.body;
    
    const order = {
      id: `ORD${orderIdCounter++}`,
      patientId: req.user.id,
      items,
      pharmacyId,
      totalAmount,
      deliveryAddress,
      status: 'pending',
      orderDate: new Date(),
      estimatedDelivery: new Date(Date.now() + 60 * 60 * 1000)
    };
    
    orders.push(order);
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const userOrders = orders.filter(o => o.patientId === req.user.id);
    res.json(userOrders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/orders/:id', async (req, res) => {
  try {
    const order = orders.find(o => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;