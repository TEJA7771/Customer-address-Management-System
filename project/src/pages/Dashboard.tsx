import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, MapPin, TrendingUp, Calendar } from 'lucide-react';
import { customerService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalAddresses: 0,
    singleAddressCustomers: 0,
    multipleAddressCustomers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await customerService.getCustomers({ limit: 1000 });
        const customers = response.customers || [];
        
        const totalCustomers = customers.length;
        const totalAddresses = customers.reduce((sum, customer) => sum + (customer.addressCount || 0), 0);
        const singleAddressCustomers = customers.filter(customer => customer.addressCount === 1).length;
        const multipleAddressCustomers = customers.filter(customer => (customer.addressCount || 0) > 1).length;

        setStats({
          totalCustomers,
          totalAddresses,
          singleAddressCustomers,
          multipleAddressCustomers,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Customers',
      value: stats.totalCustomers,
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
    },
    {
      title: 'Total Addresses',
      value: stats.totalAddresses,
      icon: MapPin,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
    },
    {
      title: 'Single Address',
      value: stats.singleAddressCustomers,
      icon: Calendar,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
    },
    {
      title: 'Multiple Addresses',
      value: stats.multipleAddressCustomers,
      icon: TrendingUp,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-3">
            Customer Management Dashboard
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Comprehensive overview of your customer database with powerful management tools
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {statCards.map((stat, index) => (
          <div key={index} className={`${stat.bgColor} rounded-2xl p-8 border border-white/50 hover:shadow-2xl hover:scale-105 transition-all duration-300 backdrop-blur-sm`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">{stat.title}</p>
                <p className={`text-4xl font-bold ${stat.textColor} mt-3`}>{stat.value}</p>
              </div>
              <div className={`${stat.color} rounded-2xl p-4 shadow-lg`}>
                <stat.icon className="h-8 w-8 text-white" />
              </div>
            </div>
            <div className="h-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent rounded-full"></div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white/70 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50 p-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <Link
            to="/customers/new"
            className="group p-8 border-2 border-dashed border-gray-300 rounded-2xl hover:border-blue-500 hover:bg-gradient-to-br hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 hover:shadow-xl hover:scale-105"
          >
            <div className="text-center">
              <div className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl p-4 w-fit mx-auto mb-6 group-hover:from-blue-500 group-hover:to-indigo-500 transition-all duration-300">
                <Users className="h-12 w-12 text-blue-600 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-700 mb-3">Add New Customer</h3>
              <p className="text-gray-600 text-sm leading-relaxed">Create a comprehensive customer profile with address details</p>
            </div>
          </Link>
          
          <Link
            to="/customers"
            className="group p-8 border-2 border-dashed border-gray-300 rounded-2xl hover:border-emerald-500 hover:bg-gradient-to-br hover:from-emerald-50 hover:to-teal-50 transition-all duration-300 hover:shadow-xl hover:scale-105"
          >
            <div className="text-center">
              <div className="bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl p-4 w-fit mx-auto mb-6 group-hover:from-emerald-500 group-hover:to-teal-500 transition-all duration-300">
                <Users className="h-12 w-12 text-emerald-600 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 group-hover:text-emerald-700 mb-3">View All Customers</h3>
              <p className="text-gray-600 text-sm leading-relaxed">Browse, search, and manage your entire customer database</p>
            </div>
          </Link>
          
          <Link
            to="/customers?filter=multiple"
            className="group p-8 border-2 border-dashed border-gray-300 rounded-2xl hover:border-purple-500 hover:bg-gradient-to-br hover:from-purple-50 hover:to-pink-50 transition-all duration-300 hover:shadow-xl hover:scale-105"
          >
            <div className="text-center">
              <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-4 w-fit mx-auto mb-6 group-hover:from-purple-500 group-hover:to-pink-500 transition-all duration-300">
                <MapPin className="h-12 w-12 text-purple-600 group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 group-hover:text-purple-700 mb-3">Multiple Addresses</h3>
              <p className="text-gray-600 text-sm leading-relaxed">Manage customers with multiple delivery locations</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;