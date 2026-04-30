/*
|-----------------------------------------
| setting up Model for the App
| @author: Toufiquer Rahman<toufiquer.0@gmail.com>
| @copyright: Toufiquer, April, 2026
|-----------------------------------------
*/
import mongoose, { Schema } from 'mongoose';

const orderSchema = new Schema(
  {
    storeId: { type: Schema.Types.ObjectId },
    orderNumber: { type: String, unique: true },
    customer: {
      name: { type: String },
      email: { type: String },
      phone: { type: String },
    },
    items: [
      {
        productId: { type: Schema.Types.ObjectId },
        name: { type: String },
        price: { type: Number },
        quantity: { type: Number },
        variant: {
          name: { type: String },
          option: { type: String },
        },
      },
    ],
    totalAmount: { type: Number },
    discountAmount: { type: Number, default: 0 },
    finalAmount: { type: Number },
    paymentMethod: { type: String, enum: ['cod', 'online'] },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    deliveryStatus: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    shippingAddress: {
      address: { type: String },
      city: { type: String },
      postalCode: { type: String },
      country: { type: String },
    },
    notes: { type: String },
    author_email: { type: String },
  },
  { _id: true, timestamps: true },
);

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
