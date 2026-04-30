/*
|-----------------------------------------
| setting up Model for the App
| @author: Toufiquer Rahman<toufiquer.0@gmail.com>
| @copyright: Toufiquer, April, 2026
|-----------------------------------------
*/

import mongoose, { Schema } from 'mongoose';

const productSchema = new Schema(
  {
    storeId: { type: String },
    name: { type: String },
    slug: { type: String, unique: true },
    description: { type: String },
    price: { type: Number },
    discountPrice: { type: Number },
    sku: { type: String },
    stock: { type: Number, default: 0 },
    category: [{ type: String }],
    tags: [{ type: String }],
    mediaIds: [{ type: String }],
    variants: [{ type: String }],
    status: {
      type: String,
      enum: ['active', 'draft', 'archived'],
      default: 'draft',
    },
    author_email: { type: String },
  },
  { _id: true, timestamps: true },
);

export default mongoose.models.Product || mongoose.model('Product', productSchema);
