import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  Utensils,
  ShoppingBag,
  Truck,
  User,
  Phone,
  MapPin,
  FileText,
  Gift,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Users,
} from 'lucide-react';
import { CartItem, OrderDetails, OrderType, PlacedOrder, RestaurantConfig } from '../types';
import { buildWhatsAppOrderMessage, createWhatsAppUrl, formatPrice, generateOrderId } from '../utils/formatters';

interface OrderFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  config: RestaurantConfig;
  defaultTableNumber: string | null;
  onOrderPlaced: (order: PlacedOrder) => void;
}

export const OrderFormModal: React.FC<OrderFormModalProps> = ({
  isOpen,
  onClose,
  items,
  config,
  defaultTableNumber,
  onOrderPlaced,
}) => {
  if (!isOpen) return null;

  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<OrderType>(
    defaultTableNumber ? 'dine-in' : 'dine-in'
  );
  const [tableNumber, setTableNumber] = useState(defaultTableNumber || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  // Must NOT be pre-checked
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [errors, setErrors] = useState<{
    customerName?: string;
    tableNumber?: string;
    deliveryAddress?: string;
    phone?: string;
  }>({});

  // Subtotal & Fee calculations
  const subtotal = items.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);
  const taxAmount = Math.round((subtotal * config.taxRatePercent) / 100);

  let extraFee = 0;
  let extraFeeLabel = '';
  if (orderType === 'delivery') {
    extraFee = config.deliveryFee;
    extraFeeLabel = 'Delivery Fee';
  } else if (orderType === 'takeaway') {
    extraFee = config.packagingFee;
    extraFeeLabel = 'Packaging Fee';
  }

  const grandTotal = subtotal + taxAmount + extraFee;

  const validate = (): boolean => {
    const errs: typeof errors = {};

    if (!customerName.trim()) {
      errs.customerName = 'Please enter your name';
    }

    if (orderType === 'dine-in' && !tableNumber.trim()) {
      errs.tableNumber = 'Please enter your table number';
    }

    if (orderType === 'delivery') {
      if (!deliveryAddress.trim()) {
        errs.deliveryAddress = 'Please enter your complete delivery address';
      }
      if (!phone.trim()) {
        errs.phone = 'Phone number is required for delivery coordination';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePlaceOrderWhatsApp = () => {
    if (!validate()) return;

    const orderDetails: OrderDetails = {
      customerName: customerName.trim(),
      orderType,
      tableNumber: orderType === 'dine-in' ? tableNumber.trim() : undefined,
      deliveryAddress: orderType === 'delivery' ? deliveryAddress.trim() : undefined,
      phone: phone.trim() || undefined,
      specialInstructions: specialInstructions.trim() || undefined,
      marketingConsent,
    };

    // Format WhatsApp message according to exact prompt template
    const message = buildWhatsAppOrderMessage(orderDetails, items, grandTotal, config);
    const whatsappUrl = createWhatsAppUrl(config.whatsappNumber, message);

    const orderRecord: PlacedOrder = {
      id: generateOrderId(),
      timestamp: Date.now(),
      items: items.map((ci) => ({
        name: ci.item.name,
        quantity: ci.quantity,
        price: ci.item.price,
        isVeg: ci.item.isVeg,
      })),
      details: orderDetails,
      subtotal,
      tax: taxAmount,
      extraFee,
      total: grandTotal,
      status: 'sent_to_whatsapp',
      whatsappMessage: message,
    };

    // Open WhatsApp in a new tab / app directly
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    // Notify parent to record order & show confirmation
    onOrderPlaced(orderRecord);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-stone-100 max-h-[95vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-heading font-bold text-stone-900 text-lg sm:text-xl leading-tight">
                Review & Place Order
              </h2>
              <p className="text-xs text-stone-500">
                Direct WhatsApp Ordering to {config.name}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-stone-200/70 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Order Type Selector */}
          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-2">
              Select Order Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {/* Dine-in */}
              <button
                type="button"
                onClick={() => setOrderType('dine-in')}
                className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1.5 ${
                  orderType === 'dine-in'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 shadow-xs'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <Utensils
                  className={`w-5 h-5 ${
                    orderType === 'dine-in' ? 'text-amber-600' : 'text-stone-400'
                  }`}
                />
                <span className="text-xs font-bold">Dine-in</span>
              </button>

              {/* Takeaway */}
              <button
                type="button"
                onClick={() => setOrderType('takeaway')}
                className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1.5 ${
                  orderType === 'takeaway'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 shadow-xs'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <ShoppingBag
                  className={`w-5 h-5 ${
                    orderType === 'takeaway' ? 'text-amber-600' : 'text-stone-400'
                  }`}
                />
                <span className="text-xs font-bold">Takeaway</span>
              </button>

              {/* Delivery */}
              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1.5 ${
                  orderType === 'delivery'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900 shadow-xs'
                    : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
              >
                <Truck
                  className={`w-5 h-5 ${
                    orderType === 'delivery' ? 'text-amber-600' : 'text-stone-400'
                  }`}
                />
                <span className="text-xs font-bold">Delivery</span>
              </button>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-3.5">
            {/* Customer Name */}
            <div>
              <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1">
                <User className="w-3.5 h-3.5 text-stone-400" />
                Customer Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.customerName) setErrors({ ...errors, customerName: undefined });
                }}
                placeholder="e.g., Satya Sharma"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-stone-800 transition-all ${
                  errors.customerName
                    ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-500'
                    : 'border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500'
                } focus:outline-hidden`}
              />
              {errors.customerName && (
                <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.customerName}
                </p>
              )}
            </div>

            {/* Table Number (If Dine-in) */}
            {orderType === 'dine-in' && (
              <div>
                <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1">
                  <Utensils className="w-3.5 h-3.5 text-stone-400" />
                  Table Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => {
                    setTableNumber(e.target.value);
                    if (errors.tableNumber) setErrors({ ...errors, tableNumber: undefined });
                  }}
                  placeholder="e.g., Table 4 or T-12"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-stone-800 transition-all ${
                    errors.tableNumber
                      ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-500'
                      : 'border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500'
                  } focus:outline-hidden`}
                />
                {errors.tableNumber && (
                  <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.tableNumber}
                  </p>
                )}
              </div>
            )}

            {/* Delivery Address (If Delivery) */}
            {orderType === 'delivery' && (
              <div>
                <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-stone-400" />
                  Delivery Address & Landmarks <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (errors.deliveryAddress) setErrors({ ...errors, deliveryAddress: undefined });
                  }}
                  placeholder="Flat/House No, Building, Street, Landmark, Pincode"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-stone-800 transition-all ${
                    errors.deliveryAddress
                      ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-500'
                      : 'border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500'
                  } focus:outline-hidden`}
                />
                {errors.deliveryAddress && (
                  <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.deliveryAddress}
                  </p>
                )}
              </div>
            )}

            {/* Phone Number (Optional for dine-in, Required for delivery) */}
            <div>
              <label className="text-xs font-semibold text-stone-700 flex items-center justify-between mb-1">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  Phone Number {orderType === 'delivery' ? <span className="text-rose-500">*</span> : <span className="text-stone-400 text-[10px] font-normal">(Optional)</span>}
                </span>
                <span className="text-[10px] text-stone-400">Used strictly for order updates</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors({ ...errors, phone: undefined });
                }}
                placeholder="e.g., 9876543210"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-stone-800 transition-all ${
                  errors.phone
                    ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-500'
                    : 'border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500'
                } focus:outline-hidden`}
              />
              {errors.phone && (
                <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.phone}
                </p>
              )}
            </div>

            {/* Special Instructions */}
            <div>
              <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1">
                <FileText className="w-3.5 h-3.5 text-stone-400" />
                Special Cooking Instructions (Optional)
              </label>
              <input
                type="text"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g., Less spicy, no peanuts, serve drinks with ice"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm text-stone-800 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden transition-all"
              />
            </div>
          </div>

          {/* Optional Offers and Marketing section */}
          <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">🎁</span>
              <h3 className="font-bold text-xs text-amber-900 uppercase tracking-wider">
                Get Special Offers & Updates
              </h3>
            </div>

            {/* Explicit UNCHECKED checkbox */}
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                id="marketing-consent-checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="mt-1 w-4 h-4 rounded-md border-amber-300 text-amber-600 focus:ring-amber-500 shrink-0"
              />
              <span className="text-xs text-stone-700 leading-relaxed font-medium">
                I agree to receive optional offers and updates from {config.name}.
              </span>
            </label>

            <p className="text-[11px] text-stone-500 leading-normal pl-7">
              We respect your privacy. We never share your phone number with third parties or add you to WhatsApp groups without your explicit voluntary action.
            </p>

            {/* Voluntary community button if link configured */}
            {config.offersCommunityLink && (
              <div className="pt-2 border-t border-amber-200/50 pl-7">
                <a
                  href={config.offersCommunityLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Join Our Offers Community</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </div>
            )}
          </div>

          {/* Order Summary Recap */}
          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-2 text-xs">
            <div className="font-bold text-stone-800 text-xs uppercase tracking-wider mb-1">
              Order Breakdown
            </div>
            {items.map((ci) => (
              <div key={ci.item.id} className="flex justify-between text-stone-600">
                <span>
                  {ci.quantity} x {ci.item.name}
                </span>
                <span className="font-medium">
                  {formatPrice(ci.item.price * ci.quantity, config.currency)}
                </span>
              </div>
            ))}
            <div className="border-t border-stone-200 pt-2 space-y-1">
              <div className="flex justify-between text-stone-500">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal, config.currency)}</span>
              </div>
              <div className="flex justify-between text-stone-500">
                <span>GST ({config.taxRatePercent}%)</span>
                <span>{formatPrice(taxAmount, config.currency)}</span>
              </div>
              {extraFee > 0 && (
                <div className="flex justify-between text-stone-500">
                  <span>{extraFeeLabel}</span>
                  <span>{formatPrice(extraFee, config.currency)}</span>
                </div>
              )}
              <div className="border-t border-stone-200 pt-1.5 flex justify-between font-bold text-stone-900 text-sm">
                <span>Total Payable</span>
                <span className="text-amber-800 font-extrabold text-base">
                  {formatPrice(grandTotal, config.currency)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Submit Action */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 shrink-0 space-y-2">
          <button
            onClick={handlePlaceOrderWhatsApp}
            className="w-full flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white px-6 py-4 rounded-2xl font-bold text-sm shadow-md transition-all"
          >
            <MessageSquare className="w-5 h-5 fill-white/20" />
            <span>Place Order on WhatsApp</span>
            <span className="bg-emerald-700/80 px-2.5 py-0.5 rounded-lg text-xs font-extrabold ml-1">
              {formatPrice(grandTotal, config.currency)}
            </span>
          </button>

          <p className="text-[11px] text-stone-500 text-center flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            WhatsApp will open with your formatted order. You can review and click send.
          </p>
        </div>
      </div>
    </div>
  );
};
