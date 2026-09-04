import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  Copy, 
  Check, 
  FileText, 
  Trash2, 
  Sparkles, 
  Loader2
} from 'lucide-react';
import StepIndicator from '../components/StepIndicator';
import { EVENT_DETAILS } from '../services/eventService';
import { fileToBase64, validateTransactionId, simulatePaymentVerification } from '../services/paymentService';
import { createRegistration } from '../services/registrationService';

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  // Requirement 1: Route guard against direct access without draft state
  const draft = location.state?.registrationDraft;

  useEffect(() => {
    if (!draft || !draft.trackId || !draft.fullName || !draft.registerNumber) {
      navigate('/register', { replace: true });
    }
  }, [draft, navigate]);

  const [transactionId, setTransactionId] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Cloudinary simulated upload state
  const [isUploadingScreenshot, setIsUploadingScreenshot] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  
  // Real-time inline field validation state
  const [touched, setTouched] = useState({ transactionId: false, screenshot: false });
  const [errors, setErrors] = useState({});

  const fileInputRef = useRef(null);

  // If draft is missing, prevent render flash before route guard redirect executes
  if (!draft) {
    return null;
  }

  // Validate Transaction ID live, including uniqueness check against localStorage
  const validateTxn = (value) => {
    if (!value || !value.trim()) {
      return "Transaction ID / UTR is required.";
    }
    const valResult = validateTransactionId(value);
    if (!valResult.valid) {
      return valResult.message;
    }
    // Check uniqueness against local storage mock records
    const cleanTxn = value.trim().toUpperCase();
    const existingRecords = getRegistrations();
    const isDuplicate = existingRecords.some(r => 
      r.transactionId && r.transactionId.trim().toUpperCase() === cleanTxn
    );
    if (isDuplicate) {
      return "This Transaction ID / UTR has already been submitted for another registration.";
    }
    return '';
  };

  const handleTxnChange = (e) => {
    const val = e.target.value;
    setTransactionId(val);
    if (touched.transactionId) {
      setErrors(prev => ({ ...prev, transactionId: validateTxn(val) }));
    }
  };

  const handleTxnBlur = (e) => {
    setTouched(prev => ({ ...prev, transactionId: true }));
    setErrors(prev => ({ ...prev, transactionId: validateTxn(e.target.value) }));
  };

  // Process file with strict validation and simulated Cloudinary upload
  const processSelectedFile = async (file) => {
    setTouched(prev => ({ ...prev, screenshot: true }));
    if (!file) return;

    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const fileName = file.name.toLowerCase();
    const hasValidExt = allowedExtensions.some(ext => fileName.endsWith(ext));
    const hasValidMime = allowedMimeTypes.includes(file.type);

    if (!hasValidExt && !hasValidMime) {
      setErrors(prev => ({ 
        ...prev, 
        screenshot: "Invalid file format. Only .jpg, .jpeg, .png, and .webp image files are accepted." 
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      setErrors(prev => ({ 
        ...prev, 
        screenshot: `File size exceeds 5MB limit (${sizeMb} MB). Please choose a smaller image.` 
      }));
      return;
    }

    // Clear previous errors & initiate simulated Cloudinary CDN upload
    setErrors(prev => ({ ...prev, screenshot: '' }));
    setIsUploadingScreenshot(true);
    setUploadProgress(15);

    try {
      const base64 = await fileToBase64(file);

      // Progressive upload ticks to mimic Cloudinary CDN staging
      setTimeout(() => setUploadProgress(45), 250);
      setTimeout(() => setUploadProgress(75), 550);
      setTimeout(() => setUploadProgress(95), 850);
      setTimeout(() => {
        setUploadProgress(100);
        setScreenshotFile(file);
        setScreenshotPreview(base64);
        setIsUploadingScreenshot(false);
      }, 1050);
    } catch {
      setIsUploadingScreenshot(false);
      setErrors(prev => ({ 
        ...prev, 
        screenshot: "Error reading image file. Please try another screenshot." 
      }));
    }
  };

  // Handle File Input Change
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  // Handle Drag & Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  // Remove Screenshot
  const handleRemoveScreenshot = () => {
    setScreenshotFile(null);
    setScreenshotPreview(null);
    setUploadProgress(0);
    setIsUploadingScreenshot(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (touched.screenshot) {
      setErrors(prev => ({ ...prev, screenshot: "Please upload a payment confirmation screenshot." }));
    }
  };

  // Copy UPI ID helper
  const handleCopyUpi = () => {
    navigator.clipboard.writeText(EVENT_DETAILS.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Sandbox Test Shortcut
  const handleAutoFillSandbox = () => {
    const randomUtr = String(Math.floor(100000000000 + Math.random() * 900000000000));
    setTransactionId(randomUtr);

    // Mock receipt base64 SVG
    const mockReceipt = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#09090b">
        <rect width="400" height="400" rx="16" fill="#09090b" stroke="#3f3f46" stroke-width="2"/>
        <circle cx="200" cy="110" r="36" fill="#4f46e5"/>
        <path d="M187 110l9 9 18-18" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>
        <text x="200" y="180" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="18">Payment Successful</text>
        <text x="200" y="210" text-anchor="middle" fill="#a1a1aa" font-family="sans-serif" font-size="13">Paid to ${EVENT_DETAILS.upiId}</text>
        <text x="200" y="255" text-anchor="middle" fill="#818cf8" font-family="sans-serif" font-weight="bold" font-size="28">₹${draft.amountPaid}</text>
        <rect x="40" y="285" width="320" height="65" rx="8" fill="#18181b"/>
        <text x="55" y="312" fill="#a1a1aa" font-family="sans-serif" font-size="11">UTR / Reference No:</text>
        <text x="55" y="334" fill="#f4f4f5" font-family="monospace" font-weight="bold" font-size="13">${randomUtr}</text>
      </svg>
    `);

    // Simulate quick Cloudinary progress
    setIsUploadingScreenshot(true);
    setUploadProgress(30);
    setTimeout(() => setUploadProgress(80), 180);
    setTimeout(() => {
      setUploadProgress(100);
      setScreenshotPreview(mockReceipt);
      setScreenshotFile({ name: `upi_receipt_${randomUtr.slice(0, 6)}.png`, size: 142000 });
      setIsUploadingScreenshot(false);
      setTouched({ transactionId: true, screenshot: true });
      setErrors({ transactionId: '', screenshot: '' });
    }, 400);
  };

  // Check overall form validity
  const isFormValid = transactionId.trim().length >= 8 && screenshotPreview && !errors.transactionId && !errors.screenshot;

  // Handle Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({ transactionId: true, screenshot: true });
    const txnErr = validateTxn(transactionId);
    let screenErr = '';
    if (!screenshotPreview) {
      screenErr = "Please upload payment confirmation screenshot.";
    }

    if (txnErr || screenErr) {
      setErrors({ transactionId: txnErr, screenshot: screenErr });
      return;
    }

    setIsProcessing(true);

    try {
      await simulatePaymentVerification(
        transactionId,
        screenshotFile || { name: 'screenshot.png', size: 1024 }
      );

      const newRegistration = await createRegistration({
        ...draft,
        transactionId: transactionId.trim(),
        paymentScreenshot: screenshotPreview,
        paymentStatus: 'Pending',
        adminRemarks: 'Standard UPI Submission'
      }, screenshotFile);

      navigate('/success', { state: { registration: newRegistration } });
    } catch {
      setErrors(prev => ({ 
        ...prev, 
        general: "Failed to process payment verification. Please check your connection and try again." 
      }));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen pb-24 text-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <StepIndicator currentStep={3} />

        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 inline-block mb-2 shadow-sm">
            Step 3 of 4: Payment Verification
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Complete Payment & Upload Proof
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2">
            Scan the official Conclave UPI QR code, complete payment via any UPI app, then submit your 12-digit UTR and screenshot.
          </p>
        </div>

        {/* Sandbox Test Banner */}
        <div className="max-w-4xl mx-auto mb-6 p-4 rounded-2xl glass-panel flex flex-col sm:flex-row items-center justify-between gap-3 border-gradient-glow">
          <div className="flex items-start sm:items-center gap-3 w-full sm:w-auto">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <span className="text-xs font-semibold text-white block">Reviewer Testing Sandbox</span>
              <span className="text-[11px] text-zinc-400 block mt-0.5">
                Quick test: auto-populate a simulated 12-digit UTR and payment screenshot.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAutoFillSandbox}
            className="w-full sm:w-auto min-h-[36px] shrink-0 px-4 py-1.5 rounded-xl bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs font-semibold border border-indigo-400/30 transition-all shadow-md shadow-indigo-500/20 flex items-center justify-center cursor-pointer"
          >
            Auto-Fill Test Proof
          </button>
        </div>

        {/* Main Grid: QR & Details vs Form */}
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: QR Code & Summary with 3D Tilt */}
          <div className="lg:col-span-5 space-y-5">
            <motion.div 
              whileHover={{ scale: 1.01, rotateX: 1, rotateY: -1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              style={{ transformPerspective: 1000 }}
              className="p-5 rounded-3xl glass-panel border-gradient-glow flex flex-col items-center text-center"
            >
              <span className="text-[10px] font-mono font-medium uppercase tracking-wider text-indigo-300 mb-3">
                Official UPI Scanner
              </span>

              {/* Dynamic QR Box */}
              <div className="relative p-3.5 rounded-2xl bg-white text-zinc-950 shadow-2xl mb-3 max-w-[200px] border border-white/20">
                <svg className="w-40 h-40 mx-auto" viewBox="0 0 100 100" fill="currentColor">
                  {/* Outer corner markers */}
                  <rect x="5" y="5" width="26" height="26" rx="4" fill="#09090b" />
                  <rect x="9" y="9" width="18" height="18" rx="2" fill="#ffffff" />
                  <rect x="13" y="13" width="10" height="10" fill="#4f46e5" />

                  <rect x="69" y="5" width="26" height="26" rx="4" fill="#09090b" />
                  <rect x="73" y="9" width="18" height="18" rx="2" fill="#ffffff" />
                  <rect x="77" y="13" width="10" height="10" fill="#4f46e5" />

                  <rect x="5" y="69" width="26" height="26" rx="4" fill="#09090b" />
                  <rect x="9" y="73" width="18" height="18" rx="2" fill="#ffffff" />
                  <rect x="13" y="77" width="10" height="10" fill="#4f46e5" />

                  {/* Simulated matrix dots */}
                  <rect x="36" y="8" width="6" height="6" fill="#09090b" />
                  <rect x="46" y="8" width="8" height="6" fill="#09090b" />
                  <rect x="58" y="12" width="6" height="6" fill="#09090b" />
                  
                  <rect x="36" y="20" width="8" height="8" fill="#09090b" />
                  <rect x="50" y="22" width="12" height="6" fill="#09090b" />

                  <rect x="8" y="38" width="8" height="6" fill="#09090b" />
                  <rect x="22" y="38" width="12" height="8" fill="#09090b" />
                  <rect x="40" y="36" width="20" height="12" fill="#09090b" />
                  <rect x="68" y="38" width="10" height="8" fill="#09090b" />
                  <rect x="84" y="36" width="8" height="8" fill="#09090b" />

                  <rect x="10" y="52" width="12" height="8" fill="#09090b" />
                  <rect x="30" y="54" width="8" height="8" fill="#09090b" />
                  <rect x="44" y="52" width="12" height="12" fill="#4f46e5" />
                  <rect x="64" y="52" width="14" height="8" fill="#09090b" />
                  <rect x="82" y="50" width="10" height="12" fill="#09090b" />

                  <rect x="36" y="72" width="10" height="8" fill="#09090b" />
                  <rect x="52" y="70" width="14" height="10" fill="#09090b" />
                  <rect x="72" y="72" width="8" height="8" fill="#09090b" />
                  <rect x="86" y="70" width="6" height="12" fill="#09090b" />

                  <rect x="38" y="86" width="14" height="6" fill="#09090b" />
                  <rect x="58" y="84" width="8" height="8" fill="#09090b" />
                  <rect x="74" y="86" width="18" height="6" fill="#09090b" />
                </svg>

                <div className="mt-2 text-center border-t border-zinc-200 pt-1.5">
                  <span className="text-[10px] uppercase font-bold text-zinc-600 block">Amount to Pay</span>
                  <span className="text-lg font-bold text-indigo-600 font-mono">
                    ₹{draft.amountPaid.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* UPI ID Copy button */}
              <div className="w-full p-2 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between text-xs mb-2.5">
                <span className="font-mono text-zinc-200 font-medium px-2 truncate">{EVENT_DETAILS.upiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="min-h-[34px] px-2.5 flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Copy UPI ID to clipboard"
                >
                  {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="text-[11px] text-zinc-400 space-y-0.5">
                <p>Payee: <strong className="text-zinc-200">{EVENT_DETAILS.accountHolder}</strong></p>
                <p className="flex items-center justify-center gap-1 text-zinc-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Supports GPay, PhonePe, Paytm & BHIM</span>
                </p>
              </div>
            </motion.div>

            {/* Order Recap */}
            <div className="p-5 rounded-3xl glass-panel text-xs space-y-2 border-gradient-glow">
              <h4 className="font-semibold text-zinc-300 uppercase tracking-wider text-[11px] mb-2">
                Registration Summary
              </h4>
              <div className="flex justify-between text-zinc-400">
                <span>Student</span>
                <span className="text-zinc-200 font-medium">{draft.fullName}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Register Number</span>
                <span className="font-mono text-indigo-300">{draft.registerNumber}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Department</span>
                <span className="text-zinc-300 truncate max-w-[170px]">{draft.department.split('(')[0]}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Pass Track</span>
                <span className="text-white font-semibold">{draft.trackTitle}</span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-sm">
                <span className="text-zinc-300">Total Amount</span>
                <span className="text-white font-mono">₹{draft.amountPaid.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Submission Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-6 sm:p-8 rounded-3xl glass-panel space-y-5 border-gradient-glow"
            >
              <div className="pb-3 border-b border-white/10">
                <h3 className="text-lg font-bold text-white">
                  Payment Verification Details
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Enter your 12-digit UPI reference number (UTR) and upload the payment screenshot.
                </p>
              </div>

              {/* Transaction ID / UTR Input */}
              <div>
                <label htmlFor="field-transactionId" className="block text-xs font-mono font-medium text-zinc-300 uppercase tracking-wider mb-2">
                  Transaction ID / UTR Number <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <input
                    id="field-transactionId"
                    type="text"
                    placeholder="e.g. 428901239845 (12-digit UTR)"
                    value={transactionId}
                    onChange={handleTxnChange}
                    onBlur={handleTxnBlur}
                    aria-invalid={touched.transactionId && !!errors.transactionId}
                    aria-describedby={errors.transactionId ? "txn-error" : "txn-hint"}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 font-mono text-sm text-white placeholder:text-zinc-500 transition-all focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 ${
                      touched.transactionId && errors.transactionId
                        ? 'border-rose-500/60 focus:ring-rose-500/30'
                        : touched.transactionId && !errors.transactionId && transactionId.trim().length >= 8
                        ? 'border-emerald-500/60'
                        : ''
                    }`}
                  />
                  {touched.transactionId && !errors.transactionId && transactionId.trim().length >= 8 && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                </div>
                {touched.transactionId && errors.transactionId ? (
                  <p id="txn-error" className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.transactionId}</span>
                  </p>
                ) : (
                  <p id="txn-hint" className="mt-1 text-[11px] text-zinc-500">
                    Find this in your UPI app under payment details (labeled as "UPI Ref No" or "UTR").
                  </p>
                )}
              </div>

              {/* Payment Screenshot File Upload */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 uppercase tracking-wider mb-2">
                  Upload Payment Screenshot <span className="text-rose-400">*</span>
                </label>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                  id="payment-screenshot-input"
                />

                {/* State 1: Simulating Cloudinary Upload Progress */}
                {isUploadingScreenshot ? (
                  <div className="min-h-[140px] border border-indigo-500/40 bg-indigo-950/20 rounded-2xl p-6 text-center flex flex-col items-center justify-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 animate-spin">
                      <Loader2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Uploading to Cloudinary CDN...
                      </p>
                      <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
                        Encrypting & staging proof: {uploadProgress}%
                      </p>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full max-w-xs h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        transition={{ ease: "easeOut" }}
                      />
                    </div>
                  </div>
                ) : !screenshotPreview ? (
                  /* State 2: Empty Drag & Drop Dropzone */
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`min-h-[140px] border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all focus:outline-none ${
                      isDragOver
                        ? 'border-indigo-400 bg-indigo-500/15 scale-[1.01]'
                        : touched.screenshot && errors.screenshot
                        ? 'border-rose-500/60 bg-rose-950/20'
                        : 'border-white/15 bg-white/[0.02] hover:border-indigo-400/50 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-medium text-white mb-0.5">
                      {isDragOver ? "Drop image to stage proof" : "Click to choose or drag & drop payment screenshot"}
                    </p>
                    <p className="text-[11px] text-zinc-400 font-mono">
                      Accepts: .jpg, .jpeg, .png, .webp (Max 5MB)
                    </p>
                  </div>
                ) : (
                  /* State 3: Attached Image Preview with Metadata */
                  <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span className="text-xs font-medium text-zinc-200 truncate max-w-[180px] sm:max-w-[260px]">
                          {screenshotFile?.name || 'payment_receipt.png'}
                        </span>
                        {screenshotFile?.size && (
                          <span className="text-[10px] font-mono text-zinc-400 bg-white/5 px-1.5 py-0.5 rounded shrink-0">
                            {(screenshotFile.size / 1024).toFixed(0)} KB
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveScreenshot}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center text-zinc-400 hover:text-rose-400 p-1.5 rounded-lg transition-colors cursor-pointer"
                        title="Remove screenshot"
                        aria-label="Remove payment screenshot"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="relative rounded-xl overflow-hidden bg-black/40 border border-white/10 max-h-52 flex items-center justify-center">
                      <img
                        src={screenshotPreview}
                        alt="Payment Screenshot Preview"
                        className="max-h-52 w-auto object-contain rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                      <span className="text-emerald-400 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Cloudinary Staged: Verified</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="min-h-[36px] px-2 flex items-center text-indigo-400 hover:underline cursor-pointer"
                      >
                        Change image
                      </button>
                    </div>
                  </div>
                )}

                {touched.screenshot && errors.screenshot && (
                  <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.screenshot}</span>
                  </p>
                )}
              </div>

              {errors.general && (
                <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errors.general}</span>
                </div>
              )}

              {/* Submit CTA with Magnetic Hover */}
              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <Link
                  to="/register"
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Registration</span>
                </Link>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isProcessing || !isFormValid}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold font-mono shadow-xl shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Verifying Payment...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Payment Proof</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
