import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Copy,
  Check,
  MessageSquare,
  Printer,
  X,
  ExternalLink,
  Users,
  Utensils,
  Clock,
} from 'lucide-react';
import { PlacedOrder, RestaurantConfig } from '../types';
import { createWhatsAppUrl, formatPrice } from '../utils/formatters';

interface OrderSuccessModalProps {
  order: PlacedOrder | null;
  config: RestaurantConfig;
  onClose: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  config,
  onClose,
}) => {
  if (!order) return null;

  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // safe fallback
    }
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(order.whatsappMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleReopenWhatsApp = () => {
    const url = createWhatsAppUrl(config.whatsappNumber, order.whatsappMessage);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-stone-100 max-h-[95vh] flex flex-col animate-in zoom-in-95 duration-250">
        {/* Success Banner */}
        <div className="bg-emerald-600 text-white p-6 text-center relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-emerald-700/60 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-lg mb-3">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h2 className="font-serif-heading text-2xl font-bold">Order Prepared!</h2>
          <p className="text-emerald-100 text-xs mt-1 max-w-xs mx-auto">
            Your order draft has been generated for WhatsApp. Make sure you hit <strong>Send</strong> in WhatsApp to transmit it to our kitchen!
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/60 text-xs font-mono text-emerald-100">
            Order Ref: {order.id}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleReopenWhatsApp}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-3 rounded-xl font-bold text-xs shadow-xs transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Open in WhatsApp</span>
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center justify-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-700 py-2.5 px-3 rounded-xl font-bold text-xs transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied Message!' : 'Copy Order Text'}</span>
            </button>
          </div>

          {/* Pre-filled Message Preview Box */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-1.5">
              <span>Formatted WhatsApp Message:</span>
              <span className="text-[10px] text-stone-400 font-normal">Sent to {config.displayPhone}</span>
            </div>
            <pre className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs text-stone-800 font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
              {order.whatsappMessage}
            </pre>
          </div>

          {/* Optional VIP Community invitation if consent was given */}
          {order.details.marketingConsent && config.offersCommunityLink && (
            <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-bold">
                <Users className="w-4 h-4 text-amber-700" />
                <span>Thank you for joining our foodie circle!</span>
              </div>
              <p className="text-stone-600 text-[11px] leading-tight">
                To receive our secret chef specials and discount coupons directly on WhatsApp, voluntarily join our official community channel below.
              </p>
              <a
                href={config.offersCommunityLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1.5 rounded-xl font-semibold text-xs transition-colors shadow-2xs"
              >
                <span>Join Offers Community</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900"
          >
            Back to Menu
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
