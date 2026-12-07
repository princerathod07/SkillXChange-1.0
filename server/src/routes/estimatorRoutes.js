import express from 'express';
import LearningGoal from '../models/LearningGoal.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const formatGoal = (goal) => {
  const remainingHours = Math.max(0, Number((goal.totalHours - goal.completedHours).toFixed(2)));
  const estimatedTotalDays = Math.ceil((goal.totalHours * 60) / goal.dailyMinutes);
  const estimatedRemainingDays =
    remainingHours === 0 ? 0 : Math.ceil((remainingHours * 60) / goal.dailyMinutes);
  const progressPercent = Math.min(
    100,
    Math.round((goal.completedHours / goal.totalHours) * 100)
  );

  return {
    _id: goal._id,
    skillName: goal.skillName,
    totalHours: goal.totalHours,
    dailyMinutes: goal.dailyMinutes,
    completedHours: goal.completedHours,
    remainingHours,
    estimatedTotalDays,
    estimatedRemainingDays,
    progressPercent,
    createdAt: goal.createdAt,
  };
};

// GET /api/estimator
router.get('/', protect, async (req, res) => {
  try {
    const goals = await LearningGoal.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ goals: goals.map(formatGoal) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/estimator
router.post('/', protect, async (req, res) => {
  try {
    const { skillName, totalHours, dailyMinutes, completedHours = 0 } = req.body;

    if (!skillName?.trim() || !totalHours || !dailyMinutes) {
      return res.status(400).json({
        message: 'Skill name, total learning hours, and daily commitment are required',
      });
    }

    const total = Number(totalHours);
    const daily = Number(dailyMinutes);
    const completed = Math.min(total, Math.max(0, Number(completedHours) || 0));

    if (total < 1 || daily < 10) {
      return res.status(400).json({
        message: 'Total hours must be >= 1 and daily commitment >= 10 minutes',
      });
    }

    const goal = await LearningGoal.create({
      user: req.user._id,
      skillName: skillName.trim(),
      totalHours: total,
      dailyMinutes: daily,
      completedHours: completed,
    });

    return res.status(201).json({ goal: formatGoal(goal) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PATCH /api/estimator/:id
router.patch('/:id', protect, async (req, res) => {
  try {
    const goal = await LearningGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: 'Learning plan not found' });
    }
    if (goal.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { totalHours, dailyMinutes, completedHours, addMinutes } = req.body;

    if (totalHours !== undefined && Number(totalHours) >= 1) {
      goal.totalHours = Number(totalHours);
    }
    if (dailyMinutes !== undefined && Number(dailyMinutes) >= 10) {
      goal.dailyMinutes = Number(dailyMinutes);
    }
    if (completedHours !== undefined) {
      goal.completedHours = Math.max(0, Math.min(goal.totalHours, Number(completedHours)));
    }
    if (addMinutes !== undefined) {
      const addedHours = Number(addMinutes) / 60;
      goal.completedHours = Math.max(
        0,
        Math.min(goal.totalHours, Number((goal.completedHours + addedHours).toFixed(2)))
      );
    }

    await goal.save();
    return res.json({ goal: formatGoal(goal) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/estimator/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const goal = await LearningGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: 'Learning plan not found' });
    }
    if (goal.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await goal.deleteOne();
    return res.json({ message: 'Learning plan deleted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;
