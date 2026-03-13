const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Get all users (admin only)
router.get('/', authMiddleware, adminMiddleware, (req, res) => {
  db.all('SELECT id, username, email, full_name, role, created_at FROM users ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get current user profile
router.get('/profile', authMiddleware, (req, res) => {
  db.get('SELECT id, username, email, full_name, role, created_at FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  });
});

// Update current user profile
router.put('/profile', authMiddleware, (req, res) => {
  const { email, full_name, current_password, new_password } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // If changing password, verify current password
  if (new_password) {
    if (!current_password) {
      return res.status(400).json({ error: 'Current password is required to set new password' });
    }

    db.get('SELECT password FROM users WHERE id = ?', [req.user.id], (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const isValidPassword = bcrypt.compareSync(current_password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      const hashedPassword = bcrypt.hashSync(new_password, 10);
      
      db.run(
        'UPDATE users SET email = ?, full_name = ?, password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [email, full_name || '', hashedPassword, req.user.id],
        function(err) {
          if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
              return res.status(409).json({ error: 'Email already exists' });
            }
            return res.status(500).json({ error: err.message });
          }

          res.json({ message: 'Profile updated successfully' });
        }
      );
    });
  } else {
    db.run(
      'UPDATE users SET email = ?, full_name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [email, full_name || '', req.user.id],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: err.message });
        }

        res.json({ message: 'Profile updated successfully' });
      }
    );
  }
});

// Create user (admin only)
router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  const { username, email, password, full_name, role } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email and password are required' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(
    'INSERT INTO users (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)',
    [username, email, hashedPassword, full_name || '', role || 'user'],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Username or email already exists' });
        }
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        id: this.lastID,
        username,
        email,
        full_name: full_name || '',
        role: role || 'user'
      });
    }
  );
});

// Update user (admin only)
router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const { id } = req.params;
  const { email, full_name, role, password } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  if (password) {
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    db.run(
      'UPDATE users SET email = ?, full_name = ?, role = ?, password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [email, full_name || '', role || 'user', hashedPassword, id],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User updated successfully' });
      }
    );
  } else {
    db.run(
      'UPDATE users SET email = ?, full_name = ?, role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [email, full_name || '', role || 'user', id],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User updated successfully' });
      }
    );
  }
});

// Delete user (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const { id } = req.params;

  // Prevent deleting yourself
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }

  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  });
});

module.exports = router;
