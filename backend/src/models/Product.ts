import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  id: string;
  farmer_id: mongoose.Types.ObjectId;
  name: string;
  description: string;
  price: number;
  quantity: number;
  unit: string;
  image_url?: string;
  created_at: Date;
  updated_at: Date;
}

const ProductSchema: Schema = new Schema({
  farmer_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
  image_url: { type: String },
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Map _id to id
ProductSchema.virtual('id').get(function(this: IProduct) {
  return this._id.toHexString();
});

export default mongoose.model<IProduct>('Product', ProductSchema);
