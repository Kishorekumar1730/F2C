import mongoose, { Schema, Document } from 'mongoose';

export interface IProductImage extends Document {
  id: string;
  product_id?: mongoose.Types.ObjectId;
  farmer_id: mongoose.Types.ObjectId;
  image_url: string;
  file_name: string;
  file_size?: number;
  content_type?: string;
  is_primary: boolean;
  created_at: Date;
  updated_at: Date;
}

const ProductImageSchema: Schema = new Schema({
  product_id: { type: Schema.Types.ObjectId, ref: 'Product', index: true },
  farmer_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  image_url: { type: String, required: true },
  file_name: { type: String, required: true },
  file_size: { type: Number },
  content_type: { type: String },
  is_primary: { type: Boolean, default: false },
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Map _id to id
ProductImageSchema.virtual('id').get(function(this: IProductImage) {
  return this._id.toHexString();
});

export default mongoose.model<IProductImage>('ProductImage', ProductImageSchema);
