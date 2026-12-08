import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const skillItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'Programming & Tech', trim: true },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, 'Please provide a valid email'],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    bio: { type: String, default: '' },
    college: { type: String, default: '', trim: true },
    department: { type: String, default: '', trim: true },
    year: { type: String, default: '3rd Year', trim: true },
    interests: { type: [String], default: [] },
    teachSkills: { type: [skillItemSchema], default: [] },
    learnSkills: { type: [skillItemSchema], default: [] },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
