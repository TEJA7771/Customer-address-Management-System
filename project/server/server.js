import express from 'express';
import cors from 'cors';
import db, { initDatabase } from './database.js';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase().then(() => {
  console.log('Database initialized successfully');
}).catch(err => {
  console.error('Database initialization error:', err);
});

// Error logging middleware
const logError = (req, res, next) => {
  const originalSend = res.send;
  res.send = function(data) {
    if (res.statusCode >= 400) {
      console.error(`Error ${res.statusCode} on ${req.method} ${req.path}:`, data);
    }
    originalSend.call(this, data);
  };
  next();
};

app.use(logError);

// Customer routes
app.get('/api/customers', (req, res) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC', search, city, state, pincode } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  
  let query = `
    SELECT c.*, 
           COUNT(a.id) as addressCount,
           CASE WHEN COUNT(a.id) = 1 THEN 'Only One Address' ELSE 'Multiple Addresses' END as addressStatus
    FROM customers c 
    LEFT JOIN addresses a ON c.id = a.customerId 
    WHERE 1=1
  `;
  
  const params = [];
  
  if (search) {
    query += ` AND (c.firstName LIKE ? OR c.lastName LIKE ? OR c.email LIKE ? OR c.phoneNumber LIKE ?)`;
    const searchParam = `%${search}%`;
    params.push(searchParam, searchParam, searchParam, searchParam);
  }
  
  if (city || state || pincode) {
    query += ` AND c.id IN (
      SELECT DISTINCT customerId FROM addresses WHERE 1=1
    `;
    if (city) {
      query += ` AND city LIKE ?`;
      params.push(`%${city}%`);
    }
    if (state) {
      query += ` AND state LIKE ?`;
      params.push(`%${state}%`);
    }
    if (pincode) {
      query += ` AND pincode LIKE ?`;
      params.push(`%${pincode}%`);
    }
    query += `)`;
  }
  
  query += ` GROUP BY c.id ORDER BY c.${sortBy} ${sortOrder} LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);
  
  db.all(query, params, (err, customers) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    // Get total count for pagination
    const countQuery = `SELECT COUNT(DISTINCT c.id) as total FROM customers c LEFT JOIN addresses a ON c.id = a.customerId WHERE 1=1`;
    db.get(countQuery, (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      res.json({
        customers,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(result.total / parseInt(limit)),
          totalCustomers: result.total,
          limit: parseInt(limit)
        }
      });
    });
  });
});

app.get('/api/customers/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM customers WHERE id = ?', [id], (err, customer) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    // Get customer addresses
    db.all('SELECT * FROM addresses WHERE customerId = ? ORDER BY isDefault DESC, createdAt ASC', [id], (err, addresses) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      res.json({ ...customer, addresses });
    });
  });
});

app.post('/api/customers', (req, res) => {
  const { firstName, lastName, email, phoneNumber, address } = req.body;
  
  // Validation
  if (!firstName || !lastName || !phoneNumber) {
    return res.status(400).json({ error: 'First name, last name, and phone number are required' });
  }
  
  const query = 'INSERT INTO customers (firstName, lastName, email, phoneNumber) VALUES (?, ?, ?, ?)';
  
  db.run(query, [firstName, lastName, email, phoneNumber], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    
    const customerId = this.lastID;
    
    // Add address if provided
    if (address) {
      const addressQuery = 'INSERT INTO addresses (customerId, addressLine1, addressLine2, city, state, pincode, country, addressType, isDefault) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
      
      db.run(addressQuery, [
        customerId,
        address.addressLine1,
        address.addressLine2 || '',
        address.city,
        address.state,
        address.pincode,
        address.country || 'India',
        address.addressType || 'home',
        1
      ], (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        
        res.status(201).json({ 
          message: 'Customer created successfully',
          customerId,
          customer: { id: customerId, firstName, lastName, email, phoneNumber }
        });
      });
    } else {
      res.status(201).json({ 
        message: 'Customer created successfully',
        customerId,
        customer: { id: customerId, firstName, lastName, email, phoneNumber }
      });
    }
  });
});

app.put('/api/customers/:id', (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, email, phoneNumber } = req.body;
  
  if (!firstName || !lastName || !phoneNumber) {
    return res.status(400).json({ error: 'First name, last name, and phone number are required' });
  }
  
  const query = 'UPDATE customers SET firstName = ?, lastName = ?, email = ?, phoneNumber = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?';
  
  db.run(query, [firstName, lastName, email, phoneNumber, id], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json({ message: 'Customer updated successfully' });
  });
});

app.delete('/api/customers/:id', (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM customers WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json({ message: 'Customer deleted successfully' });
  });
});

// Address routes
app.get('/api/customers/:id/addresses', (req, res) => {
  const { id } = req.params;
  
  db.all('SELECT * FROM addresses WHERE customerId = ? ORDER BY isDefault DESC, createdAt ASC', [id], (err, addresses) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    res.json(addresses);
  });
});

app.post('/api/customers/:id/addresses', (req, res) => {
  const { id } = req.params;
  const { addressLine1, addressLine2, city, state, pincode, country, addressType, isDefault } = req.body;
  
  if (!addressLine1 || !city || !state || !pincode) {
    return res.status(400).json({ error: 'Address line 1, city, state, and pincode are required' });
  }
  
  const query = 'INSERT INTO addresses (customerId, addressLine1, addressLine2, city, state, pincode, country, addressType, isDefault) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
  
  db.run(query, [
    id,
    addressLine1,
    addressLine2 || '',
    city,
    state,
    pincode,
    country || 'India',
    addressType || 'home',
    isDefault || 0
  ], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    res.status(201).json({ 
      message: 'Address added successfully',
      addressId: this.lastID
    });
  });
});

app.put('/api/addresses/:id', (req, res) => {
  const { id } = req.params;
  const { addressLine1, addressLine2, city, state, pincode, country, addressType, isDefault } = req.body;
  
  if (!addressLine1 || !city || !state || !pincode) {
    return res.status(400).json({ error: 'Address line 1, city, state, and pincode are required' });
  }
  
  const query = 'UPDATE addresses SET addressLine1 = ?, addressLine2 = ?, city = ?, state = ?, pincode = ?, country = ?, addressType = ?, isDefault = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?';
  
  db.run(query, [
    addressLine1,
    addressLine2 || '',
    city,
    state,
    pincode,
    country || 'India',
    addressType || 'home',
    isDefault || 0,
    id
  ], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    res.json({ message: 'Address updated successfully' });
  });
});

app.delete('/api/addresses/:id', (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM addresses WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    res.json({ message: 'Address deleted successfully' });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});