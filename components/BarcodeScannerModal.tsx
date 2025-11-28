import React, { useEffect, useRef, useState } from 'react';

interface BarcodeScannerModalProps {
  onClose: () => void;
  onScan: (decodedText: string) => void;
}

// Declare the global Html5Qrcode variable provided by the script in index.html
declare const Html5Qrcode: any;

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({ onClose, onScan }) => {
  const scannerRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const startScanner = async () => {
      try {
        const html5QrCode = new Html5Qrcode("reader");
        scannerRef.current = html5QrCode;

        // Configuration optimized for barcodes (often 1D and wide)
        const config = { 
            fps: 30, 
            qrbox: { width: 250, height: 150 }, // Rectangular box better for barcodes
            aspectRatio: 1.0,
            experimentalFeatures: {
                useBarCodeDetectorIfSupported: true// Disabled to evaluate performance
            }
        };
        
        await html5QrCode.start(
          { facingMode: "environment" }, 
          config, 
          (decodedText: string) => {
            // Success callback
            // Stop scanning immediately after success to prevent multiple triggers
            html5QrCode.stop().then(() => {
                onScan(decodedText);
            }).catch((err: any) => {
                console.error("Failed to stop scanner", err);
                onScan(decodedText); // Still trigger scan even if stop fails
            });
          },
          (errorMessage: string) => {
            // Error callback (called for every frame that doesn't have a code)
            // We ignore this to avoid log spam
          }
        );
        setLoading(false);
      } catch (err) {
        console.error("Error starting scanner", err);
        setError("Could not access camera. Please ensure you have granted permission.");
        setLoading(false);
      }
    };

    // Small timeout to ensure DOM element is ready
    const timer = setTimeout(() => {
        startScanner();
    }, 100);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        if (scannerRef.current.isScanning) {
            scannerRef.current.stop().catch((err: any) => console.error("Cleanup stop error", err));
        }
        scannerRef.current.clear();
      }
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70] animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 relative flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <i className="fas fa-barcode"></i> Scan Barcode
            </h3>
            <button 
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
                <i className="fas fa-times text-xl"></i>
            </button>
        </div>

        <div className="w-full bg-black rounded-lg overflow-hidden relative min-h-[300px] flex items-center justify-center border-4 border-gray-100">
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
                    <i className="fas fa-spinner fa-spin text-3xl mb-2"></i>
                    <p>Starting Camera...</p>
                </div>
            )}
            {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 z-10 p-4 text-center">
                    <i className="fas fa-exclamation-triangle text-3xl mb-2"></i>
                    <p>{error}</p>
                </div>
            )}
            <div id="reader" className="w-full h-full object-cover"></div>
        </div>

        <div className="mt-4 text-center">
            <p className="font-semibold text-gray-700">Point camera at a barcode</p>
            <p className="text-xs text-gray-500 mt-1">Code will be added to search bar automatically.</p>
        </div>
      </div>
    </div>
  );
};