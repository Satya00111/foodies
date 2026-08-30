import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  QrCode,
  Download,
  Printer,
  Copy,
  Check,
  Sparkles,
  Utensils,
  Smartphone,
  Layers,
  Palette,
} from 'lucide-react';
import { RestaurantConfig } from '../types';

interface QRGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: RestaurantConfig;
  currentTable: string | null;
}

type QRTemplate = 'table-tent' | 'counter-stand' | 'sticker';

export const QRGeneratorModal: React.FC<QRGeneratorModalProps> = ({
  isOpen,
  onClose,
  config,
  currentTable,
}) => {
  if (!isOpen) return null;

  const [tableNumber, setTableNumber] = useState(currentTable || '');
  const [template, setTemplate] = useState<QRTemplate>('table-tent');
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Compute final URL
  const baseUrl = config.menuUrl || window.location.origin;
  const urlObj = new URL(baseUrl);
  if (tableNumber.trim()) {
    urlObj.searchParams.set('table', tableNumber.trim());
  } else {
    urlObj.searchParams.delete('table');
  }
  const fullMenuUrl = urlObj.toString();

  // Generate QR Code onto Canvas & DataUrl
  useEffect(() => {
    QRCode.toDataURL(
      fullMenuUrl,
      {
        width: 600,
        margin: 2,
        color: {
          dark: '#1c1917', // rich warm black
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
      },
      (err, url) => {
        if (!err && url) {
          setQrDataUrl(url);
        }
      }
    );
  }, [fullMenuUrl]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    const filename = tableNumber
      ? `${config.name.replace(/\s+/g, '_')}_Table_${tableNumber}_QR.png`
      : `${config.name.replace(/\s+/g, '_')}_Menu_QR.png`;
    a.download = filename;
    a.click();
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(fullMenuUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-stone-100 max-h-[95vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow-xs">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-heading font-bold text-stone-900 text-lg sm:text-xl leading-tight">
                Digital Menu QR Studio
              </h2>
              <p className="text-xs text-stone-500">
                Generate high-resolution printable table standees & posters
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

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Controls row: Table number & Template */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Table Specific QR (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. 4 or leave empty for general"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800 font-semibold"
                />
                {tableNumber && (
                  <button
                    onClick={() => setTableNumber('')}
                    className="text-xs text-stone-500 hover:text-stone-700 px-2 py-1 bg-stone-100 rounded-lg"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Display Format
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-stone-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setTemplate('table-tent')}
                  className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                    template === 'table-tent'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Table Tent
                </button>
                <button
                  type="button"
                  onClick={() => setTemplate('counter-stand')}
                  className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                    template === 'counter-stand'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Counter
                </button>
                <button
                  type="button"
                  onClick={() => setTemplate('sticker')}
                  className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                    template === 'sticker'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Sticker
                </button>
              </div>
            </div>
          </div>

          {/* Printable Standee Preview Container */}
          <div className="bg-stone-100 p-4 rounded-2xl flex items-center justify-center">
            {/* The actual Printable card */}
            <div
              id="printable-qr-zone"
              className={`bg-white border-2 border-stone-800 rounded-3xl p-6 shadow-md text-center max-w-xs w-full flex flex-col items-center justify-between ${
                template === 'table-tent' ? 'min-h-[380px]' : template === 'counter-stand' ? 'min-h-[340px]' : 'min-h-[280px]'
              }`}
            >
              {/* Header brand */}
              <div>
                <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center mx-auto mb-2 shadow-xs">
                  <Utensils className="w-5 h-5" />
                </div>
                <h3 className="font-serif-heading font-bold text-xl text-stone-900 leading-tight">
                  {config.name}
                </h3>
                <p className="text-[10px] text-stone-500 max-w-[200px] mx-auto mt-0.5">
                  {config.tagline}
                </p>

                {tableNumber ? (
                  <div className="mt-2 inline-flex items-center gap-1 bg-amber-100 text-amber-900 font-extrabold text-xs px-3 py-1 rounded-full border border-amber-300">
                    <span>TABLE #{tableNumber}</span>
                  </div>
                ) : (
                  <div className="mt-2 inline-flex items-center gap-1 bg-stone-100 text-stone-700 font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                    <span>DIGITAL MENU & ORDERING</span>
                  </div>
                )}
              </div>

              {/* High-res QR code image */}
              <div className="my-3 p-2 bg-white rounded-2xl border border-stone-200 shadow-xs">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Digital Menu QR Code"
                    className="w-40 h-40 object-contain mx-auto"
                  />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center text-xs text-stone-400">
                    Generating QR...
                  </div>
                )}
              </div>

              {/* Instructions footer */}
              <div>
                <p className="text-xs font-bold text-stone-800 flex items-center justify-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-amber-600" />
                  <span>Scan with Phone Camera</span>
                </p>
                <p className="text-[10px] text-stone-500 mt-0.5">
                  Browse Menu • Add to Cart • Order on WhatsApp
                </p>
              </div>
            </div>
          </div>

          {/* URL text display & copy */}
          <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="text-[10px] text-stone-400 block uppercase font-semibold">QR Target Link</span>
              <span className="text-xs font-mono text-stone-700 truncate block">
                {fullMenuUrl}
              </span>
            </div>
            <button
              onClick={handleCopyUrl}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-700 transition-colors shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-semibold text-stone-600 hover:text-stone-900"
          >
            Close
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 px-4 py-2.5 rounded-xl font-bold text-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Standee</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
