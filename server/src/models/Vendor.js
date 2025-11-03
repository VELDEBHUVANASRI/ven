import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

const DocumentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: '',
      trim: true,
    },
    type: {
      type: String,
      default: '',
      trim: true,
    },
    data: {
      type: String,
      default: '',
    },
  },
  {
    _id: false,
  }
);

const VendorSchema = new mongoose.Schema(
  {
    businessName: {
      type: String,
      required: true,
      trim: true,
    },
    personName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailOtp: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    phoneVerified: {
      type: Boolean,
      default: false,
    },
    mobileOtp: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    panDocument: {
      type: DocumentSchema,
      default: () => ({}),
    },
    registrationDocument: {
      type: DocumentSchema,
      default: () => ({}),
    },
    gstDocument: {
      type: DocumentSchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'approved'],
      default: 'pending',
      lowercase: true,
      trim: true,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

VendorSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

export default mongoose.models.Vendor || mongoose.model('Vendor', VendorSchema);
