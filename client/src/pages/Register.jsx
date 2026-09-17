import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
  User, 
  ArrowLeft, 
  ArrowRight,
  AlertCircle, 
  CheckCircle2, 
  Users,
  Calendar,
  MapPin,
  Layers,
  QrCode,
  CreditCard,
  ChevronDown,
  MessageSquare,
  ExternalLink,
  Clock
} from 'lucide-react';
import StepIndicator from '../components/StepIndicator';
import { COLLEGES, YEARS_OF_STUDY, GENDERS, RESIDENCE_TYPES, getHostelOptions, getPublicEventById, getPublicEvents } from '../services/eventService';
import { reserveSeat, confirmPayment, createRegistration } from '../services/registrationService';

const createEmptyMember = () => ({
  name: '',
  registerNumber: '',
  department: '',
  section: '',
  year: '',
  gender: 'Male',
  residenceType: 'Day Scholar',
  hostelName: '',
  roomNumber: ''
});

const defaultFormData = {
  teamName: '',
  leaderName: '',
  registerNumber: '',
  leaderEmail: '',
  leaderPhone: '',
  collegeSelect: 'Kalasalingam Academy of Research and Education',
  customCollegeName: '',
  department: '',
  section: '',
  year: '',
  gender: 'Male',
  residenceType: 'Day Scholar',
  hostelName: '',
  roomNumber: '',
  transactionId: '',
  paymentScreenshotFile: null
};

const getInitialDraft = () => {
  try {
    const saved = sessionStorage.getItem('pixelit_form_draft');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed || {};
    }
  } catch (e) {}
  return {};
};

export default function Register() {
  const navigate = useNavigate();
  const { eventId: urlEventId } = useParams();

  const initialDraft = getInitialDraft();

  const [currentStep, setCurrentStep] = useState(() => initialDraft.currentStep || 1);
  const [eventData, setEventData] = useState(null);
  const [allPublicEvents, setAllPublicEvents] = useState([]);
  const [isLoadingEvent, setIsLoadingEvent] = useState(true);

  const [formData, setFormData] = useState(() => ({
    ...defaultFormData,
    ...(initialDraft.formData || {}),
    paymentScreenshotFile: null
  }));

  const [selectedTeamSize, setSelectedTeamSize] = useState(() => initialDraft.selectedTeamSize || 2);
  const [teamMembers, setTeamMembers] = useState(() => {
    const members = Array.from({ length: 10 }, createEmptyMember);
    if (Array.isArray(initialDraft.teamMembers)) {
      initialDraft.teamMembers.forEach((m, idx) => {
        if (idx < 10) members[idx] = { ...createEmptyMember(), ...m };
      });
    }
    return members;
  });

  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReserving, setIsReserving] = useState(false);
  const [serverError, setServerError] = useState('');

  const [reservationId, setReservationId] = useState(null);
  const [reservationExpiresAt, setReservationExpiresAt] = useState(null);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(null);

  // Auto-sync form data draft to sessionStorage on change
  useEffect(() => {
    try {
      const { paymentScreenshotFile, ...serializableFormData } = formData;
      const draft = {
        formData: serializableFormData,
        selectedTeamSize,
        teamMembers,
        currentStep
      };
      sessionStorage.setItem('pixelit_form_draft', JSON.stringify(draft));
    } catch (e) {}
  }, [formData, selectedTeamSize, teamMembers, currentStep]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('pixelit_reservation');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() > Date.now()) {
          setReservationId(parsed.reservationId);
          setReservationExpiresAt(parsed.expiresAt);
        } else {
          sessionStorage.removeItem('pixelit_reservation');
          setReservationId(null);
          setReservationExpiresAt(null);
          setTimeLeftSeconds(0);
          setServerError('Your 5-minute seat reservation expired. All your details have been saved below. Click Proceed to Payment to reserve a new seat.');
          setCurrentStep(1);
        }
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (!reservationExpiresAt) {
      setTimeLeftSeconds(null);
      return;
    }
    // Pause timer countdown & prevent expiry resets while payment submission is in progress
    if (isSubmitting) {
      return;
    }
    const updateTimeLeft = () => {
      const diff = Math.max(0, Math.floor((new Date(reservationExpiresAt).getTime() - Date.now()) / 1000));
      setTimeLeftSeconds(diff);
      if (diff === 0) {
        try {
          sessionStorage.removeItem('pixelit_reservation');
        } catch (e) {}
        setReservationId(null);
        setReservationExpiresAt(null);
        setServerError('Your 5-minute seat reservation expired. All your provided details are saved below. Click Proceed to Payment to reserve a new seat.');
        setCurrentStep(1);
      }
    };
    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [reservationExpiresAt, isSubmitting]);

  const formatCountdown = (totalSec) => {
    if (totalSec === null || totalSec === undefined) return '05:00';
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleRestartRegistration = () => {
    try {
      sessionStorage.removeItem('pixelit_reservation');
      sessionStorage.removeItem('pixelit_form_draft');
    } catch (e) {}
    setFormData(defaultFormData);
    setTeamMembers(Array.from({ length: 10 }, createEmptyMember));
    setReservationId(null);
    setReservationExpiresAt(null);
    setTimeLeftSeconds(null);
    setServerError('');
    setCurrentStep(1);
  };

  const selectEvent = (evt) => {
    setEventData(evt);
    const mode = evt?.registrationMode || 'SOLO';
    const minS = mode === 'SOLO' ? 1 : Math.max(2, Number(evt?.minTeamSize) || 2);
    setSelectedTeamSize(minS);
  };

  useEffect(() => {
    let isMounted = true;
    const loadEvent = async () => {
      const events = await getPublicEvents();
      if (!isMounted) return;
      setAllPublicEvents(events || []);

      let targetId = urlEventId;
      if (!targetId && events && events.length > 0) {
        targetId = events[0]._id || events[0].id;
      }

      if (targetId) {
        const found = events?.find(e => (e._id || e.id) === targetId);
        if (found) {
          selectEvent(found);
        } else {
          const evt = await getPublicEventById(targetId);
          if (evt && isMounted) selectEvent(evt);
        }
      }

      if (!urlEventId && events && events.length > 0) {
        // Automatically default to the active event URL if none provided in URL
        navigate(`/register/${events[0]._id || events[0].id}`, { replace: true });
      }
      setIsLoadingEvent(false);
    };
    loadEvent();

    // Auto-poll every 4 seconds to update capacity usage when 5-min holds expire
    const interval = setInterval(loadEvent, 4000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [urlEventId]);

  const registrationMode = eventData?.registrationMode || 'SOLO';
  const minTeamSize = registrationMode === 'SOLO' ? 1 : Math.max(2, Number(eventData?.minTeamSize) || 2);
  const maxTeamSize = registrationMode === 'SOLO' ? 1 : Math.max(minTeamSize, Number(eventData?.maxTeamSize) || minTeamSize);
  const isFixedTeamSize = minTeamSize === maxTeamSize;
  const currentTeamSize = registrationMode === 'SOLO' ? 1 : selectedTeamSize;

  const isClosed = !eventData || eventData.status !== 'ACTIVE' || eventData.registrationStatus !== 'OPEN';
  const isSoldOut = eventData && eventData.registeredCount >= eventData.registrationLimit;

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === 'registerNumber') {
      value = value.replace(/\D/g, '').slice(0, 11);
    } else if (name === 'leaderPhone') {
      value = value.replace(/\D/g, '').slice(0, 10);
    } else if (name === 'transactionId') {
      value = value.replace(/\D/g, '').slice(0, 12);
    } else if (name === 'roomNumber') {
      value = value.replace(/\D/g, '');
    }
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'gender' || name === 'residenceType') {
        const validOptions = getHostelOptions(updated.gender);
        if (updated.residenceType === 'Hosteller' && updated.hostelName && !validOptions.includes(updated.hostelName)) {
          updated.hostelName = '';
        }
      }
      return updated;
    });
  };

  const handleMemberChange = (index, field, value) => {
    let cleanValue = value;
    if (field === 'registerNumber') {
      cleanValue = value.replace(/\D/g, '').slice(0, 11);
    } else if (field === 'roomNumber') {
      cleanValue = value.replace(/\D/g, '');
    }
    setTeamMembers(prev => {
      const updated = [...prev];
      const member = { ...updated[index], [field]: cleanValue };
      if (field === 'gender' || field === 'residenceType') {
        const validOptions = getHostelOptions(member.gender);
        if (member.residenceType === 'Hosteller' && member.hostelName && !validOptions.includes(member.hostelName)) {
          member.hostelName = '';
        }
      }
      updated[index] = member;
      return updated;
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, paymentScreenshotFile: file }));
      setScreenshotPreview(URL.createObjectURL(file));
    }
  };

  const unitFee = eventData?.feePerMember || 200;
  const totalAmount = unitFee * currentTeamSize;

  const activeFormFields = eventData?.formFields || {
    showDepartment: true,
    showYear: true,
    showSection: true,
    showGender: true,
    showResidenceType: true,
    showCollegeName: true
  };

  const handleProceedToPayment = async (e) => {
    e.preventDefault();
    setServerError('');

    if (isClosed || isSoldOut) {
      setServerError(isClosed ? 'Registrations are currently closed for this event.' : 'Event capacity has been reached.');
      return;
    }

    if (registrationMode === 'TEAM') {
      if (!formData.teamName.trim()) {
        setServerError('Team Name is required for Team registrations.');
        return;
      }
    }

    if (activeFormFields.showCollegeName !== false && formData.collegeSelect === 'Other' && !formData.customCollegeName.trim()) {
      setServerError('Please specify your College Name.');
      return;
    }

    if (!formData.leaderName.trim() || !formData.registerNumber.trim() || !formData.leaderEmail.trim() || !formData.leaderPhone.trim()) {
      setServerError(`Please fill in all required credentials for ${registrationMode === 'TEAM' ? 'Team Leader' : 'Participant'}.`);
      return;
    }

    if (activeFormFields.showDepartment !== false && !formData.department.trim()) {
      setServerError(`Please specify Department for ${registrationMode === 'TEAM' ? 'Team Leader' : 'Participant'}.`);
      return;
    }

    if (activeFormFields.showYear !== false && !formData.year) {
      setServerError(`Please specify Year of Study for ${registrationMode === 'TEAM' ? 'Team Leader' : 'Participant'}.`);
      return;
    }

    const regNoRegex = /^\d{9,11}$/;
    if (!regNoRegex.test(formData.registerNumber.trim())) {
      setServerError('College Register Number must be 9 to 11 digits.');
      return;
    }

    const kluEmailRegex = /^[a-zA-Z0-9._%+-]+@klu\.ac\.in$/i;
    if (!kluEmailRegex.test(formData.leaderEmail.trim())) {
      setServerError('Email must end with @klu.ac.in (e.g. 9924008032@klu.ac.in).');
      return;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.leaderPhone.trim())) {
      setServerError('Phone Number must be exactly 10 digits.');
      return;
    }

    if (activeFormFields.showResidenceType !== false && formData.residenceType === 'Hosteller') {
      if (!formData.hostelName.trim() || !formData.roomNumber.trim()) {
        setServerError(`Please specify Hostel Name and Room Number for ${registrationMode === 'TEAM' ? 'Team Leader' : 'Participant'}.`);
        return;
      }
      if (!/^\d+$/.test(formData.roomNumber.trim())) {
        setServerError(`Room Number must contain numbers only for ${registrationMode === 'TEAM' ? 'Team Leader' : 'Participant'}.`);
        return;
      }
    }

    if (registrationMode === 'TEAM') {
      const neededMembersCount = currentTeamSize - 1;
      for (let i = 0; i < neededMembersCount; i++) {
        const m = teamMembers[i];
        if (!m.name.trim() || !m.registerNumber.trim()) {
          setServerError(`Please fill in all required credentials for Team Member ${i + 1}.`);
          return;
        }
        if (activeFormFields.showDepartment !== false && !m.department.trim()) {
          setServerError(`Please specify Department for Team Member ${i + 1}.`);
          return;
        }
        if (activeFormFields.showYear !== false && !m.year) {
          setServerError(`Please specify Year of Study for Team Member ${i + 1}.`);
          return;
        }
        if (!regNoRegex.test(m.registerNumber.trim())) {
          setServerError(`Team Member ${i + 1} Register Number must be 9 to 11 digits.`);
          return;
        }
        if (activeFormFields.showResidenceType !== false && m.residenceType === 'Hosteller') {
          if (!m.hostelName.trim() || !m.roomNumber.trim()) {
            setServerError(`Please specify Hostel Name and Room Number for Team Member ${i + 1}.`);
            return;
          }
          if (!/^\d+$/.test(m.roomNumber.trim())) {
            setServerError(`Room Number must contain numbers only for Team Member ${i + 1}.`);
            return;
          }
        }
      }
    }

    setIsReserving(true);
    try {
      const finalCollegeName = formData.collegeSelect === 'Other' ? formData.customCollegeName.trim() : formData.collegeSelect;
      const payload = {
        eventId: eventData._id || eventData.id,
        registrationMode,
        teamSize: currentTeamSize,
        teamName: registrationMode === 'SOLO' ? `Solo-${formData.registerNumber.trim().toUpperCase()}` : formData.teamName.trim(),
        leaderName: formData.leaderName.trim(),
        registerNumber: formData.registerNumber.trim().toUpperCase(),
        leaderEmail: formData.leaderEmail.trim().toLowerCase(),
        leaderPhone: formData.leaderPhone.trim(),
        collegeName: finalCollegeName,
        department: formData.department.trim(),
        section: formData.section?.trim().toUpperCase() || 'N/A',
        year: formData.year,
        gender: formData.gender || 'Male',
        residenceType: formData.residenceType || 'Day Scholar',
        hostelName: formData.residenceType === 'Hosteller' ? formData.hostelName.trim() : '',
        roomNumber: formData.residenceType === 'Hosteller' ? formData.roomNumber.trim() : '',
        members: registrationMode === 'SOLO' ? [] : teamMembers.slice(0, currentTeamSize - 1).map(m => ({
          name: m.name.trim(),
          registerNumber: m.registerNumber.trim().toUpperCase(),
          department: m.department.trim(),
          section: m.section?.trim().toUpperCase() || 'N/A',
          year: m.year,
          gender: m.gender || 'Male',
          residenceType: m.residenceType || 'Day Scholar',
          hostelName: m.residenceType === 'Hosteller' ? m.hostelName.trim() : '',
          roomNumber: m.residenceType === 'Hosteller' ? m.roomNumber.trim() : ''
        }))
      };

      const resData = await reserveSeat(payload);
      if (resData && resData.reservationId) {
        setReservationId(resData.reservationId);
        setReservationExpiresAt(resData.reservationExpiresAt);
        try {
          sessionStorage.setItem('pixelit_reservation', JSON.stringify({
            reservationId: resData.reservationId,
            eventId: payload.eventId,
            expiresAt: resData.reservationExpiresAt
          }));
        } catch (e) {}
        setCurrentStep(2);
      }
    } catch (err) {
      setServerError(err.message || 'Failed to reserve seat. Please try again.');
    } finally {
      setIsReserving(false);
    }
  };

  const handleProceedToProof = () => {
    setServerError('');
    if (timeLeftSeconds === 0 || (reservationExpiresAt && new Date(reservationExpiresAt).getTime() <= Date.now())) {
      setServerError('Your 5-minute seat reservation has expired. Please restart registration to reserve a new seat.');
      return;
    }
    setCurrentStep(3);
  };

  const handleSubmitRegistration = async (e) => {
    e.preventDefault();
    if (isClosed || isSoldOut) return;
    if (timeLeftSeconds === 0) {
      setServerError('Your 5-minute seat reservation has expired. Please restart registration.');
      return;
    }
    const txnTrim = formData.transactionId.trim();
    if (!txnTrim || !/^\d{12}$/.test(txnTrim)) {
      setServerError('12-Digit Transaction UTR / Ref Number is required (must be exactly 12 digits).');
      return;
    }
    if (!formData.paymentScreenshotFile) {
      setServerError('Payment Screenshot proof is required.');
      return;
    }

    setIsSubmitting(true);
    setServerError('');

    try {
      const formPayload = new FormData();
      if (reservationId) {
        formPayload.append('reservationId', reservationId);
      }
      formPayload.append('eventId', eventData._id || eventData.id);
      formPayload.append('registrationMode', registrationMode);

      if (registrationMode === 'SOLO') {
        formPayload.append('teamSize', '1');
        formPayload.append('teamName', `Solo-${formData.registerNumber.trim().toUpperCase()}`);
        formPayload.append('members', JSON.stringify([]));
      } else {
        formPayload.append('teamSize', String(currentTeamSize));
        formPayload.append('teamName', formData.teamName.trim());

        const activeMembers = teamMembers.slice(0, currentTeamSize - 1).map(m => ({
          name: m.name.trim(),
          registerNumber: m.registerNumber.trim().toUpperCase(),
          department: m.department.trim(),
          section: m.section?.trim().toUpperCase() || 'N/A',
          year: m.year,
          gender: m.gender || 'Male',
          residenceType: m.residenceType || 'Day Scholar',
          hostelName: m.residenceType === 'Hosteller' ? m.hostelName.trim() : '',
          roomNumber: m.residenceType === 'Hosteller' ? m.roomNumber.trim() : ''
        }));
        formPayload.append('members', JSON.stringify(activeMembers));
      }

      const finalCollegeName = formData.collegeSelect === 'Other' ? formData.customCollegeName.trim() : formData.collegeSelect;
      formPayload.append('collegeName', finalCollegeName);
      formPayload.append('leaderName', formData.leaderName.trim());
      formPayload.append('registerNumber', formData.registerNumber.trim().toUpperCase());
      formPayload.append('leaderEmail', formData.leaderEmail.trim().toLowerCase());
      formPayload.append('leaderPhone', formData.leaderPhone.trim());
      formPayload.append('department', formData.department.trim());
      formPayload.append('section', formData.section?.trim().toUpperCase() || 'N/A');
      formPayload.append('year', formData.year);
      formPayload.append('gender', formData.gender || 'Male');
      formPayload.append('residenceType', formData.residenceType || 'Day Scholar');
      if (formData.residenceType === 'Hosteller') {
        formPayload.append('hostelName', formData.hostelName.trim());
        formPayload.append('roomNumber', formData.roomNumber.trim());
      }

      formPayload.append('transactionId', formData.transactionId.trim());
      formPayload.append('paymentScreenshot', formData.paymentScreenshotFile);

      await confirmPayment(formPayload);
      try {
        sessionStorage.removeItem('pixelit_reservation');
        sessionStorage.removeItem('pixelit_form_draft');
      } catch (e) {}
      const regNum = formData.registerNumber.trim().toUpperCase();
      navigate('/verify-status', { state: { registerNumber: regNum } });
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingEvent) return <div className="min-h-[70vh] flex items-center justify-center p-8 text-zinc-400">Loading Event Details...</div>;

  if (!eventData) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center space-y-4 font-mono">
        <AlertCircle className="w-12 h-12 text-amber-400 mx-auto animate-bounce" />
        <h2 className="text-xl font-bold text-white uppercase tracking-tight">EVENT NOT FOUND OR INACTIVE</h2>
        <p className="text-xs text-zinc-400 max-w-md mx-auto">The event you are trying to register for is no longer active or available.</p>
        <button onClick={() => navigate('/')} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg cursor-pointer">
          RETURN TO HOME PAGE
        </button>
      </div>
    );
  }

  const tracks = (eventData?.tracks || []).filter(t => !t.isArchived);

  return (
    <div className="min-h-screen pb-24 text-zinc-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <StepIndicator currentStep={currentStep} />
        {eventData && (
          <div className="p-6 rounded-3xl glass-panel border border-zinc-800/80 shadow-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <span className={`w-2.5 h-2.5 rounded-full ${isClosed ? 'bg-red-400' : isSoldOut ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'}`} />
                <span className={`text-xs font-mono font-bold uppercase tracking-wider ${isClosed ? 'text-red-400' : isSoldOut ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {isClosed ? 'REGISTRATION CLOSED' : isSoldOut ? 'SEATS FULL (HELD)' : 'REGISTRATION OPEN'}
                </span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-mono uppercase tracking-tight">{eventData.eventName}</h1>
            {eventData.tagline && <p className="text-xs text-zinc-400 font-sans">{eventData.tagline}</p>}
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-400 pt-1">
              {eventData.eventDate && <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-zinc-500" />{eventData.eventDate}</span>}
              {eventData.venue && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-zinc-500" />{eventData.venue}</span>}
            </div>
          </div>
        )}
        {currentStep > 1 && (
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs shadow-xl transition-all ${
            isSubmitting
              ? 'bg-emerald-950/90 border-emerald-800 text-emerald-200'
              : timeLeftSeconds === 0
              ? 'bg-red-950/90 border-red-800 text-red-200'
              : timeLeftSeconds !== null && timeLeftSeconds < 60
              ? 'bg-amber-950/90 border-amber-800/80 text-amber-200 animate-pulse'
              : 'bg-indigo-950/80 border-indigo-500/40 text-indigo-200'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                isSubmitting
                  ? 'bg-emerald-900/50 border-emerald-700 text-emerald-300'
                  : timeLeftSeconds === 0
                  ? 'bg-red-900/50 border-red-700 text-red-300'
                  : 'bg-indigo-900/50 border-indigo-700 text-indigo-300'
              }`}>
                <Clock className={`w-5 h-5 ${isSubmitting ? 'animate-spin text-emerald-300' : timeLeftSeconds !== null && timeLeftSeconds > 0 && timeLeftSeconds < 60 ? 'animate-bounce text-amber-300' : ''}`} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white uppercase text-xs">
                    {isSubmitting
                      ? 'SUBMITTING PAYMENT PROOF...'
                      : timeLeftSeconds === 0
                      ? 'SEAT RESERVATION EXPIRED'
                      : `SEAT RESERVED (${currentTeamSize > 1 ? `${currentTeamSize} MEMBERS` : '1 SEAT'})`}
                  </span>
                  {timeLeftSeconds !== 0 && (
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${
                      isSubmitting
                        ? 'bg-emerald-900 text-emerald-300 border-emerald-700'
                        : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    }`}>
                      {isSubmitting ? 'PAUSED' : 'TEMPORARY HOLD'}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  {isSubmitting
                    ? 'Timer is paused while your payment proof image is being uploaded and verified...'
                    : timeLeftSeconds === 0
                    ? 'Your 5-minute seat reservation has expired. Please restart registration to reserve a new seat.'
                    : 'Complete payment and upload screenshot proof before the timer expires.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {timeLeftSeconds === 0 && !isSubmitting ? (
                <button
                  type="button"
                  onClick={handleRestartRegistration}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs transition-all cursor-pointer shadow-md shadow-red-950 uppercase"
                >
                  RESTART REGISTRATION
                </button>
              ) : (
                <div className="text-right">
                  <span className="text-[10px] text-zinc-400 block uppercase mb-0.5">
                    {isSubmitting ? 'STATUS' : 'TIME REMAINING'}
                  </span>
                  <span className={`text-lg font-black px-3.5 py-1 rounded-xl font-mono border inline-block ${
                    isSubmitting
                      ? 'bg-emerald-900 border-emerald-700 text-emerald-200 animate-pulse'
                      : timeLeftSeconds !== null && timeLeftSeconds < 60
                      ? 'bg-red-900 border-red-700 text-white animate-pulse'
                      : 'bg-indigo-900 border-indigo-700 text-white'
                  }`}>
                    {isSubmitting ? 'PAUSED' : formatCountdown(timeLeftSeconds)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
        {serverError && (
          <div className="p-4 bg-red-950/70 border border-red-800/80 rounded-2xl text-xs font-mono text-red-200 flex items-center gap-2.5 shadow-lg animate-shake">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}
        {currentStep === 1 && (
          <form onSubmit={handleProceedToPayment} className="p-6 sm:p-8 rounded-3xl glass-panel border border-zinc-800 space-y-6">
            <h2 className="text-base font-bold font-mono text-white uppercase border-b border-zinc-800 pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-400" />
              <span>1. {registrationMode === 'TEAM' ? 'PARTICIPANT & TEAM DETAILS' : 'PARTICIPANT DETAILS'}</span>
            </h2>
            {registrationMode === 'TEAM' && (
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4 font-mono">
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold text-xs">Team Name *</label>
                  <input type="text" name="teamName" required value={formData.teamName} onChange={handleChange} placeholder="e.g. CyberKnights" className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs focus:outline-none focus:border-indigo-500" />
                </div>
                {!isFixedTeamSize && (
                  <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                    <label className="block text-zinc-300 text-xs font-semibold">Select Team Size ({minTeamSize}–{maxTeamSize} Members)</label>
                    <div className="flex flex-wrap items-center gap-2">
                      {Array.from({ length: maxTeamSize - minTeamSize + 1 }, (_, idx) => minTeamSize + idx).map((size) => (
                        <button key={size} type="button" onClick={() => setSelectedTeamSize(size)} className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer border ${selectedTeamSize === size ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800'}`}>
                          {size} Members
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="space-y-4">
              {registrationMode === 'TEAM' && (
                <h3 className="text-xs font-bold font-mono text-indigo-300 uppercase tracking-wider pt-2 flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                  <span>TEAM LEADER PARTICIPANT DETAILS</span>
                </h3>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Full Name *</label>
                  <input type="text" name="leaderName" required value={formData.leaderName} onChange={handleChange} placeholder="e.g. Rahul Kumar" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Register Number * (9 to 11 digits)</label>
                  <input type="text" name="registerNumber" inputMode="numeric" pattern="[0-9]*" maxLength={11} required value={formData.registerNumber} onChange={handleChange} placeholder="e.g. 2100030123" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 uppercase font-mono" />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Email Address * (@klu.ac.in)</label>
                  <input type="email" name="leaderEmail" required value={formData.leaderEmail} onChange={handleChange} placeholder="e.g. 21000301234@klu.ac.in" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 font-mono" />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Phone Number * (10 digits)</label>
                  <input type="tel" name="leaderPhone" inputMode="numeric" pattern="[0-9]*" maxLength={10} required value={formData.leaderPhone} onChange={handleChange} placeholder="e.g. 9876543210" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 font-mono" />
                </div>
                {activeFormFields.showDepartment !== false && (
                  <div>
                    <label className="block text-zinc-400 mb-1 font-semibold">Department *</label>
                    <input type="text" name="department" required={activeFormFields.showDepartment !== false} value={formData.department} onChange={handleChange} placeholder="e.g. CSE / IT / ECE" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500" />
                  </div>
                )}
                {activeFormFields.showYear !== false && (
                  <div>
                    <label className="block text-zinc-400 mb-1 font-semibold">Year of Study *</label>
                    <select name="year" required={activeFormFields.showYear !== false} value={formData.year} onChange={handleChange} className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                      <option value="" disabled>Select Year</option>
                      {YEARS_OF_STUDY.map((y, i) => <option key={i} value={y}>{y}</option>)}
                    </select>
                  </div>
                )}
                {activeFormFields.showSection !== false && (
                  <div>
                    <label className="block text-zinc-400 mb-1 font-semibold">Section</label>
                    <input type="text" name="section" value={formData.section} onChange={handleChange} placeholder="e.g. K" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 uppercase" />
                  </div>
                )}
                {activeFormFields.showGender !== false && (
                  <div>
                    <label className="block text-zinc-400 mb-1 font-semibold">Gender *</label>
                    <select name="gender" required={activeFormFields.showGender !== false} value={formData.gender} onChange={handleChange} className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                      {GENDERS.map((g, i) => <option key={i} value={g.id}>{g.label}</option>)}
                    </select>
                  </div>
                )}
                {activeFormFields.showResidenceType !== false && (
                  <>
                    <div className="sm:col-span-2">
                      <label className="block text-zinc-400 mb-1 font-semibold">Residence Type *</label>
                      <select name="residenceType" required={activeFormFields.showResidenceType !== false} value={formData.residenceType} onChange={handleChange} className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                        {RESIDENCE_TYPES.map((r, i) => <option key={i} value={r}>{r}</option>)}
                      </select>
                    </div>
                    {formData.residenceType === 'Hosteller' && (
                      <>
                        <div>
                          <label className="block text-zinc-400 mb-1 font-semibold">Hostel Name *</label>
                          <select name="hostelName" required={formData.residenceType === 'Hosteller'} value={formData.hostelName} onChange={handleChange} className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                            <option value="" disabled>Select Hostel</option>
                            {getHostelOptions(formData.gender).map((h, i) => (
                              <option key={i} value={h}>{h}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-zinc-400 mb-1 font-semibold">Room Number *</label>
                          <input type="text" name="roomNumber" inputMode="numeric" pattern="[0-9]*" required={formData.residenceType === 'Hosteller'} value={formData.roomNumber} onChange={handleChange} placeholder="e.g. 402" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 font-mono" />
                        </div>
                      </>
                    )}
                  </>
                )}
                {activeFormFields.showCollegeName !== false && (
                  <div className="sm:col-span-2 space-y-4">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-semibold">College Name *</label>
                      <select name="collegeSelect" required={activeFormFields.showCollegeName !== false} value={formData.collegeSelect} onChange={handleChange} className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                        {COLLEGES.map((c, i) => <option key={i} value={c}>{c}</option>)}
                      </select>
                    </div>
                    {formData.collegeSelect === 'Other' && (
                      <div>
                        <label className="block text-zinc-400 mb-1 font-semibold">Specify College Name *</label>
                        <input type="text" name="customCollegeName" required={formData.collegeSelect === 'Other'} value={formData.customCollegeName} onChange={handleChange} placeholder="Enter your college name" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            {registrationMode === 'TEAM' && currentTeamSize > 1 && (
              <div className="space-y-6 pt-4 border-t border-zinc-800">
                {Array.from({ length: currentTeamSize - 1 }, (_, idx) => {
                  const m = teamMembers[idx];
                  return (
                    <div key={idx} className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
                      <h3 className="text-xs font-bold font-mono text-cyan-300 uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800/80 pb-2">
                        <User className="w-3.5 h-3.5 text-cyan-400" />
                        <span>TEAM MEMBER {idx + 1}</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                        <div>
                          <label className="block text-zinc-400 mb-1 font-semibold">Full Name *</label>
                          <input type="text" required value={m.name} onChange={(e) => handleMemberChange(idx, 'name', e.target.value)} placeholder="e.g. Ananya Sharma" className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500" />
                        </div>
                        <div>
                          <label className="block text-zinc-400 mb-1 font-semibold">Register Number * (9 to 11 digits)</label>
                          <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={11} required value={m.registerNumber} onChange={(e) => handleMemberChange(idx, 'registerNumber', e.target.value)} placeholder="e.g. 2100030123" className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 uppercase font-mono" />
                        </div>
                        {activeFormFields.showDepartment !== false && (
                          <div>
                            <label className="block text-zinc-400 mb-1 font-semibold">Department *</label>
                            <input type="text" required={activeFormFields.showDepartment !== false} value={m.department} onChange={(e) => handleMemberChange(idx, 'department', e.target.value)} placeholder="e.g. CSE / IT / ECE" className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500" />
                          </div>
                        )}
                        {activeFormFields.showYear !== false && (
                          <div>
                            <label className="block text-zinc-400 mb-1 font-semibold">Year of Study *</label>
                            <select required={activeFormFields.showYear !== false} value={m.year} onChange={(e) => handleMemberChange(idx, 'year', e.target.value)} className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                              <option value="" disabled>Select Year</option>
                              {YEARS_OF_STUDY.map((y, i) => <option key={i} value={y}>{y}</option>)}
                            </select>
                          </div>
                        )}
                        {activeFormFields.showSection !== false && (
                          <div>
                            <label className="block text-zinc-400 mb-1 font-semibold">Section</label>
                            <input type="text" value={m.section} onChange={(e) => handleMemberChange(idx, 'section', e.target.value)} placeholder="e.g. A" className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 uppercase" />
                          </div>
                        )}
                        {activeFormFields.showGender !== false && (
                          <div>
                            <label className="block text-zinc-400 mb-1 font-semibold">Gender *</label>
                            <select required={activeFormFields.showGender !== false} value={m.gender} onChange={(e) => handleMemberChange(idx, 'gender', e.target.value)} className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                              {GENDERS.map((g, i) => <option key={i} value={g.id}>{g.label}</option>)}
                            </select>
                          </div>
                        )}
                        {activeFormFields.showResidenceType !== false && (
                          <>
                            <div className="sm:col-span-2">
                              <label className="block text-zinc-400 mb-1 font-semibold">Residence Type *</label>
                              <select required={activeFormFields.showResidenceType !== false} value={m.residenceType} onChange={(e) => handleMemberChange(idx, 'residenceType', e.target.value)} className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                                {RESIDENCE_TYPES.map((r, i) => <option key={i} value={r}>{r}</option>)}
                              </select>
                            </div>
                            {m.residenceType === 'Hosteller' && (
                              <>
                                <div>
                                  <label className="block text-zinc-400 mb-1 font-semibold">Hostel Name *</label>
                                  <select required={m.residenceType === 'Hosteller'} value={m.hostelName} onChange={(e) => handleMemberChange(idx, 'hostelName', e.target.value)} className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500">
                                    <option value="" disabled>Select Hostel</option>
                                    {getHostelOptions(m.gender).map((h, i) => (
                                      <option key={i} value={h}>{h}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-zinc-400 mb-1 font-semibold">Room Number *</label>
                                  <input type="text" inputMode="numeric" pattern="[0-9]*" required={m.residenceType === 'Hosteller'} value={m.roomNumber} onChange={(e) => handleMemberChange(idx, 'roomNumber', e.target.value)} placeholder="e.g. 102" className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 font-mono" />
                                </div>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="pt-4 border-t border-zinc-800">
              <button 
                type="submit" 
                disabled={isClosed || isSoldOut || isReserving}
                className={`w-full min-h-[50px] rounded-2xl font-mono font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                  isClosed || isSoldOut || isReserving
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-60 border border-zinc-800' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer shadow-xl shadow-indigo-950'
                }`}
              >
                <span>{isReserving ? 'RESERVING SEAT...' : isClosed ? 'REGISTRATION CLOSED' : isSoldOut ? 'SEATS FULL (TEMPORARILY HELD)' : 'PROCEED TO PAYMENT'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
        {currentStep === 2 && (
          <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-zinc-800 space-y-6">
            <h2 className="text-base font-bold font-mono text-white uppercase border-b border-zinc-800 pb-3 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-indigo-400" />
              <span>2. PAYMENT & VERIFICATION</span>
            </h2>
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
              <div>
                <span className="text-zinc-400 text-xs block">Event Entry Fee</span>
                <span className="text-white text-sm font-semibold">{eventData.eventName}</span>
                <span className="text-[11px] text-indigo-300 block mt-0.5">{currentTeamSize > 1 ? `Team of ${currentTeamSize} Members (₹${unitFee}/member)` : 'Solo Participant'}</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-zinc-500 block uppercase">Total Amount</span>
                <span className="text-2xl font-extrabold text-emerald-400 font-mono">{currentTeamSize > 1 ? `₹${unitFee} × ${currentTeamSize} = ₹${totalAmount}` : `₹${totalAmount}`}</span>
              </div>
            </div>
            <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-center space-y-4">
              {eventData.qrCode?.url ? (
                <div className="space-y-3 flex flex-col items-center">
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 uppercase tracking-wider inline-block">● OFFICIAL EVENT PAYMENT QR</span>
                  <div className="w-60 h-60 bg-white p-3 rounded-2xl border-2 border-indigo-500/50 shadow-2xl shadow-indigo-950/60 flex items-center justify-center relative overflow-hidden">
                    <img src={eventData.qrCode.url} alt={`${eventData.eventName} Payment QR`} className="w-full h-full object-contain rounded-xl" />
                  </div>
                  <p className="text-xs text-zinc-300 font-mono max-w-sm mx-auto leading-relaxed">
                    Scan the QR code above using any supported UPI App (GPay / PhonePe / Paytm / BHIM) and complete the payment of <strong className="text-emerald-400 font-bold">₹{totalAmount}</strong>.
                  </p>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-amber-950/40 border border-amber-800/80 text-center space-y-2 max-w-md mx-auto">
                  <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
                  <h4 className="text-xs font-bold text-amber-200 font-mono uppercase">Payment QR Not Configured</h4>
                </div>
              )}
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 font-mono text-xs inline-flex flex-wrap items-center justify-center gap-2">
                <span className="text-zinc-400">UPI Payment Address:</span>
                <strong className="text-indigo-300 text-sm">{eventData.upiId || 'pixelit@upi'}</strong>
              </div>
            </div>

            {/* Official WhatsApp Groups on Step 2 */}
            {eventData.whatsappGroups && eventData.whatsappGroups.length > 0 && (
              <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-800/80 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">OFFICIAL WHATSAPP COMMUNICATION GROUP(S)</h4>
                    <p className="text-[11px] text-emerald-300 font-mono">Join the official group for instant event updates, announcements & support.</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {eventData.whatsappGroups.map((grp, idx) => (
                    <a
                      key={idx}
                      href={grp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-950 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-white" />
                      <span>JOIN {grp.name?.toUpperCase() || 'WHATSAPP GROUP'}</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button type="button" onClick={() => setCurrentStep(1)} className="w-1/3 min-h-[48px] rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5">
                <ArrowLeft className="w-4 h-4" />
                <span>BACK</span>
              </button>
              <button type="button" onClick={handleProceedToProof} className="w-2/3 min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs transition-all cursor-pointer shadow-lg shadow-indigo-950 flex items-center justify-center gap-1.5">
                <span>I'VE MADE THE PAYMENT</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {currentStep === 3 && (
          <form onSubmit={handleSubmitRegistration} className="p-6 sm:p-8 rounded-3xl glass-panel border border-zinc-800 space-y-6">
            <h2 className="text-base font-bold font-mono text-white uppercase border-b border-zinc-800 pb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-indigo-400" />
              <span>3. PAYMENT PROOF SUBMISSION</span>
            </h2>

            {/* Official WhatsApp Groups on Step 3 (After clicking "I'VE MADE THE PAYMENT") */}
            {eventData.whatsappGroups && eventData.whatsappGroups.length > 0 && (
              <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-800/80 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">JOIN OFFICIAL WHATSAPP GROUP(S)</h4>
                    <p className="text-[11px] text-emerald-300 font-mono">Join the official WhatsApp group for instant event updates, announcements & participant coordination.</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {eventData.whatsappGroups.map((grp, idx) => (
                    <a
                      key={idx}
                      href={grp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-950 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-white" />
                      <span>JOIN {grp.name?.toUpperCase() || 'WHATSAPP GROUP'}</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="text-zinc-400">Total Fee Amount Paid ({currentTeamSize > 1 ? `${currentTeamSize} Members` : 'Solo'}):</span>
              <span className="text-emerald-400 font-bold text-sm">{currentTeamSize > 1 ? `₹${unitFee} × ${currentTeamSize} = ₹${totalAmount}` : `₹${totalAmount}`}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">12-Digit Transaction UTR / Ref No *</label>
                <input type="text" name="transactionId" inputMode="numeric" pattern="[0-9]*" maxLength={12} required value={formData.transactionId} onChange={handleChange} placeholder="e.g. 428901239845" className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-indigo-500 font-mono" />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Payment Screenshot Proof *</label>
                <input type="file" accept="image/*" required onChange={handleFileChange} className="w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs" />
              </div>
            </div>
            {screenshotPreview && (
              <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 max-w-xs space-y-1">
                <span className="text-[10px] font-mono text-zinc-400 block">Screenshot Preview:</span>
                <img src={screenshotPreview} alt="Screenshot Preview" className="h-40 object-contain rounded-xl border border-zinc-800 bg-black" />
              </div>
            )}
            <div className="flex items-center gap-3 pt-4 border-t border-zinc-800">
              <button type="button" onClick={() => setCurrentStep(2)} disabled={isSubmitting} className="w-1/3 min-h-[50px] rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50">
                <ArrowLeft className="w-4 h-4" />
                <span>BACK</span>
              </button>
              <button type="submit" disabled={isSubmitting || timeLeftSeconds === 0} className={`w-2/3 min-h-[50px] rounded-2xl font-mono font-bold text-xs transition-all shadow-xl flex items-center justify-center gap-2 ${
                timeLeftSeconds === 0
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-800 opacity-60'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer shadow-indigo-950 disabled:opacity-50'
              }`}>
                {isSubmitting ? <span>Submitting...</span> : timeLeftSeconds === 0 ? <span>RESERVATION EXPIRED</span> : <><span>CONFIRM REGISTRATION & SUBMIT PROOF</span><CheckCircle2 className="w-4 h-4 text-emerald-400" /></>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
