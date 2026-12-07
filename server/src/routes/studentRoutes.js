import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/students?search=&domain=
router.get('/', protect, async (req, res) => {
  try {
    const { search = '', domain = 'All' } = req.query;

    const students = await User.find({ _id: { $ne: req.user._id } })
      .select('-password')
      .sort({ createdAt: -1 });

    const q = search.trim().toLowerCase();

    const filtered = students.filter((student) => {
      const allSkills = [...(student.teachSkills || []), ...(student.learnSkills || [])];

      const matchesDomain =
        domain === 'All' || allSkills.some((s) => s.category === domain);

      if (!matchesDomain) return false;
      if (!q) return true;

      const inProfile =
        student.name.toLowerCase().includes(q) ||
        (student.college || '').toLowerCase().includes(q) ||
        (student.department || '').toLowerCase().includes(q) ||
        (student.interests || []).some((i) => i.toLowerCase().includes(q));

      const inSkills = allSkills.some((s) => s.name.toLowerCase().includes(q));
      return inProfile || inSkills;
    });

    return res.json({ students: filtered });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT /api/students/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, bio, college, department, year, interests } = req.body;
    const user = await User.findById(req.user._id);

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (college !== undefined) user.college = college.trim();
    if (department !== undefined) user.department = department.trim();
    if (year !== undefined) user.year = year.trim();
    if (Array.isArray(interests)) {
      user.interests = interests.map((i) => i.trim()).filter(Boolean);
    }

    await user.save();
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/students/skills
router.post('/skills', protect, async (req, res) => {
  try {
    const { type, name, category, level } = req.body;

    if (!name || !name.trim() || !['teach', 'learn'].includes(type)) {
      return res.status(400).json({ message: 'Valid skill name and type (teach/learn) are required' });
    }

    const user = await User.findById(req.user._id);
    const listField = type === 'teach' ? 'teachSkills' : 'learnSkills';

    const duplicate = user[listField].some(
      (s) => s.name.toLowerCase() === name.trim().toLowerCase()
    );
    if (duplicate) {
      return res.status(400).json({ message: `"${name.trim()}" is already in this list` });
    }

    user[listField].push({
      name: name.trim(),
      category: category || 'Programming & Tech',
      level: level || 'Intermediate',
    });

    await user.save();
    return res.status(201).json({
      teachSkills: user.teachSkills,
      learnSkills: user.learnSkills,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/students/skills/:type/:skillId
router.delete('/skills/:type/:skillId', protect, async (req, res) => {
  try {
    const { type, skillId } = req.params;
    if (!['teach', 'learn'].includes(type)) {
      return res.status(400).json({ message: 'Skill type must be teach or learn' });
    }

    const user = await User.findById(req.user._id);
    const listField = type === 'teach' ? 'teachSkills' : 'learnSkills';

    user[listField] = user[listField].filter((s) => s._id.toString() !== skillId);
    await user.save();

    return res.json({
      teachSkills: user.teachSkills,
      learnSkills: user.learnSkills,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;
