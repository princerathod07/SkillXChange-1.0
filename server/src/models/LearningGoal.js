import mongoose from 'mongoose';

const learningGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skillName: { type: String, required: true, trim: true },
    totalHours: { type: Number, required: true, min: 1, max: 1000 },
    dailyMinutes: { type: Number, required: true, min: 10, max: 480 },
    completedHours: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('LearningGoal', learningGoalSchema);
