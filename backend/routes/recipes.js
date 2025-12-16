const express = require('express');
const admin = require('firebase-admin');
const auth = require('../middleware/auth');

const router = express.Router();
const db = admin.firestore();

// Get all recipes
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('recipes').get();
    const recipes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single recipe
router.get('/:id', async (req, res) => {
  try {
    const doc = await db.collection('recipes').doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create recipe
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, ingredients, instructions, image } = req.body;

    if (!name || !description || !ingredients || !instructions) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const recipeData = {
      name,
      description,
      ingredients,
      instructions,
      image,
      userId: req.userId,
      createdAt: new Date(),
    };

    const docRef = await db.collection('recipes').add(recipeData);
    
    res.status(201).json({
      message: 'Recipe created successfully',
      recipe: { id: docRef.id, ...recipeData },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update recipe
router.put('/:id', auth, async (req, res) => {
  try {
    const recipeRef = db.collection('recipes').doc(req.params.id);
    const recipeDoc = await recipeRef.get();

    if (!recipeDoc.exists) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (recipeDoc.data().userId !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, description, ingredients, instructions, image, isFavourite } = req.body;
    
    const updateData = {
      ...(name && { name }),
      ...(description && { description }),
      ...(ingredients && { ingredients }),
      ...(instructions && { instructions }),
      ...(image && { image }),
      ...(isFavourite !== undefined && { isFavourite }),
      updatedAt: new Date(),
    };

    await recipeRef.update(updateData);

    res.status(200).json({
      message: 'Recipe updated successfully',
      recipe: { id: req.params.id, ...updateData },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete recipe
router.delete('/:id', auth, async (req, res) => {
  try {
    const recipeRef = db.collection('recipes').doc(req.params.id);
    const recipeDoc = await recipeRef.get();

    if (!recipeDoc.exists) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    if (recipeDoc.data().userId !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await recipeRef.delete();

    res.status(200).json({ message: 'Recipe deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

module.exports = router;
