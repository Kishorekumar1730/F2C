import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  id: string;
  email: string;
  password?: string;
  full_name: string;
  user_type: 'farmer' | 'consumer';
  phone?: string;
  address?: string;
  created_at: Date;
  updated_at: Date;
}

const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false },
  full_name: { type: String, required: true, trim: true },
  user_type: { type: String, enum: ['farmer', 'consumer'], required: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Map _id to id
UserSchema.virtual('id').get(function(this: IUser) {
  return this._id.toHexString();
});

export default mongoose.model<IUser>('User', UserSchema);
