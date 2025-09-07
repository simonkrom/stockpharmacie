const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const Medicament = require('../models/Medicament');

// Récupérer tous les médicaments
router.get('/', authenticateToken, async (req, res) => {
  try {
    const medicaments = await Medicament.getAll();
    res.json(medicaments);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer un médicament par ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const medicament = await Medicament.findById(req.params.id);
    if (!medicament) {
      return res.status(404).json({ error: 'Médicament non trouvé' });
    }
    res.json(medicament);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ajouter un médicament (admin et médecin du travail seulement)
router.post('/', authenticateToken, authorizeRoles('admin', 'medecin_travail'), async (req, res) => {
  try {
    const { nom, code, lot, quantity, expiry } = req.body;
    
    if (!nom || !code || !lot || !quantity || !expiry) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }

    const result = await Medicament.create({ nom, code, lot, quantity, expiry });
    const medicament = await Medicament.findById(result.insertId);
    
    res.status(201).json(medicament);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour un médicament
router.put('/:id', authenticateToken, authorizeRoles('admin', 'medecin_travail'), async (req, res) => {
  try {
    const { nom, code, lot, quantity, expiry } = req.body;
    await Medicament.update(req.params.id, { nom, code, lot, quantity, expiry });
    
    const medicament = await Medicament.findById(req.params.id);
    res.json(medicament);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer un médicament
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await Medicament.delete(req.params.id);
    res.json({ message: 'Médicament supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;