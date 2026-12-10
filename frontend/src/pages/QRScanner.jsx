
import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function QRScanner() {
  const [scannerKey, setScannerKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const processingRef = useRef(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'eventhub-qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
      },
      false
    );

    scannerRef.current = scanner;

    scanner.render(
      async (decodedText) => {
        // Camera callbacks can fire repeatedly for the same frame while verification is pending.
        if (processingRef.current) return;

        processingRef.current = true;
        setLoading(true);
        setError('');
        setResult(null);

        try {
          await scanner.clear();

          const response = await api.post('/participants/verify-ticket', {
            ticketToken: decodedText,
          });

          setResult(response.data.participant || response.data);
        } catch (err) {
          setError(
            err.response?.data?.message ||
            'Unable to verify this ticket. Please try again.'
          );
        } finally {
          setLoading(false);
        }
      },
      () => {
        // Ignore normal QR scanning frame errors.
      }
    );

    return () => {
      // Release camera/scanner resources when leaving the page or restarting a scan.
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [scannerKey]);

  const startNewScan = () => {
    setResult(null);
    setError('');
    setLoading(false);
    processingRef.current = false;
    setScannerKey((previous) => previous + 1);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      <main className="ml-64 min-h-screen p-6 md:p-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                <QrCode size={26} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  QR Ticket Scanner
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Scan participant tickets to verify and check them in.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Scan Ticket
              </h2>

              <div
                id="eventhub-qr-reader"
                className="overflow-hidden rounded-xl"
              />

              <p className="mt-4 text-center text-sm text-slate-500">
                Allow camera access and position the QR code inside the frame.
              </p>

              {loading && (
                <p className="mt-4 text-center text-sm font-medium text-indigo-600">
                  Verifying ticket...
                </p>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Check-in Result
              </h2>

              {!result && !error && !loading && (
                <div className="flex min-h-64 flex-col items-center justify-center text-center">
                  <QrCode size={55} className="mb-4 text-slate-300" />
                  <p className="font-medium text-slate-600">
                    Waiting for ticket scan
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    Participant details will appear here.
                  </p>
                </div>
              )}

              {loading && (
                <div className="flex min-h-64 items-center justify-center">
                  <p className="text-sm text-slate-500">
                    Checking ticket details...
                  </p>
                </div>
              )}

              {result && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <CheckCircle size={32} className="text-green-600" />
                    <div>
                      <h3 className="font-bold text-green-800">
                        Check-in Successful
                      </h3>
                      <p className="text-sm text-green-700">
                        Ticket verified successfully.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-green-200 pt-4 text-sm">
                    <div>
                      <p className="text-green-700">Participant</p>
                      <p className="font-semibold text-slate-900">
                        {result.responses?.fullName ||
                          result.responses?.name ||
                          result.participantName ||
                          'Participant'}
                      </p>
                    </div>

                    <div>
                      <p className="text-green-700">Registration ID</p>
                      <p className="font-semibold text-slate-900">
                        {result.registrationId || 'N/A'}
                      </p>
                    </div>

                    <div>
                      <p className="text-green-700">Email</p>
                      <p className="font-semibold text-slate-900">
                        {result.responses?.email || 'N/A'}
                      </p>
                    </div>

                    <div>
                      <p className="text-green-700">Ticket Category</p>
                      <p className="font-semibold text-slate-900">
                        {result.ticketCategoryName ||
                          result.ticketCategory ||
                          'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                  <div className="flex items-center gap-3">
                    <XCircle size={30} className="text-red-600" />
                    <div>
                      <h3 className="font-bold text-red-800">
                        Check-in Failed
                      </h3>
                      <p className="mt-1 text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {(result || error) && (
                <button
                  onClick={startNewScan}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
                >
                  <RefreshCw size={18} />
                  Scan Next Ticket
                </button>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
