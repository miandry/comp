const express = require('express');
const router = express.Router();
const db = require('../database');
const { authMiddleware } = require('../middleware/auth');

router.get('/', (req, res) => {
  const { search, type, category, startDate, endDate, page = 1, limit = 10 } = req.query;
  
  let whereClause = 'WHERE 1=1';
  const params = [];
  let query = `
    SELECT 
      t.*,
      u.username as author_username,
      u.full_name as author_name
    FROM transactions t
    LEFT JOIN users u ON t.user_id = u.id
    WHERE 1=1
  `;

  if (search) {
    query += ' AND (t.description LIKE ? OR t.category LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  if (type) {
    query += ' AND t.type = ?';
    params.push(type);
  }

  if (category) {
    query += ' AND t.category = ?';
    params.push(category);
  }

  if (startDate) {
    query += ' AND t.date_operation >= ?';
    params.push(startDate);
  }

  if (endDate) {
    query += ' AND t.date_operation <= ?';
    params.push(endDate);
  }

  query += ' ORDER BY t.date_operation DESC, t.created_at DESC';

  const countQuery = `SELECT COUNT(*) as total FROM transactions ${whereClause}`;
  
  db.get(countQuery, params, (err, countRow) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    const total = countRow.total;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const dataQuery = `SELECT * FROM transactions ${whereClause} ORDER BY date_operation DESC, created_at DESC LIMIT ? OFFSET ?`;
    const dataParams = [...params, limitNum, offset];

    db.all(dataQuery, dataParams, (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      res.json({
        data: rows,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: total,
          totalPages: Math.ceil(total / limitNum)
        }
      });
    });
  });
});

router.get('/categories', (req, res) => {
  const query = 'SELECT name FROM categories ORDER BY name ASC';
  
  db.all(query, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const categories = rows.map(row => row.name);
    res.json(categories);
  });
});

router.post('/categories', (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    res.status(400).json({ error: 'Category name is required' });
    return;
  }

  const query = 'INSERT INTO categories (name) VALUES (?)';

  db.run(query, [name.trim()], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        res.status(409).json({ error: 'Category already exists' });
      } else {
        res.status(500).json({ error: err.message });
      }
      return;
    }
    res.status(201).json({
      id: this.lastID,
      name: name.trim()
    });
  });
});

router.get('/summary', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  const queries = {
    totalEntrees: 'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = "entree"',
    totalSorties: 'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = "sortie"',
    totalToday: 'SELECT COALESCE(SUM(CASE WHEN type = "entree" THEN amount ELSE -amount END), 0) as total FROM transactions WHERE date_operation = ?',
    totalMonth: 'SELECT COALESCE(SUM(CASE WHEN type = "entree" THEN amount ELSE -amount END), 0) as total FROM transactions WHERE date_operation >= ?'
  };

  const summary = {};

  db.get(queries.totalEntrees, [], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    summary.totalEntrees = row.total;

    db.get(queries.totalSorties, [], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      summary.totalSorties = row.total;
      summary.solde = summary.totalEntrees - summary.totalSorties;

      db.get(queries.totalToday, [today], (err, row) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        summary.totalToday = row.total;

        db.get(queries.totalMonth, [firstDayOfMonth], (err, row) => {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          summary.totalMonth = row.total;

          res.json(summary);
        });
      });
    });
  });
});

router.post('/', authMiddleware, (req, res) => {
  const { type, amount, description, category, date_operation } = req.body;

  if (!type || !amount || !description || !category || !date_operation) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }

  if (type !== 'entree' && type !== 'sortie') {
    res.status(400).json({ error: 'Type must be "entree" or "sortie"' });
    return;
  }

  const user_id = req.user?.id || null;

  db.run('INSERT OR IGNORE INTO categories (name) VALUES (?)', [category], (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    const query = `
      INSERT INTO transactions (type, amount, description, category, date_operation, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.run(query, [type, amount, description, category, date_operation, user_id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.status(201).json({
        id: this.lastID,
        type,
        amount,
        description,
        category,
        date_operation,
        user_id
      });
    });
  });
});

router.put('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const { type, amount, description, category, date_operation } = req.body;

  if (!type || !amount || !description || !category || !date_operation) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }

  if (type !== 'entree' && type !== 'sortie') {
    res.status(400).json({ error: 'Type must be "entree" or "sortie"' });
    return;
  }

  db.run('INSERT OR IGNORE INTO categories (name) VALUES (?)', [category], (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    const query = `
      UPDATE transactions
      SET type = ?, amount = ?, description = ?, category = ?, date_operation = ?
      WHERE id = ?
    `;

    db.run(query, [type, amount, description, category, date_operation, id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Transaction not found' });
        return;
      }
      res.json({
        id: parseInt(id),
        type,
        amount,
        description,
        category,
        date_operation
      });
    });
  });
});

router.delete('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM transactions WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Transaction not found' });
      return;
    }
    res.json({ message: 'Transaction deleted successfully', id: parseInt(id) });
  });
});

module.exports = router;
