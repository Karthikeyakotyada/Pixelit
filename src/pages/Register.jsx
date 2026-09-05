import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  User, 
  ArrowRight, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  Tag, 
  Users,
  Loader2,
  Lock,
  ShieldAlert,
  SearchCheck
} from 'lucide-react';
import StepIndicator from '../components/StepIndicator';
import TicketPassCard from '../components/TicketPassCard';
import { 
  DEPARTMENTS, 
  YEARS_OF_STUDY, 
  SECTIONS, 
  GENDERS, 
  EVENT_TRACKS, 
  PROMO_CODES 
} from '../services/eventService';
import { getRegistrations, getLocalRegistrations } from '../services/registrationService';
import { getEventSettings } from '../services/eventSettingsService';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const trackParam = searchParams.get('track');
  
  // Track starts null by default so user chooses
  const initialTrack = (trackParam && EVENT_TRACKS.some(t => t.id === trackParam)) 
    ? trackParam 
    : null;

  const [eventSettings, setEventSettings] = useState({ registrationsOpen: true, maxCapacity: 500 });
  const [currentEnrollment, setCurrentEnrollment] = useState(0);

  useEffect(() => {
    const loadInitialData = async () => {
      const settings = await getEventSettings();
      setEventSettings(settings);
      const regs = await getRegistrations();
      setCurrentEnrollment(regs.length);
    };
    
    loadInitialData();

    const handleSettingsSync = async () => {
      const settings = await getEventSettings();
      setEventSettings(settings);
      const regs = await getRegistrations();
      setCurrentEnrollment(regs.length);
    };

    window.addEventListener('pixelit_settings_updated', handleSettingsSync);
    window.addEventListener('storage', handleSettingsSync);
    return () => {
      window.removeEventListener('pixelit_settings_updated', handleSettingsSync);
      window.removeEventListener('storage', handleSettingsSync);
    };
  }, []);

  const isClosed = !eventSettings.registrationsOpen;
  const isSoldOut = currentEnrollment >= eventSettings.maxCapacity;
  const isRegistrationBlocked = isClosed || isSoldOut;

  // Sub-step inside registration (1: Student Info, 2: Pass & Team Selection)
  const [activeStep, setActiveStep] = useState(1);

  // Form State containing all 8 PRD fields
  const [formData, setFormData] = useState({
    fullName: '',
    registerNumber: '',
    email: '',
    phone: '',
    department: '',
    section: '',
    year: '',
    gender: '',
    // Step 2 Fields
    trackId: initialTrack,
    participationType: 'Solo',
    teamName: '',
    promoCodeInput: '',
    appliedPromo: null,
    discountAmount: 0,
  });

  // Touched state to trigger real-time inline validation feedback
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  // Real-time inline field validator
  const validateField = (name, value, currentData = formData) => {
    switch (name) {
      case 'fullName':
        if (!value || !value.trim?.()) return "Full name is required.";
        if (value.trim?.().length < 2) return "Name must be at least 2 characters.";
        if (!/^[a-zA-Z\s.'-]+$/.test(value.trim?.() || '')) return "Enter a valid student name (letters only).";
        return '';
      case 'registerNumber': {
        const trimmed = value ? value.trim?.()?.toUpperCase() : '';
        if (!trimmed) return "Register Number is required.";
        if (trimmed.length < 4) return "Register number must be at least 4 characters.";
        if (trimmed.length > 14) return "Register number cannot exceed 14 characters/digits.";
        // LocalStorage simulation: check for existing register number
        const existingRecords = getLocalRegistrations();
        const isDuplicateReg = existingRecords.some(r => 
          r.registerNumber && r.registerNumber.trim().toUpperCase() === trimmed
        );
        if (isDuplicateReg) {
          return "This Register Number is already registered for Pixelit 2026.";
        }
        return '';
      }
      case 'email': {
        const trimmed = value ? value.trim?.()?.toLowerCase() : '';
        if (!trimmed) return "Institutional email address is required.";
        const kluEmailRegex = /^[a-zA-Z0-9._%+-]+@klu\.ac\.in$/i;
        if (!kluEmailRegex.test(trimmed)) {
          return "Only institutional email addresses ending in @klu.ac.in are allowed (e.g., 997365244@klu.ac.in).";
        }
        // LocalStorage simulation: check for existing institutional email
        const existingRecords = getLocalRegistrations();
        const isDuplicateEmail = existingRecords.some(r => 
          r.email && r.email.trim().toLowerCase() === trimmed
        );
        if (isDuplicateEmail) {
          return "This institutional email is already associated with an existing registration.";
        }
        return '';
      }
      case 'phone': {
        const digits = value?.replace?.(/\D/g, '') || '';
        if (!digits) return "Phone number is required.";
        if (digits.length !== 10) return "Phone number must be exactly 10 digits.";
        return '';
      }
      case 'department':
        if (!value) return "Please select your department.";
        return '';
      case 'section':
        if (!value) return "Please select your section.";
        return '';
      case 'year':
        if (!value) return "Please select your year of study.";
        return '';
      case 'gender':
        if (!value) return "Please select gender.";
        return '';
      case 'teamName':
        if (currentData.participationType === 'Team') {
          if (!value || !value.trim?.()) return "Team name is required for team participation.";
          if (value.trim?.().length < 2) return "Team name must be at least 2 characters.";
        }
        return '';
      default:
        return '';
    }
  };

  // Handle Input Changes with immediate live validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      if (touched[name]) {
        const err = validateField(name, value, updated);
        setErrors(errPrev => ({ ...errPrev, [name]: err }));
      }
      return updated;
    });
  };

  // Handle onBlur for instant inline validation state
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const err = validateField(name, value, formData);
    setErrors(prev => ({ ...prev, [name]: err }));
  };

  // Full validation for Step 1 PRD Fields
  const validateStep1 = () => {
    const fieldsToValidate = [
      'fullName', 
      'registerNumber', 
      'email', 
      'phone', 
      'department', 
      'section', 
      'year', 
      'gender'
    ];
    const newErrors = {};
    const newTouched = { ...touched };

    fieldsToValidate.forEach(field => {
      newTouched[field] = true;
      const errorMsg = validateField(field, formData[field]);
      if (errorMsg) {
        newErrors[field] = errorMsg;
      }
    });

    setTouched(newTouched);
    setErrors(newErrors);

    const isValid = Object.keys(newErrors).length === 0;
    if (!isValid) {
      setShakeKey(prev => prev + 1);
      const firstInvalidField = fieldsToValidate.find(field => newErrors[field]);
      if (firstInvalidField) {
        setTimeout(() => {
          const el = document.getElementById(`field-${firstInvalidField}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus();
          }
        }, 60);
      }
    }

    return isValid;
  };

  // Selected Track calculation
  const selectedTrack = formData.trackId ? EVENT_TRACKS.find(t => t.id === formData.trackId) : null;
  const basePrice = selectedTrack ? selectedTrack.price : 0;

  // Auto-scroll handler on track selection
  const handleTrackSelect = (trackId) => {
    setFormData(prev => ({ ...prev, trackId }));
    setErrors(prev => ({ ...prev, trackId: '' }));

    setTimeout(() => {
      const proceedBtn = document.getElementById('proceed-to-payment-btn');
      if (proceedBtn) {
        proceedBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
  };

  // Coupon application logic
  const handleApplyPromo = () => {
    const code = formData.promoCodeInput.trim().toUpperCase();
    if (!code) {
      setErrors(prev => ({ ...prev, promo: "Enter a coupon code." }));
      return;
    }

    if (!selectedTrack) {
      setErrors(prev => ({ ...prev, promo: "Please select an event track first." }));
      return;
    }

    setIsApplyingPromo(true);
    setErrors(prev => ({ ...prev, promo: '' }));

    setTimeout(() => {
      const promo = PROMO_CODES[code];
      if (promo) {
        let discount = 0;
        if (promo.type === 'percent') {
          discount = (basePrice * promo.value) / 100;
        } else if (promo.type === 'flat') {
          discount = Math.min(promo.value, basePrice);
        }
        setFormData(prev => ({
          ...prev,
          appliedPromo: { code, ...promo },
          discountAmount: discount
        }));
        setErrors(prev => ({ ...prev, promo: '' }));
      } else {
        setErrors(prev => ({ ...prev, promo: "Invalid coupon code. Try PIXELIT20 or EARLYBIRD." }));
      }
      setIsApplyingPromo(false);
    }, 350);
  };

  const handleRemovePromo = () => {
    setFormData(prev => ({
      ...prev,
      appliedPromo: null,
      discountAmount: 0,
      promoCodeInput: ''
    }));
  };

  const finalAmount = selectedTrack ? Math.max(0, basePrice - (formData.discountAmount || 0)) : 0;

  // Proceed to Step 2
  const handleNextStep = (e) => {
    e.preventDefault();
    if (validateStep1()) {
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setActiveStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 200);
    }
  };

  // Final Submit
  const handleProceedToPayment = () => {
    if (!formData.trackId || !selectedTrack) {
      setErrors(prev => ({ ...prev, trackId: "Please select an event track to proceed." }));
      const trackSection = document.getElementById('track-selection-section');
      if (trackSection) {
        trackSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (formData.participationType === 'Team' && selectedTrack.teamAllowed) {
      const teamErr = validateField('teamName', formData.teamName, formData);
      if (teamErr) {
        setTouched(prev => ({ ...prev, teamName: true }));
        setErrors(prev => ({ ...prev, teamName: teamErr }));
        setShakeKey(prev => prev + 1);
        setTimeout(() => {
          const el = document.getElementById('field-teamName');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus();
          }
        }, 60);
        return;
      }
    }

    setIsSubmitting(true);

    const registrationDraft = {
      fullName: formData.fullName?.trim() || '',
      registerNumber: formData.registerNumber?.trim()?.toUpperCase() || '',
      email: formData.email?.trim() || '',
      phone: formData.phone?.trim() || '',
      department: formData.department,
      section: formData.section,
      year: formData.year,
      gender: formData.gender,
      trackId: selectedTrack.id,
      trackTitle: selectedTrack.title,
      participationType: formData.participationType,
      teamName: formData.teamName?.trim() || null,
      basePrice: basePrice,
      discountApplied: formData.discountAmount,
      promoCode: formData.appliedPromo ? formData.appliedPromo.code : null,
      amountPaid: finalAmount,
    };

    setTimeout(() => {
      navigate('/payment', { state: { registrationDraft } });
    }, 200);
  };

  // Enforce Registration Status & Capacity Limits
  if (isRegistrationBlocked) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16 text-zinc-100">
        <motion.div
          initial={{ opacity: 0, y: 25, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-xl text-center"
        >
          <div className="rounded-3xl glass-panel border-gradient-glow p-8 sm:p-12 shadow-2xl relative overflow-hidden">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-indigo-600 p-0.5 mx-auto mb-6 shadow-xl flex items-center justify-center">
              <div className="w-full h-full bg-zinc-950 rounded-[14px] flex items-center justify-center text-rose-400">
                <Lock className="w-8 h-8" />
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-mono font-semibold mb-3">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{isClosed ? "Registrations Paused" : "Capacity Limit Reached"}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-sans mb-3">
              {isClosed ? "Registrations Currently Closed" : "Pixelit 2026 Sold Out"}
            </h1>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-md mx-auto mb-8">
              {isClosed 
                ? "The conclave administration has temporarily paused new attendee sign-ups for session scheduling. Please check back shortly or reach out to the leadership desk." 
                : `All ${eventSettings.maxCapacity} delegate passes have been claimed across university departments. Spot registrations may open on conclave day depending on venue cancellations.`}
            </p>

            {/* Live Enrollment Meter */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 mb-8 max-w-sm mx-auto">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                <span>Enrolled Delegates</span>
                <span className="text-white font-bold">{currentEnrollment} / {eventSettings.maxCapacity}</span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-500 rounded-full"
                  style={{ width: `${Math.min(100, (currentEnrollment / eventSettings.maxCapacity) * 100)}%` }}
                />
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-xs">
              <Link
                to="/verify-status"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-zinc-950 font-bold hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                <SearchCheck className="w-4 h-4" />
                <span>Verify Existing Registration</span>
              </Link>

              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-semibold transition-colors cursor-pointer"
              >
                <span>Return to Overview</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 text-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <StepIndicator currentStep={activeStep === 1 ? 1 : 2} />

        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 inline-block mb-2 shadow-sm">
            {activeStep === 1 ? "Step 1 of 4: Student Credentials" : "Step 2 of 4: Event Track Selection"}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {activeStep === 1 ? "Student Registration" : "Select Pass & Track"}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2">
            {activeStep === 1 
              ? "Provide your university credentials to register for Pixelit 2026."
              : "Choose an event track. Selecting any pass smoothly scrolls to confirmation."}
          </p>
        </div>

        {/* Multi-step Form Content */}
        <div className="max-w-3xl mx-auto">
          {activeStep === 1 ? (
            /* STEP 1: Floating Label Interactive Form */
            <motion.form
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              onSubmit={handleNextStep}
              noValidate
              className="p-7 sm:p-9 rounded-3xl glass-panel border-gradient-glow space-y-6 shadow-2xl"
            >
              <div className="flex items-center gap-2 pb-3 border-b border-white/10 text-xs font-bold text-white uppercase tracking-wider">
                <User className="w-4 h-4 text-indigo-400" />
                <span>Primary Student Credentials</span>
              </div>

              {/* 1. Full Name & 2. Register Number (Floating Labels) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* 1. Full Name */}
                <div>
                  <div className="relative">
                    <input
                      id="field-fullName"
                      key={`fullName-${shakeKey}`}
                      type="text"
                      name="fullName"
                      placeholder=" "
                      value={formData.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={touched.fullName && !!errors.fullName}
                      aria-describedby={errors.fullName ? "fullName-error" : undefined}
                      className={`peer w-full px-4 pt-6 pb-2 rounded-2xl bg-white/[0.04] border text-sm text-white placeholder-transparent focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all ${
                        touched.fullName && errors.fullName 
                          ? 'border-rose-500/60 shake-invalid focus:ring-rose-500/30' 
                          : touched.fullName && !errors.fullName && formData.fullName
                          ? 'border-emerald-500/60'
                          : 'border-white/10'
                      }`}
                    />
                    <label
                      htmlFor="field-fullName"
                      className="absolute left-4 top-2 text-[10px] font-mono uppercase font-semibold text-zinc-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:text-zinc-500 peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-indigo-400 pointer-events-none"
                    >
                      Full Name *
                    </label>
                    {touched.fullName && !errors.fullName && formData.fullName && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                  {touched.fullName && errors.fullName && (
                    <p id="fullName-error" className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                {/* 2. Register Number */}
                <div>
                  <div className="relative">
                    <input
                      id="field-registerNumber"
                      key={`registerNumber-${shakeKey}`}
                      type="text"
                      name="registerNumber"
                      placeholder=" "
                      value={formData.registerNumber}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={touched.registerNumber && !!errors.registerNumber}
                      aria-describedby={errors.registerNumber ? "registerNumber-error" : undefined}
                      className={`peer w-full px-4 pt-6 pb-2 rounded-2xl bg-white/[0.04] border uppercase font-mono text-sm text-white placeholder-transparent focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all ${
                        touched.registerNumber && errors.registerNumber 
                          ? 'border-rose-500/60 shake-invalid focus:ring-rose-500/30' 
                          : touched.registerNumber && !errors.registerNumber && formData.registerNumber
                          ? 'border-emerald-500/60'
                          : 'border-white/10'
                      }`}
                    />
                    <label
                      htmlFor="field-registerNumber"
                      className="absolute left-4 top-2 text-[10px] font-mono uppercase font-semibold text-zinc-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:text-zinc-500 peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-indigo-400 pointer-events-none"
                    >
                      Register Number *
                    </label>
                    {touched.registerNumber && !errors.registerNumber && formData.registerNumber && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                  {touched.registerNumber && errors.registerNumber && (
                    <p id="registerNumber-error" className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.registerNumber}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* 3. Institutional Email & 4. Phone Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* 3. Institutional Email */}
                <div>
                  <div className="relative">
                    <input
                      id="field-email"
                      key={`email-${shakeKey}`}
                      type="email"
                      name="email"
                      placeholder=" "
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={touched.email && !!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      className={`peer w-full px-4 pt-6 pb-2 rounded-2xl bg-white/[0.04] border font-mono text-sm text-white placeholder-transparent focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all ${
                        touched.email && errors.email 
                          ? 'border-rose-500/60 shake-invalid focus:ring-rose-500/30' 
                          : touched.email && !errors.email && formData.email.toLowerCase().endsWith('@klu.ac.in')
                          ? 'border-emerald-500/60'
                          : 'border-white/10'
                      }`}
                    />
                    <label
                      htmlFor="field-email"
                      className="absolute left-4 top-2 text-[10px] font-mono uppercase font-semibold text-zinc-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:text-zinc-500 peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-indigo-400 pointer-events-none"
                    >
                      KLU Institutional Email (@klu.ac.in) *
                    </label>
                    {touched.email && !errors.email && formData.email.toLowerCase().endsWith('@klu.ac.in') && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                  {touched.email && errors.email && (
                    <p id="email-error" className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* 4. Phone Number */}
                <div>
                  <div className="relative">
                    <input
                      id="field-phone"
                      key={`phone-${shakeKey}`}
                      type="tel"
                      name="phone"
                      placeholder=" "
                      maxLength={10}
                      value={formData.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={touched.phone && !!errors.phone}
                      aria-describedby={errors.phone ? "phone-error" : undefined}
                      className={`peer w-full px-4 pt-6 pb-2 rounded-2xl bg-white/[0.04] border font-mono text-sm text-white placeholder-transparent focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all ${
                        touched.phone && errors.phone 
                          ? 'border-rose-500/60 shake-invalid focus:ring-rose-500/30' 
                          : touched.phone && !errors.phone && formData.phone.length === 10
                          ? 'border-emerald-500/60'
                          : 'border-white/10'
                      }`}
                    />
                    <label
                      htmlFor="field-phone"
                      className="absolute left-4 top-2 text-[10px] font-mono uppercase font-semibold text-zinc-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:text-zinc-500 peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-indigo-400 pointer-events-none"
                    >
                      Phone Number (10 Digits) *
                    </label>
                    {touched.phone && !errors.phone && formData.phone.length === 10 && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                  {touched.phone && errors.phone && (
                    <p id="phone-error" className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* 5. Department */}
              <div>
                <label htmlFor="field-department" className="block text-[11px] font-mono uppercase font-semibold text-zinc-400 mb-2">
                  Department *
                </label>
                <select
                  id="field-department"
                  key={`department-${shakeKey}`}
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-white/[0.04] border text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer ${
                    !formData.department ? 'text-zinc-500' : 'text-white'
                  } ${
                    touched.department && errors.department ? 'border-rose-500/60 shake-invalid' : 'border-white/10'
                  }`}
                >
                  <option value="" disabled className="bg-[#09090b] text-zinc-500">Select Department</option>
                  {DEPARTMENTS.map((dept, idx) => (
                    <option key={idx} value={dept} className="bg-[#09090b] text-white">
                      {dept}
                    </option>
                  ))}
                </select>
                {touched.department && errors.department && (
                  <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.department}</span>
                  </p>
                )}
              </div>

              {/* 6. Section, 7. Year, 8. Gender */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {/* 6. Section */}
                <div>
                  <label htmlFor="field-section" className="block text-[11px] font-mono uppercase font-semibold text-zinc-400 mb-2">
                    Section *
                  </label>
                  <select
                    id="field-section"
                    name="section"
                    value={formData.section}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-white/[0.04] border text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer ${
                      !formData.section ? 'text-zinc-500' : 'text-white'
                    } ${
                      touched.section && errors.section ? 'border-rose-500/60 shake-invalid' : 'border-white/10'
                    }`}
                  >
                    <option value="" disabled className="bg-[#09090b] text-zinc-500">Select Section</option>
                    {SECTIONS.map((sec) => (
                      <option key={sec} value={sec} className="bg-[#09090b] text-white">
                        Section {sec}
                      </option>
                    ))}
                  </select>
                  {touched.section && errors.section && (
                    <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.section}</span>
                    </p>
                  )}
                </div>

                {/* 7. Year */}
                <div>
                  <label htmlFor="field-year" className="block text-[11px] font-mono uppercase font-semibold text-zinc-400 mb-2">
                    Year of Study *
                  </label>
                  <select
                    id="field-year"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-white/[0.04] border text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer ${
                      !formData.year ? 'text-zinc-500' : 'text-white'
                    } ${
                      touched.year && errors.year ? 'border-rose-500/60 shake-invalid' : 'border-white/10'
                    }`}
                  >
                    <option value="" disabled className="bg-[#09090b] text-zinc-500">Select Year</option>
                    {YEARS_OF_STUDY.map((yr, idx) => (
                      <option key={idx} value={yr} className="bg-[#09090b] text-white">
                        {yr}
                      </option>
                    ))}
                  </select>
                  {touched.year && errors.year && (
                    <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.year}</span>
                    </p>
                  )}
                </div>

                {/* 8. Gender */}
                <div>
                  <label htmlFor="field-gender" className="block text-[11px] font-mono uppercase font-semibold text-zinc-400 mb-2">
                    Gender *
                  </label>
                  <select
                    id="field-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-white/[0.04] border text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer ${
                      !formData.gender ? 'text-zinc-500' : 'text-white'
                    } ${
                      touched.gender && errors.gender ? 'border-rose-500/60 shake-invalid' : 'border-white/10'
                    }`}
                  >
                    <option value="" disabled className="bg-[#09090b] text-zinc-500">Select Gender</option>
                    {GENDERS.map((g) => (
                      <option key={g.id} value={g.id} className="bg-[#09090b] text-white">
                        {g.label}
                      </option>
                    ))}
                  </select>
                  {touched.gender && errors.gender && (
                    <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.gender}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Step 1 Submit CTA */}
              <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-end">
                <SecondaryButton
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  {isSubmitting ? "Validating Credentials..." : "Continue to Pass Selection"}
                </SecondaryButton>
              </div>
            </motion.form>
          ) : (
            /* STEP 2: Pass & Team Selection */
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6"
            >
              {/* Back Button */}
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer mb-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Student Info</span>
              </button>

              {/* Pass Tier Cards */}
              <div id="track-selection-section" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    Select Your Event Track <span className="text-rose-400">*</span>
                  </h3>
                  <span className="text-xs text-indigo-400 font-mono">
                    {formData.trackId ? "1 track selected" : "Click to choose"}
                  </span>
                </div>

                {errors.trackId && (
                  <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/50 text-xs text-rose-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                    <span>{errors.trackId}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {EVENT_TRACKS.map((track) => (
                    <TicketPassCard
                      key={track.id}
                      track={track}
                      selected={formData.trackId}
                      onSelect={handleTrackSelect}
                    />
                  ))}
                </div>
              </div>

              {/* Team Options if allowed */}
              {selectedTrack && selectedTrack.teamAllowed && (
                <div className="p-6 rounded-3xl glass-panel border-gradient-glow space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-400" />
                        <span>Participation Mode</span>
                      </h4>
                      <p className="text-xs text-zinc-300 mt-1">
                        {selectedTrack.title} supports Solo and Team participation (up to {selectedTrack.maxTeamSize} members).
                      </p>
                    </div>

                    <div className="flex items-center rounded-xl bg-white/[0.04] p-1 border border-white/10 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, participationType: 'Solo', teamName: '' }));
                          setErrors(prev => ({ ...prev, teamName: '' }));
                        }}
                        className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          formData.participationType === 'Solo' 
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Solo
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, participationType: 'Team' }))}
                        className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          formData.participationType === 'Team' 
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Team
                      </button>
                    </div>
                  </div>

                  {formData.participationType === 'Team' && (
                    <div className="pt-3 border-t border-white/10">
                      <label htmlFor="field-teamName" className="block text-xs font-medium text-zinc-300 uppercase tracking-wider mb-2">
                        Team Name <span className="text-rose-400">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="field-teamName"
                          key={`teamName-${shakeKey}`}
                          type="text"
                          name="teamName"
                          placeholder="e.g. PixelPioneers"
                          value={formData.teamName}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-white/[0.04] border text-sm text-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all ${
                            touched.teamName && errors.teamName
                              ? 'border-rose-500/60 shake-invalid'
                              : touched.teamName && !errors.teamName && formData.teamName
                              ? 'border-emerald-500/60'
                              : 'border-white/10'
                          }`}
                        />
                        {touched.teamName && !errors.teamName && formData.teamName && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        )}
                      </div>
                      {touched.teamName && errors.teamName && (
                        <p className="mt-1 text-xs text-rose-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.teamName}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Coupon / Discount Code Box */}
              <div className="p-6 rounded-3xl glass-panel border-gradient-glow space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  <Tag className="w-4 h-4" />
                  <span>Promo Code & Conclave Discount</span>
                </div>

                {!formData.appliedPromo ? (
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      placeholder="Try PIXELIT20 or EARLYBIRD"
                      value={formData.promoCodeInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, promoCodeInput: e.target.value }))}
                      className="flex-1 min-h-[46px] px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-white uppercase placeholder:normal-case placeholder:text-zinc-500 font-mono focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={isApplyingPromo}
                      className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/20"
                    >
                      {isApplyingPromo ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                          <span>Checking...</span>
                        </>
                      ) : (
                        <span>Apply</span>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Code <strong>{formData.appliedPromo.code}</strong> applied ({formData.appliedPromo.label})</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-xs text-rose-400 hover:underline px-2 py-1 cursor-pointer font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {errors.promo && (
                  <p className="text-xs text-rose-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.promo}</span>
                  </p>
                )}
              </div>

              {/* Order Summary & Proceed Button (Target of Auto-Scroll) */}
              <div id="proceed-to-payment-btn" className="p-6 sm:p-8 rounded-3xl glass-panel border-gradient-glow space-y-4 shadow-2xl">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  Order Summary
                </h4>

                <div className="space-y-2.5 text-xs text-zinc-300 border-b border-white/10 pb-4">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Attendee:</span>
                    <span className="font-semibold text-white">{formData.fullName} ({formData.registerNumber})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Department:</span>
                    <span className="text-zinc-300">{formData.department.split('(')[0].trim()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Selected Pass:</span>
                    <span className="font-bold text-white">
                      {selectedTrack ? selectedTrack.title : "None Selected (Please Select Above)"}
                    </span>
                  </div>
                  {selectedTrack && (
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Track Fee:</span>
                      <span className="font-mono font-semibold text-zinc-200">₹{basePrice}</span>
                    </div>
                  )}
                  {formData.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Promo Discount ({formData.appliedPromo?.code}):</span>
                      <span className="font-mono font-bold">-₹{formData.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pt-1">
                  <div>
                    <span className="text-[11px] text-zinc-400 uppercase font-mono tracking-wider block">Total Payable</span>
                    <div className="text-3xl font-black text-white font-mono tracking-tight mt-0.5">
                      ₹{finalAmount.toFixed(2)}
                    </div>
                  </div>

                  <PrimaryButton
                    type="button"
                    onClick={handleProceedToPayment}
                    disabled={isSubmitting}
                    className="w-full sm:w-auto"
                  >
                    {isSubmitting ? "Proceeding to Payment..." : "Proceed to Payment"}
                  </PrimaryButton>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
