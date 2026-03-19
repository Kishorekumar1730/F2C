import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  id: string;
  consumer_id: mongoose.Types.ObjectId;
  product_id: mongoose.Types.ObjectId;
  farmer_id: mongoose.Types.ObjectId;
  quantity: number;
  total_price: number;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

const OrderSchema: Schema = new Schema({
  consumer_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  product_id: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  farmer_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quantity: { type: Number, required: true, min: 1 },
  total_price: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['pending', 'completed', 'cancelled'], default: 'pending', index: true },
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Map _id to id
OrderSchema.virtual('id').get(function(this: IOrder) {
  return this._id.toHexString();
});

export default mongoose.model<IOrder>('Order', OrderSchema);
