import { CartItem, OrderDetails, PlacedOrder, RestaurantConfig } from '../types';

export function formatPrice(amount: number, currency: string = '₹'): string {
  return `${currency}${amount.toLocaleString('en-IN')}`;
}

export function generateOrderId(): string {
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SW-${dateStr}-${randomSuffix}`;
}

export function buildWhatsAppOrderMessage(
  details: OrderDetails,
  items: CartItem[],
  total: number,
  config: RestaurantConfig
): string {
  // Format Order Type
  let orderTypeLabel = 'Dine-in';
  let detailsText = '';

  if (details.orderType === 'dine-in') {
    orderTypeLabel = 'Dine-in';
    detailsText = details.tableNumber ? `Table #${details.tableNumber}` : 'Table not specified';
  } else if (details.orderType === 'takeaway') {
    orderTypeLabel = 'Takeaway';
    detailsText = 'Counter Pickup';
  } else if (details.orderType === 'delivery') {
    orderTypeLabel = 'Delivery';
    detailsText = details.deliveryAddress || 'Address not provided';
  }

  // Format Items lines: {quantity} x {item_name} - ₹{price}
  const itemLines = items
    .map((ci) => {
      const itemTotal = ci.item.price * ci.quantity;
      const noteStr = ci.specialNote ? ` (Note: ${ci.specialNote})` : '';
      return `${ci.quantity} x ${ci.item.name}${noteStr} - ${config.currency}${itemTotal}`;
    })
    .join('\n');

  const instructionsText = details.specialInstructions?.trim() || 'None';
  const phoneText = details.phone ? `\nPhone: ${details.phone}` : '';
  const marketingText = details.marketingConsent
    ? `\n[Consent: Customer opted-in for special offers & updates]`
    : '';

  // Exact prompt template structure:
  // Hello, I would like to place an order.
  //
  // Customer Name: {name}
  // Order Type: {order_type}
  // Table No / Address: {details}
  //
  // Order:
  // {quantity} x {item_name} - ₹{price}
  //
  // Total Amount: ₹{total}
  //
  // Special Instructions: {instructions}
  //
  // Thank you.

  return `Hello, I would like to place an order.

Customer Name: ${details.customerName.trim()}${phoneText}
Order Type: ${orderTypeLabel}
Table No / Address: ${detailsText}

Order:
${itemLines}

Total Amount: ${config.currency}${total}

Special Instructions: ${instructionsText}${marketingText}

Thank you.`;
}

export function createWhatsAppUrl(phone: string, message: string): string {
  // Clean phone number to digits only
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const encodedMsg = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
}
