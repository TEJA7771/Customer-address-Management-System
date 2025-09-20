import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { customerService, addressService } from '../services/api';
import { Customer } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import Notification from '../components/Notification';

const CustomerForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);

  const [customerData, setCustomerData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
  });

  const [addresses, setAddresses] = useState([
    {
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
      addressType: 'home',
      isDefault: true,
    }
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEditMode && id) {
      loadCustomer(parseInt(id));
    }
  }, [id, isEditMode]);

  const loadCustomer = async (customerId: number) => {
    try {
      setLoading(true);
      const customer: Customer = await customerService.getCustomer(customerId);
      
      setCustomerData({
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email || '',
        phoneNumber: customer.phoneNumber,
      });

      if (customer.addresses && customer.addresses.length > 0) {
        setAddresses(customer.addresses.map(addr => ({
          id: addr.id,
          addressLine1: addr.addressLine1,
          addressLine2: addr.addressLine2 || '',
          city: addr.city,
          state: addr.state,
          pincode: addr.pincode,
          country: addr.country,
          addressType: addr.addressType,
          isDefault: addr.isDefault,
        })));
      }
    } catch (error: any) {
      setNotification({
        type: 'error',
        message: error.response?.data?.error || 'Failed to load customer'
      });
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Customer validation
    if (!customerData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!customerData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!customerData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^\d{10}$/.test(customerData.phoneNumber.replace(/\D/g, ''))) {
      newErrors.phoneNumber = 'Phone number must be 10 digits';
    }
    if (customerData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Address validation
    addresses.forEach((address, index) => {
      if (!address.addressLine1.trim()) {
        newErrors[`address_${index}_addressLine1`] = 'Address line 1 is required';
      }
      if (!address.city.trim()) {
        newErrors[`address_${index}_city`] = 'City is required';
      }
      if (!address.state.trim()) {
        newErrors[`address_${index}_state`] = 'State is required';
      }
      if (!address.pincode.trim()) {
        newErrors[`address_${index}_pincode`] = 'Pincode is required';
      } else if (!/^\d{6}$/.test(address.pincode)) {
        newErrors[`address_${index}_pincode`] = 'Pincode must be 6 digits';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setNotification({
        type: 'error',
        message: 'Please fix the validation errors'
      });
      return;
    }

    try {
      setSaving(true);

      if (isEditMode && id) {
        // Update customer
        await customerService.updateCustomer(parseInt(id), customerData);
        
        // Update addresses
        for (const address of addresses) {
          if ('id' in address && address.id) {
            // Update existing address
            await addressService.updateAddress(address.id, address);
          } else {
            // Add new address
            await addressService.addAddress(parseInt(id), address);
          }
        }

        setNotification({
          type: 'success',
          message: 'Customer updated successfully'
        });
      } else {
        // Create new customer
        const response = await customerService.createCustomer({
          ...customerData,
          address: addresses[0],
        });
        
        // Add additional addresses if any
        if (addresses.length > 1) {
          for (let i = 1; i < addresses.length; i++) {
            await addressService.addAddress(response.customerId, addresses[i]);
          }
        }

        setNotification({
          type: 'success',
          message: 'Customer created successfully'
        });
      }

      setTimeout(() => navigate('/customers'), 1500);
    } catch (error: any) {
      setNotification({
        type: 'error',
        message: error.response?.data?.error || 'Failed to save customer'
      });
    } finally {
      setSaving(false);
    }
  };

  const addAddress = () => {
    setAddresses([...addresses, {
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
      addressType: 'home',
      isDefault: false,
    }]);
  };

  const removeAddress = (index: number) => {
    if (addresses.length > 1) {
      setAddresses(addresses.filter((_, i) => i !== index));
    }
  };

  const updateAddress = (index: number, field: string, value: string | boolean) => {
    const updatedAddresses = [...addresses];
    updatedAddresses[index] = { ...updatedAddresses[index], [field]: value };
    setAddresses(updatedAddresses);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/customers')}
            className="p-3 hover:bg-white/80 hover:shadow-md rounded-xl transition-all duration-200 backdrop-blur-sm border border-gray-200"
          >
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent">
              {isEditMode ? 'Edit Customer' : 'Add New Customer'}
            </h1>
            <p className="text-lg text-gray-600 mt-2">
              {isEditMode ? 'Update customer information and addresses' : 'Create a new customer profile with address details'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Customer Information */}
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl border border-white/50 p-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 pb-4 border-b border-gray-200">Customer Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                First Name *
              </label>
              <input
                type="text"
                value={customerData.firstName}
                onChange={(e) => setCustomerData(prev => ({ ...prev, firstName: e.target.value }))}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm shadow-sm transition-all duration-200 ${
                  errors.firstName ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter first name"
              />
              {errors.firstName && <p className="text-red-600 text-sm mt-1">{errors.firstName}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Last Name *
              </label>
              <input
                type="text"
                value={customerData.lastName}
                onChange={(e) => setCustomerData(prev => ({ ...prev, lastName: e.target.value }))}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm shadow-sm transition-all duration-200 ${
                  errors.lastName ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter last name"
              />
              {errors.lastName && <p className="text-red-600 text-sm mt-1">{errors.lastName}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Phone Number *
              </label>
              <input
                type="tel"
                value={customerData.phoneNumber}
                onChange={(e) => setCustomerData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm shadow-sm transition-all duration-200 ${
                  errors.phoneNumber ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter phone number"
              />
              {errors.phoneNumber && <p className="text-red-600 text-sm mt-1">{errors.phoneNumber}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Email (Optional)
              </label>
              <input
                type="email"
                value={customerData.email}
                onChange={(e) => setCustomerData(prev => ({ ...prev, email: e.target.value }))}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm shadow-sm transition-all duration-200 ${
                  errors.email ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter email address"
              />
              {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
            </div>
          </div>
        </div>

        {/* Addresses */}
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl border border-white/50 p-10">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Address Information</h2>
            <button
              type="button"
              onClick={addAddress}
              className="flex items-center px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Address
            </button>
          </div>

          <div className="space-y-10">
            {addresses.map((address, index) => (
              <div key={index} className="border border-gray-200 rounded-2xl p-8 bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Address {index + 1}
                    {address.isDefault && (
                      <span className="ml-3 inline-flex px-3 py-1 text-xs font-semibold bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-full shadow-lg">
                        Default
                      </span>
                    )}
                  </h3>
                  {addresses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeAddress(index)}
                      className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-xl transition-all duration-200 hover:shadow-md"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Address Line 1 *
                    </label>
                    <input
                      type="text"
                      value={address.addressLine1}
                      onChange={(e) => updateAddress(index, 'addressLine1', e.target.value)}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm shadow-sm transition-all duration-200 ${
                        errors[`address_${index}_addressLine1`] ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter street address"
                    />
                    {errors[`address_${index}_addressLine1`] && (
                      <p className="text-red-600 text-sm mt-1">{errors[`address_${index}_addressLine1`]}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Address Line 2 (Optional)
                    </label>
                    <input
                      type="text"
                      value={address.addressLine2}
                      onChange={(e) => updateAddress(index, 'addressLine2', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm shadow-sm transition-all duration-200"
                      placeholder="Apartment, suite, etc."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      value={address.city}
                      onChange={(e) => updateAddress(index, 'city', e.target.value)}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors[`address_${index}_city`] ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter city"
                    />
                    {errors[`address_${index}_city`] && (
                      <p className="text-red-600 text-sm mt-1">{errors[`address_${index}_city`]}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      State *
                    </label>
                    <input
                      type="text"
                      value={address.state}
                      onChange={(e) => updateAddress(index, 'state', e.target.value)}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors[`address_${index}_state`] ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter state"
                    />
                    {errors[`address_${index}_state`] && (
                      <p className="text-red-600 text-sm mt-1">{errors[`address_${index}_state`]}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pincode *
                    </label>
                    <input
                      type="text"
                      value={address.pincode}
                      onChange={(e) => updateAddress(index, 'pincode', e.target.value)}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors[`address_${index}_pincode`] ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter pincode"
                    />
                    {errors[`address_${index}_pincode`] && (
                      <p className="text-red-600 text-sm mt-1">{errors[`address_${index}_pincode`]}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Address Type
                    </label>
                    <select
                      value={address.addressType}
                      onChange={(e) => updateAddress(index, 'addressType', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/70 backdrop-blur-sm shadow-sm transition-all duration-200"
                    >
                      <option value="home">Home</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="flex items-center pt-6">
                    <input
                      type="checkbox"
                      id={`default-${index}`}
                      checked={address.isDefault}
                      onChange={(e) => updateAddress(index, 'isDefault', e.target.checked)}
                      className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded-md shadow-sm"
                    />
                    <label htmlFor={`default-${index}`} className="ml-3 text-sm font-medium text-gray-700">
                      Set as default address
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-6 pt-6">
          <button
            type="button"
            onClick={() => navigate('/customers')}
            className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-white/80 hover:shadow-md transition-all duration-200 backdrop-blur-sm font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 font-semibold"
          >
            {saving ? (
              <LoadingSpinner size="sm" className="mr-3" />
            ) : (
              <Save className="h-5 w-5 mr-3" />
            )}
            {saving ? 'Saving...' : (isEditMode ? 'Update Customer' : 'Create Customer')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerForm;