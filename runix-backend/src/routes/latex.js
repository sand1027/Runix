import express from 'express';
import latex from 'node-latex';
import { Readable } from 'stream';

const router = express.Router();

router.post('/compile', async (req, res) => {
  const { latexCode } = req.body;

  try {
    const input = Readable.from([latexCode]);
    const chunks = [];

    const pdf = latex(input);

    pdf.on('data', (chunk) => chunks.push(chunk));
    pdf.on('end', () => {
      const pdfBuffer = Buffer.concat(chunks);
      const pdfBase64 = pdfBuffer.toString('base64');
      res.json({ pdf: pdfBase64 });
    });
    pdf.on('error', (err) => {
      console.error('LaTeX compilation error:', err);
      res.status(500).json({ error: 'LaTeX compilation failed', details: err.message });
    });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
