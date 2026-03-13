const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'comptabilite.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error connecting to database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      full_name TEXT,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('admin', 'user')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ Error creating users table:', err.message);
    } else {
      console.log('✅ Users table ready');
      insertDefaultAdmin();
      
      db.run(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL UNIQUE,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          console.error('❌ Error creating categories table:', err.message);
        } else {
          console.log('✅ Categories table ready');
          
          db.run(`
            CREATE TABLE IF NOT EXISTS transactions (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              type TEXT NOT NULL CHECK(type IN ('entree', 'sortie')),
              amount REAL NOT NULL,
              description TEXT NOT NULL,
              category TEXT NOT NULL,
              date_operation TEXT NOT NULL,
              user_id INTEGER,
              created_at TEXT DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id)
            )
          `, (err) => {
            if (err) {
              console.error('❌ Error creating transactions table:', err.message);
            } else {
              console.log('✅ Transactions table ready');
              addUserIdColumnIfNotExists();
              insertSampleData();
              migrateCategories();
            }
          });
        }
      });
    }
  });
}

function insertSampleData() {
  db.get('SELECT COUNT(*) as count FROM transactions', (err, row) => {
    if (err) {
      console.error('❌ Error checking data:', err.message);
      return;
    }
    
    if (row.count === 0) {
      const sampleData = [
        ['entree', 5000, 'Salaire mensuel', 'Salaire', '2024-03-01'],
        ['sortie', 1200, 'Loyer appartement', 'Logement', '2024-03-02'],
        ['sortie', 350, 'Courses alimentaires', 'Alimentation', '2024-03-03'],
        ['entree', 200, 'Vente occasion', 'Vente', '2024-03-05'],
        ['sortie', 80, 'Électricité', 'Factures', '2024-03-06'],
        ['sortie', 45, 'Internet', 'Factures', '2024-03-06'],
        ['sortie', 150, 'Restaurant', 'Loisirs', '2024-03-08'],
        ['entree', 1500, 'Freelance projet', 'Freelance', '2024-03-10'],
        ['sortie', 60, 'Essence', 'Transport', '2024-03-11'],
        ['sortie', 120, 'Vêtements', 'Shopping', '2024-03-12'],
        ['entree', 300, 'Remboursement', 'Divers', '2024-03-13']
      ];

      const stmt = db.prepare(`
        INSERT INTO transactions (type, amount, description, category, date_operation)
        VALUES (?, ?, ?, ?, ?)
      `);

      sampleData.forEach(data => {
        stmt.run(data);
      });

      stmt.finalize(() => {
        console.log('✅ Sample data inserted');
      });
    }
  });
}

function migrateCategories() {
  db.all('SELECT DISTINCT category FROM transactions', [], (err, rows) => {
    if (err) {
      console.error('❌ Error fetching categories:', err.message);
      return;
    }

    if (rows.length > 0) {
      const stmt = db.prepare('INSERT OR IGNORE INTO categories (name) VALUES (?)');
      
      rows.forEach(row => {
        stmt.run(row.category);
      });

      stmt.finalize(() => {
        console.log(`✅ Migrated ${rows.length} categories to categories table`);
      });
    }
  });
}

function insertDefaultAdmin() {
  db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
    if (err) {
      console.error('❌ Error checking users:', err.message);
      return;
    }
    
    if (row.count === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = bcrypt.hashSync('admin123', 10);
      
      db.run(
        'INSERT INTO users (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)',
        ['admin', 'admin@compta.mg', hashedPassword, 'Administrateur', 'admin'],
        (err) => {
          if (err) {
            console.error('❌ Error creating default admin:', err.message);
          } else {
            console.log('✅ Default admin created (username: admin, password: admin123)');
          }
        }
      );
    }
  });
}

function addUserIdColumnIfNotExists() {
  db.all("PRAGMA table_info(transactions)", [], (err, columns) => {
    if (err) {
      console.error('❌ Error checking transactions table:', err.message);
      return;
    }
    
    const hasUserIdColumn = columns.some(col => col.name === 'user_id');
    
    if (!hasUserIdColumn) {
      db.run('ALTER TABLE transactions ADD COLUMN user_id INTEGER', (err) => {
        if (err) {
          console.error('❌ Error adding user_id column:', err.message);
        } else {
          console.log('✅ Added user_id column to transactions table');
          
          // Set default admin as author for existing transactions
          db.get('SELECT id FROM users WHERE role = "admin" LIMIT 1', [], (err, admin) => {
            if (admin) {
              db.run('UPDATE transactions SET user_id = ? WHERE user_id IS NULL', [admin.id], (err) => {
                if (err) {
                  console.error('❌ Error updating existing transactions:', err.message);
                } else {
                  console.log('✅ Updated existing transactions with default admin author');
                }
              });
            }
          });
        }
      });
    }
  });
}

module.exports = db;
