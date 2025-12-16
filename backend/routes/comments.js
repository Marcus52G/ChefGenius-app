const express = require('express');
const admin = require('firebase-admin');
const auth = require('../middleware/auth');

const router = express.Router();
const db = admin.firestore();

// Get comments for a recipe
router.get('/recipe/:recipeId', async (req, res) => {
  try {
    const snapshot = await db.collection('comments')
      .where('recipeId', '==', req.params.recipeId)
      .orderBy('createdAt', 'desc')
      .get();
    
    const comments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create comment
router.post('/', auth, async (req, res) => {
  try {
    const { text, recipeId, author } = req.body;

    if (!text || !recipeId) {
      return res.status(400).json({ message: 'Text and recipeId required' });
    }

    const commentData = {
      text,
      author,
      recipeId,
      userId: req.userId,
      createdAt: new Date(),
    };

    const docRef = await db.collection('comments').add(commentData);

    res.status(201).json({
      message: 'Comment created successfully',
      comment: { id: docRef.id, ...commentData },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete comment
router.delete('/:id', auth, async (req, res) => {
  try {
    const commentRef = db.collection('comments').doc(req.params.id);
    const commentDoc = await commentRef.get();

    if (!commentDoc.exists) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (commentDoc.data().userId !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await commentRef.delete();
    res.status(200).json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

