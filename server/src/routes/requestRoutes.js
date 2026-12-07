import express from 'express';
import ExchangeRequest from '../models/ExchangeRequest.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/requests
router.get('/', protect, async (req, res) => {
  try {
    const incoming = await ExchangeRequest.find({ receiver: req.user._id })
      .populate('sender', 'name email college department')
      .populate('receiver', 'name email college department')
      .sort({ createdAt: -1 });

    const outgoing = await ExchangeRequest.find({ sender: req.user._id })
      .populate('sender', 'name email college department')
      .populate('receiver', 'name email college department')
      .sort({ createdAt: -1 });

    return res.json({ incoming, outgoing });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/requests
router.post('/', protect, async (req, res) => {
  try {
    const { receiverId, offeredSkill, requestedSkill, message = '' } = req.body;

    if (!receiverId || !offeredSkill?.trim() || !requestedSkill?.trim()) {
      return res.status(400).json({
        message: 'Receiver, offered skill, and requested skill are required',
      });
    }

    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot send an exchange request to yourself' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'Recipient student not found' });
    }

    const existingPending = await ExchangeRequest.findOne({
      sender: req.user._id,
      receiver: receiverId,
      offeredSkill: offeredSkill.trim(),
      requestedSkill: requestedSkill.trim(),
      status: 'pending',
    });

    if (existingPending) {
      return res.status(400).json({
        message: 'You already have a pending request for these skills with this student',
      });
    }

    const created = await ExchangeRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      offeredSkill: offeredSkill.trim(),
      requestedSkill: requestedSkill.trim(),
      message: message.trim(),
    });

    const populated = await ExchangeRequest.findById(created._id)
      .populate('sender', 'name email college department')
      .populate('receiver', 'name email college department');

    return res.status(201).json({ request: populated });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PATCH /api/requests/:id  (accept or reject)
router.patch('/:id', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or rejected' });
    }

    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Exchange request not found' });
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the recipient can respond to this request' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: `Request is already ${request.status}` });
    }

    request.status = status;
    await request.save();

    const populated = await ExchangeRequest.findById(request._id)
      .populate('sender', 'name email college department')
      .populate('receiver', 'name email college department');

    return res.json({ request: populated });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/requests/:id  (cancel outgoing pending request)
router.delete('/:id', protect, async (req, res) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Exchange request not found' });
    }

    if (request.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the sender can cancel this request' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be cancelled' });
    }

    await request.deleteOne();
    return res.json({ message: 'Request cancelled' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;
