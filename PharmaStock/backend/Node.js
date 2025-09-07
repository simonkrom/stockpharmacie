// server.js - Backend Node.js/Express
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2');
const QRCode = require('qrcode');
const app = express();
const port = 3000;

// Middleware
app.use(express.json());

// Connexion à la base de données MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'password',
  database: 'pharmastock'
});

// Middleware d'authentification JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes d'authentification
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const [users] = await db.promise().query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return res.status(400).json({ error: 'Utilisateur non trouvé' });
    }
    
    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(400).json({ error: 'Mot de passe incorrect' });
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Routes pour les médicaments
app.get('/api/medicaments', authenticateToken, async (req, res) => {
  try {
    const [medicaments] = await db.promise().query('SELECT * FROM medicaments');
    res.json(medicaments);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/medicaments', authenticateToken, async (req, res) => {
  const { nom, code, lot, quantity, expiry } = req.body;
  
  try {
    // Générer un QR code
    const qrCodeData = `${code}-${lot}`;
    const qrCodeImage = await QRCode.toDataURL(qrCodeData);
    
    const [result] = await db.promise().query(
      'INSERT INTO medicaments (nom, code, lot, quantity, expiry, qr_code) VALUES (?, ?, ?, ?, ?, ?)',
      [nom, code, lot, quantity, expiry, qrCodeData]
    );
    
    res.json({ 
      id: result.insertId, 
      qrCode: qrCodeImage,
      message: 'Médicament ajouté avec succès' 
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Démarrer le serveur
app.listen(port, () => {
  console.log(`Serveur démarré sur le port ${port}`);
});