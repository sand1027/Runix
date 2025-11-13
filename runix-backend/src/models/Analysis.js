import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  jobDescription: { type: String, required: true },
  score: { type: Number, required: true },
  insights: {
    matchPercentage: Number,
    missingSkills: [String],
    recommendations: [String],
    industryBenchmark: Number
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Analysis', analysisSchema);
