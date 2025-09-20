import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, MapPin, Phone, Mail, Calendar, Plus } from 'lucide-react';
import { customerService, addressService } from '../services/api';
import { Customer } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import Notification from '../components/Notification';

const CustomerDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);

  useEffect(() => {
    if (id) {
      loadCustomer(parseInt(id));
    }
  }, [id]);

  const loadCustomer = async (customerId: number) => {
    try {
      setLoading(true);
      const customerData = await customerService.getCustomer(customerId);
      setCustomer(customerData);
    } catch (error: any) {
      setNotification({
        type: 'error',
        message: error.response?.data?.error || 'Failed to load customer details'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!customer) return;
    
    if (window.confirm(`Are you sure you want to delete ${customer.firstName} ${customer.lastName}? This action cannot be undone.`)) {
      try {
        await customerService.deleteCustomer(customer.id);
        setNotification({
          type: 'success',
          message: 'Customer deleted successfully'
        });
        setTimeout(() => navigate('/customers'), 1500);
      } catch (error: any) {
        setNotification({
          type: 'error',
          message: error.response?.data?.error || 'Failed to delete customer'
        });
      }
    }
  };

  const handleDeleteAddress = async (addressId: number) => {
    if (!customer) return;
    
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        await addressService.deleteAddress(addressId);
        setNotification({
          type: 'success',
          message: 'Address deleted successfully'
        });
        // Reload customer data
        loadCustomer(customer.id);
      } catch (error: any) {
        setNotification({
          type: 'error',
          message: error.response?.data?.error || 'Failed to delete address'
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Customer not found</h3>
        <p className="text-gray-600 mb-4">The customer you're looking for doesn't exist or has been deleted.</p>
        <Link
          to="/customers"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Customers
        </Link>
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

      {/* Header */}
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
              {customer.firstName} {customer.lastName}
            </h1>
            <p className="text-lg text-gray-600 mt-2">Customer ID: {customer.id}</p>
          </div>
        </div>
        
        <div className="flex space-x-4">
          <Link
            to={`/customers/${customer.id}/edit`}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40"
          >
            <Edit className="h-5 w-5 mr-2" />
            Edit
          </Link>
          <button
            onClick={handleDeleteCustomer}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white text-sm font-semibold rounded-xl hover:from-red-700 hover:to-pink-700 transition-all duration-200 shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/40"
          >
            <Trash2 className="h-5 w-5 mr-2" />
            Delete
          </button>
        </div>
      </div>

      {/* Customer Information */}
      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl border border-white/50 p-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 pb-4 border-b border-gray-200">Customer Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">
                  {customer.firstName[0]}{customer.lastName[0]}
                </span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {customer.firstName} {customer.lastName}
                </h3>
                <p className="text-gray-600 font-medium">Premium Customer</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center text-gray-700 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
              <div className="bg-blue-500 p-2 rounded-lg mr-4">
                <Phone className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Phone Number</p>
                <p className="text-lg font-semibold">{customer.phoneNumber}</p>
              </div>
            </div>
            
            {customer.email && (
              <div className="flex items-center text-gray-700 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl">
                <div className="bg-emerald-500 p-2 rounded-lg mr-4">
                  <Mail className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email Address</p>
                  <p className="text-lg font-semibold">{customer.email}</p>
                </div>
              </div>
            )}
            
            <div className="flex items-center text-gray-700 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
              <div className="bg-purple-500 p-2 rounded-lg mr-4">
                <Calendar className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Member Since</p>
                <p className="text-lg font-semibold">{new Date(customer.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Addresses */}
      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl border border-white/50 p-10">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            Addresses {customer.addresses && `(${customer.addresses.length})`}
          </h2>
          <Link
            to={`/customers/${customer.id}/edit`}
            className="flex items-center px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Address
          </Link>
        </div>

        {customer.addresses && customer.addresses.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {customer.addresses.map((address) => (
              <div key={address.id} className="border border-gray-200 rounded-2xl p-8 hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-gray-50 to-blue-50 hover:scale-105">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-2">
                    <div className="bg-blue-500 p-2 rounded-lg">
                      <MapPin className="h-5 w-5 text-white" />
                    </div>
                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${
                      address.isDefault 
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white' 
                        : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800'
                    }`}>
                      {address.addressType.charAt(0).toUpperCase() + address.addressType.slice(1)}
                      {address.isDefault && ' (Default)'}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteAddress(address.id)}
                    className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-xl transition-all duration-200 hover:shadow-md"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="text-gray-700 space-y-2 leading-relaxed">
                  <p className="font-semibold">{address.addressLine1}</p>
                  {address.addressLine2 && <p>{address.addressLine2}</p>}
                  <p className="font-medium">{address.city}, {address.state} {address.pincode}</p>
                  <p className="text-sm text-gray-600">{address.country}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl p-8 w-fit mx-auto mb-6">
              <MapPin className="h-20 w-20 text-gray-400 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">No addresses found</h3>
            <p className="text-gray-600 mb-6 text-lg">Add an address to get started</p>
            <Link
              to={`/customers/${customer.id}/edit`}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Address
            </Link>
          </div>
        )}
      </div>

      {/* Address Summary */}
      {customer.addresses && customer.addresses.length > 0 && (
        <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-8 border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">Address Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-4xl font-bold text-blue-600 mb-2">{customer.addresses.length}</p>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Addresses</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-emerald-600 mb-2">
                {customer.addresses.filter(a => a.addressType === 'home').length}
              </p>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Home</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-purple-600 mb-2">
                {customer.addresses.filter(a => a.addressType === 'work').length}
              </p>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Work</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-orange-600 mb-2">
                {customer.addresses.filter(a => a.addressType === 'other').length}
              </p>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Other</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetail;