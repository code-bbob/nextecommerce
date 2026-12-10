// redux/store.js
import { configureStore } from '@reduxjs/toolkit';
import accessReducer from './accessSlice';
import cartReducer from './cartSlice';
import checkoutReducer from './checkoutSlice';
import { track, gaItem } from '@/lib/analytics';

// Every add-to-cart, wherever it comes from, is reported once here
const analyticsMiddleware = () => (next) => (action) => {
  if (action?.type === 'cart/addToCart' && action.payload) {
    const item = gaItem(action.payload, action.payload.quantity || 1);
    track('add_to_cart', { currency: 'NPR', value: item.price * item.quantity, items: [item] });
  }
  return next(action);
};

const store = configureStore({
  reducer: {
    access: accessReducer,
    cart: cartReducer,
    checkout: checkoutReducer,
  },
  middleware: (getDefault) => getDefault().concat(analyticsMiddleware),
});

export default store;
