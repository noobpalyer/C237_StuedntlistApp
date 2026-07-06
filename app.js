const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const app = express();

// MySQL Connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',  // or 'appuser'
  password: 'RP738964$',  // your password
  database: 'c237_studentlistapp'
});

// Connect to MySQL
connection.connect((err) => {
  if (err) {
    console.error('❌ Connection error:', err.message);
    return;
  }
  console.log('✅ Connected to StudentListApp database!');
});

// Handle connection errors
connection.on('error', (err) => {
  console.error('MySQL error:', err.message);
});

// Middleware
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// ==================== ROUTES ====================

// 1. HOME ROUTE - Display all students
app.get('/', (req, res) => {
  const sql = 'SELECT * FROM student ORDER BY StudentID';
  
  connection.query(sql, (error, results) => {
    if (error) {
      console.error('❌ Query error:', error.message);
      return res.status(500).send('Error retrieving students');
    }
    
    // Format date for display
    results.forEach(student => {
      if (student.dob) {
        const date = new Date(student.dob);
        student.formattedDob = date.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric'
        });
      }
    });
    
    res.render('index', { students: results });
  });
});

// 2. ADD STUDENT - Show form
app.get('/add-student', (req, res) => {
  res.render('addStudent');
});

// 3. ADD STUDENT - Process form submission
app.post('/add-student', (req, res) => {
  const { name, dob, contact, image } = req.body;
  
  // Validate input
  if (!name || !dob || !contact) {
    return res.status(400).send('Name, DOB, and Contact are required');
  }
  
  const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';
  const values = [name, dob, contact, image || null];
  
  connection.query(sql, values, (error, result) => {
    if (error) {
      console.error('❌ Insert error:', error.message);
      return res.status(500).send('Error adding student: ' + error.message);
    }
    
    console.log(`✅ Added student: ${name}`);
    res.redirect('/');
  });
});

// 4. VIEW STUDENT - Show individual student
app.get('/student/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'SELECT * FROM student WHERE StudentID = ?';
  
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('❌ Query error:', error.message);
      return res.status(500).send('Error retrieving student');
    }
    
    if (results.length === 0) {
      return res.status(404).send('Student not found');
    }
    
    const student = results[0];
    if (student.dob) {
      const date = new Date(student.dob);
      student.formattedDob = date.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      });
    }
    
    res.render('student', { student });
  });
});

// 5. DELETE STUDENT
app.post('/delete-student/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'DELETE FROM student WHERE StudentID = ?';
  
  connection.query(sql, [studentId], (error, result) => {
    if (error) {
      console.error('❌ Delete error:', error.message);
      return res.status(500).send('Error deleting student');
    }
    
    console.log(`✅ Deleted student ID: ${studentId}`);
    res.redirect('/');
  });
});

// 6. EDIT STUDENT - Show edit form
app.get('/edit-student/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'SELECT * FROM student WHERE StudentID = ?';
  
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('❌ Query error:', error.message);
      return res.status(500).send('Error retrieving student');
    }
    
    if (results.length === 0) {
      return res.status(404).send('Student not found');
    }
    
    const student = results[0];
    // Format date for input field (YYYY-MM-DD)
    if (student.dob) {
      const date = new Date(student.dob);
      student.formattedDate = date.toISOString().split('T')[0];
    }
    
    res.render('editStudent', { student });
  });
});

// 7. UPDATE STUDENT - Process edit form
app.post('/edit-student/:id', (req, res) => {
  const studentId = req.params.id;
  const { name, dob, contact, image } = req.body;
  
  const sql = 'UPDATE student SET name = ?, dob = ?, contact = ?, image = ? WHERE StudentID = ?';
  const values = [name, dob, contact, image || null, studentId];
  
  connection.query(sql, values, (error, result) => {
    if (error) {
      console.error('❌ Update error:', error.message);
      return res.status(500).send('Error updating student');
    }
    
    console.log(`✅ Updated student ID: ${studentId}`);
    res.redirect('/');
  });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});