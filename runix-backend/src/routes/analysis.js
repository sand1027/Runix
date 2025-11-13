import express from 'express';
import axios from 'axios';
import Analysis from '../models/Analysis.js';

const router = express.Router();

router.post('/analyze', async (req, res) => {
  try {
    const { jobDescription, userId, resumeText } = req.body;
    
    const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/analyze`, {
      text: jobDescription,
      resume: resumeText || null
    });

    const analysis = new Analysis({
      userId,
      jobDescription,
      score: aiResponse.data.score,
      insights: aiResponse.data.insights
    });

    await analysis.save();
    
    res.json({
      score: aiResponse.data.score,
      ats_score: aiResponse.data.ats_score,
      sentiment_score: aiResponse.data.sentiment_score,
      keyword_density: aiResponse.data.keyword_density,
      insights: aiResponse.data.insights
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/parse', async (req, res) => {
  try {
    const { text, resumeFile } = req.body;
    
    const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/parse`, {
      text,
      resumeFile
    });

    res.json(aiResponse.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/history/:userId', async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(analyses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
