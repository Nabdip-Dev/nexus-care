import React, { useState, useEffect } from 'react';
import { Pill, ShoppingCart, Search, MapPin, Star, Clock, Truck, CreditCard, X, Plus, Minus } from 'lucide-react';
import axios from 'axios';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const Pharmacy = () => {
  const [medicines, setMedicines] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedicines();
    fetchPharmacies();
  }, []);

  const fetchMedicines = async () => {
    try {
      const response = await axios.get('/api/pharmacy/medicines');
      setMedicines(response.data);
    } catch (error) {
      console.error('Error fetching medicines:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPharmacies = async () => {
    try {
      const response = await axios.get('/api/pharmacy/pharmacies');
      setPharmacies(response.data);
    } catch (error) {
      console.error('Error fetching pharmacies:', error);
    }
  };

  const addToCart = (medicine) => {
    const existing = cart.find(item => item.id === medicine.id);
    if (existing) {
      setCart(cart.map(item => 
        item.id === medicine.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...medicine, quantity: 1 }]);
    }
    toast.success(`${medicine.name} added to cart`);
  };

  const removeFromCart = (medicineId) => {
    setCart(cart.filter(item => item.id !== medicineId));
  };

  const updateQuantity = (medicineId, delta) => {
    setCart(cart.map(item => {
      if (item.id === medicineId) {
        const newQuantity = item.quantity + delta;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
  };

  const handlePlaceOrder = async () => {
    if (!selectedPharmacy) {
      toast.error('Please select a pharmacy');
      return;
    }
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    try {
      const orderData = {
        items: cart.map(item => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity })),
        pharmacyId: selectedPharmacy.id,
        totalAmount: parseFloat(getCartTotal()),
        deliveryAddress: 'Patient Address' // In production, get from user profile
      };
      
      await axios.post('/api/pharmacy/orders', orderData);
      toast.success('Order placed successfully!');
      setCart([]);
      setShowCart(false);
      setSelectedPharmacy(null);
    } catch (error) {
      toast.error('Failed to place order');
    }
  };

  const filteredMedicines = medicines.filter(med =>
    med.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Pharmacy</h1>
          <p className="text-green-100">Order medicines online with free delivery</p>
        </div>

        {/* Search */}
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search for medicines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
            />
          </div>
        </div>

        {/* Cart Button */}
        <button
          onClick={() => setShowCart(true)}
          className="fixed bottom-6 right-6 z-40 bg-primary-600 text-white p-4 rounded-full shadow-lg hover:bg-primary-700 transition-all"
        >
          <ShoppingCart className="h-6 w-6" />
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {cart.length}
            </span>
          )}
        </button>

        {/* Pharmacies */}
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-secondary-900 dark:text-white">Nearby Pharmacies</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pharmacies.map((pharmacy) => (
              <div
                key={pharmacy.id}
                onClick={() => setSelectedPharmacy(pharmacy)}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedPharmacy?.id === pharmacy.id
                    ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{pharmacy.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-secondary-600 mt-1">
                      <MapPin className="h-3 w-3" />
                      <span>{pharmacy.address}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="h-3 w-3 text-yellow-500 fill-current" />
                        <span>{pharmacy.rating}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Clock className="h-3 w-3" />
                        <span>{pharmacy.deliveryTime}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Truck className="h-3 w-3" />
                        <span>Free Delivery</span>
                      </div>
                    </div>
                  </div>
                  {selectedPharmacy?.id === pharmacy.id && (
                    <CheckCircle className="h-5 w-5 text-primary-600" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Medicines Grid */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-secondary-900 dark:text-white">Popular Medicines</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMedicines.map((medicine) => (
                <div key={medicine.id} className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                        <Pill className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-secondary-900 dark:text-white">{medicine.name}</h3>
                        <p className="text-sm text-secondary-500">{medicine.manufacturer}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-primary-600">${medicine.price}</p>
                      {medicine.requiresPrescription && (
                        <p className="text-xs text-orange-600">Prescription Required</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => addToCart(medicine)}
                    className="mt-4 w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-md w-full max-h-[80vh] flex flex-col">
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Your Cart ({cart.length} items)
              </h2>
              <button onClick={() => setShowCart(false)} className="p-1 hover:bg-secondary-100 rounded">✕</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <p className="text-center text-secondary-500 py-8">Your cart is empty</p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-secondary-500">${item.price} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 border rounded hover:bg-secondary-100"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 border rounded hover:bg-secondary-100"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded ml-2"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {cart.length > 0 && (
              <div className="p-4 border-t space-y-3">
                <div className="flex justify-between font-bold">
                  <span>Total:</span>
                  <span>${getCartTotal()}</span>
                </div>
                {!selectedPharmacy && (
                  <p className="text-sm text-orange-600">Please select a pharmacy from above</p>
                )}
                <button
                  onClick={handlePlaceOrder}
                  disabled={!selectedPharmacy}
                  className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <CreditCard className="h-4 w-4" />
                  Place Order
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Pharmacy;