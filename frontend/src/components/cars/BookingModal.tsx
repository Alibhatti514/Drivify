import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { type Car } from './CarCard';
import { useAuth } from '../../context/AuthContext';

interface BookingModalProps {
    car: Car;
    onClose: () => void;
    initialStartDate?: string;
    initialEndDate?: string;
}

const BookingModal: React.FC<BookingModalProps> = ({ car, onClose, initialStartDate, initialEndDate }) => {
    const { token, user } = useAuth();

    const [step, setStep] = useState(1);

    // Step 1: Dates
    const [startDate, setStartDate] = useState(initialStartDate || '');
    const [endDate, setEndDate] = useState(initialEndDate || '');
    const [couponCode, setCouponCode] = useState('');
    const [discountApplied, setDiscountApplied] = useState(false);
    const [discountPercent, setDiscountPercent] = useState(0);

    // Step 2: Payment
    const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'WALLET' | 'CASH'>('CARD');
    const [cardNumber, setCardNumber] = useState('');
    const [cardName, setCardName] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [isCardFlipped, setIsCardFlipped] = useState(false);
    const [currentCardBackground] = useState(Math.floor(Math.random() * 25 + 1));

    const getCardType = () => {
        const reVisa = new RegExp("^4");
        if (cardNumber.match(reVisa) != null) return "visa";
        const reAmex = new RegExp("^(34|37)");
        if (cardNumber.match(reAmex) != null) return "amex";
        const reMaster = new RegExp("^5[1-5]");
        if (cardNumber.match(reMaster) != null) return "mastercard";
        const reDiscover = new RegExp("^6011");
        if (cardNumber.match(reDiscover) != null) return "discover";
        const reTroy = new RegExp("^9792");
        if (cardNumber.match(reTroy) != null) return "troy";
        return "visa";
    };
    const cardType = getCardType();

    const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value.replace(/\D/g, '');
        if (getCardType() === 'amex') {
            if (val.length > 4 && val.length <= 10) val = val.substring(0, 4) + ' ' + val.substring(4);
            else if (val.length > 10) val = val.substring(0, 4) + ' ' + val.substring(4, 10) + ' ' + val.substring(10, 15);
        } else {
            val = val.match(/.{1,4}/g)?.join(' ') || val;
            val = val.substring(0, 19);
        }
        setCardNumber(val);
    };

    const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length >= 2) {
            val = val.substring(0, 2) + '/' + val.substring(2, 4);
        }
        setExpiry(val);
    };
    const [walletType, setWalletType] = useState('Easypaisa');
    const [phoneNumber, setPhoneNumber] = useState('');

    // Step 3: OTP Verification
    const [otpCode, setOtpCode] = useState('');
    const [timeLeft, setTimeLeft] = useState(0);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Global Modal States
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (timeLeft > 0) {
            timerRef.current = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
        }
        return () => clearTimeout(timerRef.current as ReturnType<typeof setTimeout>);
    }, [timeLeft]);

    const handleToPayment = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (new Date(startDate) >= new Date(endDate)) {
            setError('End date must be strictly after the start date.');
            return;
        }
        setStep(2);
    };

    const requestOtp = async () => {
        setError('');
        try {
            await api.post('/auth/request-booking-otp', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTimeLeft(60);
            setStep(3);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to dispatch security code.');
        }
    };

    const handleToVerification = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const minLength = getCardType() === 'amex' ? 17 : 19;
        if (paymentMethod === 'CARD') {
            if (cardNumber.length < minLength || expiry.length < 5 || cvv.length < (getCardType() === 'amex' ? 4 : 3)) {
                setError('Please enter valid, complete card credentials to proceed.');
                return;
            }

            // Luhn Algorithm Check
            const rawNum = cardNumber.replace(/\D/g, '');
            let sum = 0;
            let shouldDouble = false;
            for (let i = rawNum.length - 1; i >= 0; i--) {
                let digit = parseInt(rawNum.charAt(i), 10);
                if (shouldDouble) {
                    if ((digit *= 2) > 9) digit -= 9;
                }
                sum += digit;
                shouldDouble = !shouldDouble;
            }
            if (sum % 10 !== 0) {
                setError('Invalid credit card number.');
                return;
            }
        }
        if (paymentMethod === 'WALLET' && phoneNumber.length < 11) {
            setError('Please enter a valid 11-digit phone number.');
            return;
        }

        requestOtp();
    };

    const handleFinalBookingSubmission = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/rentals/', {
                car_id: car.id,
                start_date: new Date(startDate).toISOString(),
                end_date: new Date(endDate).toISOString(),
                payment_method: paymentMethod,
                otp_code: otpCode,
                coupon_code: discountApplied ? couponCode.toUpperCase() : null
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setStep(4);
            setTimeout(() => onClose(), 2500);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to establish booking. Code may be invalid or expired.');
            setLoading(false);
        }
    };

    const days = startDate && endDate ? Math.max(1, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 3600 * 24))) : 0;
    const rawCost = days * car.daily_rent;
    const totalCost = discountApplied ? rawCost * (1 - discountPercent / 100) : rawCost;

    return (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(3px)' }} tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content shadow-lg border-0">
                    <div className="modal-header bg-primary text-white border-0">
                        <h5 className="modal-title fw-bold">Secure Booking: {car.model}</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <div className="modal-body p-4">
                        {error && <div className="alert alert-danger mb-4 shadow-sm">{error}</div>}

                        {/* Step Navigation Progress */}
                        {step < 4 && (
                            <div className="d-flex justify-content-between mb-4">
                                <span className={`badge rounded-pill ${step >= 1 ? 'bg-primary' : 'bg-light text-dark border'}`}>1. Dates</span>
                                <span className={`badge rounded-pill ${step >= 2 ? 'bg-primary' : 'bg-light text-dark border'}`}>2. Payment</span>
                                <span className={`badge rounded-pill ${step >= 3 ? 'bg-primary' : 'bg-light text-dark border'}`}>3. Verify</span>
                            </div>
                        )}

                        {/* STEP 1: Date Selection */}
                        {step === 1 && (
                            <form onSubmit={handleToPayment} className="animate__animated animate__fadeIn">
                                <div className="mb-3">
                                    <label className="form-label text-muted fw-bold">Pickup Date & Time</label>
                                    <input type="datetime-local" className="form-control form-control-lg" value={startDate} onChange={e => setStartDate(e.target.value)} required />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label text-muted fw-bold">Return Date & Time</label>
                                    <input type="datetime-local" className="form-control form-control-lg" value={endDate} onChange={e => setEndDate(e.target.value)} required />
                                </div>

                                {days > 0 && (
                                    <div className="alert alert-light border border-info border-2 bg-info bg-opacity-10 shadow-sm">
                                        <div className="d-flex justify-content-between">
                                            <span>Price per day:</span>
                                            <strong>PKR {car.daily_rent}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <span>Duration:</span>
                                            <strong>{days} Days</strong>
                                        </div>
                                        <hr />
                                        <div className="d-flex justify-content-between fs-5 text-primary">
                                            <span>Total Estimation:</span>
                                            <strong>PKR {totalCost.toLocaleString()}</strong>
                                        </div>
                                    </div>
                                )}

                                <div className="d-grid mt-4">
                                    <button type="submit" className="btn btn-primary btn-lg rounded-pill shadow-sm">Proceed to Payment <i className="fas fa-arrow-right ms-2"></i></button>
                                </div>
                            </form>
                        )}

                        {/* STEP 2: Dummy Payment Form */}
                        {step === 2 && (
                            <form onSubmit={handleToVerification} className="animate__animated animate__fadeInRight">
                                <div className="alert alert-light border bg-primary bg-opacity-10 shadow-sm mb-3">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Total Estimation:</span>
                                        <strong className={discountApplied ? "text-decoration-line-through text-muted" : "fs-5 text-primary"}>PKR {rawCost.toLocaleString()}</strong>
                                    </div>
                                    {discountApplied && (
                                        <>
                                            <div className="d-flex justify-content-between mb-2 text-success">
                                                <span>Coupon Discount ({discountPercent}%):</span>
                                                <strong>- PKR {(rawCost * (discountPercent / 100)).toLocaleString()}</strong>
                                            </div>
                                            <hr className="my-2" />
                                            <div className="d-flex justify-content-between fs-5 text-primary">
                                                <span>Total Due Now:</span>
                                                <strong>PKR {totalCost.toLocaleString()}</strong>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="input-group mb-4 shadow-sm">
                                    <input type="text" className="form-control" placeholder="Promo / Coupon Code" aria-label="Coupon Code" value={couponCode} onChange={e => setCouponCode(e.target.value)} disabled={discountApplied} />
                                    <button type="button" className={`btn ${discountApplied ? 'btn-danger' : 'btn-outline-primary fw-bold'}`}
                                        onClick={async () => {
                                            if (discountApplied) {
                                                setDiscountApplied(false);
                                                setDiscountPercent(0);
                                                setCouponCode('');
                                                setError('');
                                            } else {
                                                try {
                                                    const res = await api.post('/rentals/verify-coupon', { coupon_code: couponCode }, {
                                                        headers: { Authorization: `Bearer ${token}` }
                                                    });
                                                    if (res.data.valid) {
                                                        setDiscountPercent(res.data.discount_percent);
                                                        setDiscountApplied(true);
                                                        setError('');
                                                    }
                                                } catch (err: any) {
                                                    setError(err.response?.data?.detail || "Invalid or expired coupon code.");
                                                }
                                            }
                                        }}
                                        disabled={!discountApplied && !couponCode}
                                    >
                                        {discountApplied ? <><i className="fas fa-times-circle me-1"></i> Remove</> : 'Apply Discount'}
                                    </button>
                                </div>

                                <label className="form-label text-muted fw-bold mb-3">Select Payment Method</label>
                                <div className="mb-4">
                                    <div className={`payment-card card mb-2 cursor-pointer transition ${paymentMethod === 'CARD' ? 'border-primary bg-light' : ''}`} onClick={() => setPaymentMethod('CARD')}>
                                        <div className="card-body py-2 px-3 d-flex align-items-center">
                                            <input type="radio" className="form-check-input me-3 mt-0" checked={paymentMethod === 'CARD'} readOnly />
                                            <i className="fas fa-credit-card text-primary fs-4 me-3"></i>
                                            <span className="fw-bold">Credit/Debit Card</span>
                                        </div>
                                    </div>
                                    <div className={`payment-card card mb-2 cursor-pointer transition ${paymentMethod === 'WALLET' ? 'border-primary bg-light' : ''}`} onClick={() => setPaymentMethod('WALLET')}>
                                        <div className="card-body py-2 px-3 d-flex align-items-center">
                                            <input type="radio" className="form-check-input me-3 mt-0" checked={paymentMethod === 'WALLET'} readOnly />
                                            <i className="fas fa-wallet text-success fs-4 me-3"></i>
                                            <span className="fw-bold">Mobile Wallet</span>
                                        </div>
                                    </div>
                                    <div className={`payment-card card mb-2 cursor-pointer transition ${paymentMethod === 'CASH' ? 'border-primary bg-light' : ''}`} onClick={() => setPaymentMethod('CASH')}>
                                        <div className="card-body py-2 px-3 d-flex align-items-center">
                                            <input type="radio" className="form-check-input me-3 mt-0" checked={paymentMethod === 'CASH'} readOnly />
                                            <i className="fas fa-money-bill-wave text-warning fs-4 me-3"></i>
                                            <span className="fw-bold">Cash on Arrival</span>
                                        </div>
                                    </div>
                                </div>

                                {paymentMethod === 'CARD' && (
                                    <>
                                        <div className="card-list mb-3 mt-3 d-flex justify-content-center" style={{ marginBottom: '20px' }}>
                                            <div style={{ height: '200px', maxWidth: '320px', width: '100%', margin: '0 auto', position: 'relative', perspective: '1000px' }}>

                                                {/* Card Front */}
                                                <div style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, borderRadius: '15px', overflow: 'hidden', boxShadow: '0 20px 60px 0 rgba(14, 42, 90, 0.55)', backfaceVisibility: 'hidden', transform: isCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)', transition: 'transform 0.8s cubic-bezier(0.71, 0.03, 0.56, 0.85)', transformStyle: 'preserve-3d' }}>
                                                    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: '#1c1d27' }}>
                                                        <img src={`/images/card/${currentCardBackground}.jpeg`} alt="bg" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                                                    </div>

                                                    <div style={{ position: 'relative', height: '100%', zIndex: 4, padding: '25px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textShadow: '2px 2px 4px rgba(0,0,0,0.6)' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                            <img src="/images/card/chip.png" alt="chip" style={{ width: '45px' }} />
                                                            <img src={`/images/card/${cardType}.png`} alt="type" style={{ height: '35px', objectFit: 'contain' }} />
                                                        </div>

                                                        <div style={{ color: '#fff', fontSize: '22px', letterSpacing: '1px', fontFamily: '"Source Code Pro", monospace', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                                            {cardNumber.length ? cardNumber : '#### #### #### ####'}
                                                        </div>

                                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fff' }}>
                                                            <div>
                                                                <div style={{ fontSize: '12px', opacity: 0.8 }}>Card Holder</div>
                                                                <div style={{ fontSize: '16px', textTransform: 'uppercase', fontFamily: '"Source Code Pro", monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>{cardName || 'FULL NAME'}</div>
                                                            </div>
                                                            <div style={{ textAlign: 'right' }}>
                                                                <div style={{ fontSize: '12px', opacity: 0.8 }}>Expires</div>
                                                                <div style={{ fontSize: '16px', fontFamily: '"Source Code Pro", monospace' }}>{expiry || 'MM/YY'}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Card Back */}
                                                <div style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, borderRadius: '15px', overflow: 'hidden', boxShadow: '0 20px 60px 0 rgba(14, 42, 90, 0.55)', backfaceVisibility: 'hidden', transform: isCardFlipped ? 'rotateY(0deg)' : 'rotateY(-180deg)', transition: 'transform 0.8s cubic-bezier(0.71, 0.03, 0.56, 0.85)', transformStyle: 'preserve-3d' }}>
                                                    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: '#1c1d27' }}>
                                                        <img src={`/images/card/${currentCardBackground}.jpeg`} alt="bg" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                                                    </div>

                                                    <div style={{ background: 'rgba(0, 0, 19, 0.8)', width: '100%', height: '45px', marginTop: '30px', position: 'relative', zIndex: 2 }}></div>

                                                    <div style={{ padding: '15px 25px', textAlign: 'right', position: 'relative', zIndex: 2 }}>
                                                        <div style={{ color: '#fff', fontSize: '14px', marginBottom: '5px', opacity: 0.9 }}>CVV</div>
                                                        <div style={{ background: '#fff', height: '40px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 15px', color: '#1a3b5d', fontSize: '18px', letterSpacing: '4px' }}>
                                                            {cvv.replace(/./g, '*')}
                                                        </div>
                                                        <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'flex-end' }}>
                                                            <img src={`/images/card/${cardType}.png`} alt="type" style={{ height: '35px', objectFit: 'contain', opacity: 0.8 }} />
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>
                                        </div>

                                        <div className="p-3 border rounded mb-4 bg-white shadow-sm mt-3">
                                            <div className="mb-3 card-input mt-3">
                                                <label className="card-input__label text-muted small fw-bold">Card Number</label>
                                                <input type="text" className="card-input__input form-control font-monospace" placeholder="1234 5678 1234 5678" value={cardNumber} onChange={handleCardNumberChange} required />
                                            </div>
                                            <div className="mb-3 card-input">
                                                <label className="card-input__label text-muted small fw-bold">Card Holders Name</label>
                                                <input type="text" className="card-input__input form-control" placeholder="Full Name" value={cardName} onChange={e => setCardName(e.target.value)} required />
                                            </div>
                                            <div className="row mt-2">
                                                <div className="col-8 card-input">
                                                    <label className="card-input__label text-muted small fw-bold">Expiration Date</label>
                                                    <input type="text" className="card-input__input form-control text-center" placeholder="MM/YY" maxLength={5} value={expiry} onChange={handleExpiryChange} required />
                                                </div>
                                                <div className="col-4 card-input">
                                                    <label className="card-input__label text-muted small fw-bold">CVV</label>
                                                    <input type="text" className="card-input__input form-control text-center" placeholder="***" maxLength={cardType === 'amex' ? 4 : 3} value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g, ''))} onFocus={() => setIsCardFlipped(true)} onBlur={() => setIsCardFlipped(false)} required />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {paymentMethod === 'WALLET' && (
                                    <div className="p-3 border rounded mb-4 bg-white shadow-sm">
                                        <div className="mb-3">
                                            <label className="form-label small">Wallet Provider</label>
                                            <select className="form-select" value={walletType} onChange={e => setWalletType(e.target.value)}>
                                                <option>Easypaisa</option>
                                                <option>JazzCash</option>
                                                <option>Nayapay</option>
                                                <option>Sadapay</option>
                                            </select>
                                        </div>
                                        <div className="mb-2">
                                            <label className="form-label small">Mobile Number</label>
                                            <input type="number" className="form-control" placeholder="03XXXXXXXXX" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} required />
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === 'CASH' && (
                                    <div className="alert alert-warning border text-center shadow-sm">
                                        <i className="fas fa-info-circle fs-4 mb-2 d-block"></i>
                                        Please ensure you have physical cash available upon picking up your rental.
                                    </div>
                                )}

                                <div className="d-flex justify-content-between mt-3">
                                    <button type="button" className="btn btn-light border" onClick={() => setStep(1)}>Back</button>
                                    <button type="submit" className="btn btn-primary px-4 shadow-sm">Secure Checkout <i className="fas fa-lock ms-2"></i></button>
                                </div>
                            </form>
                        )}

                        {/* STEP 3: OTP Verification Popup Context */}
                        {step === 3 && (
                            <form onSubmit={handleFinalBookingSubmission} className="animate__animated animate__zoomIn">
                                <div className="text-center mb-4">
                                    <div className="p-3 bg-light rounded-circle d-inline-block mb-3 shadow-sm border">
                                        <i className="fas fa-shield-alt text-primary fs-1"></i>
                                    </div>
                                    <h4>Final Verification</h4>
                                    <p className="text-muted small">
                                        To securely complete your booking, please enter the exactly 6-digit pin sent to <strong>{user?.email}</strong>.
                                    </p>
                                </div>

                                <div className="mb-4 text-center">
                                    <input
                                        type="text"
                                        className="form-control form-control-lg text-center fw-bold bg-white"
                                        placeholder="------"
                                        style={{ letterSpacing: '8px', fontSize: '1.5rem' }}
                                        maxLength={6}
                                        value={otpCode}
                                        onChange={e => setOtpCode(e.target.value)}
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div className="d-grid mt-3">
                                    <button type="submit" className="btn btn-success btn-lg shadow" disabled={loading}>
                                        {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fas fa-check-circle me-2"></i>}
                                        {loading ? 'Processing Transaction...' : 'Confirm Payment & Book'}
                                    </button>
                                </div>
                                <div className="text-center mt-3">
                                    <button type="button" className={`btn btn-link text-decoration-none small ${timeLeft > 0 ? 'text-muted disabled' : 'text-primary'}`} onClick={requestOtp}>
                                        {timeLeft > 0 ? `Resend new code in ${timeLeft}s` : 'Resend Code'}
                                    </button>
                                    <br />
                                    <button type="button" className="btn btn-link text-decoration-none small text-danger mt-1" onClick={() => setStep(2)}>Cancel Checkout</button>
                                </div>
                            </form>
                        )}

                        {/* STEP 4: Success Terminal */}
                        {step === 4 && (
                            <div className="text-center py-4 animate__animated animate__jackInTheBox">
                                <i className="fas fa-check-circle text-success mb-3 shadow-sm rounded-circle bg-white" style={{ fontSize: '4rem' }}></i>
                                <h4 className="fw-bold text-dark">Payment Received! 🚀</h4>
                                <p className="text-muted fs-6 mt-2 px-3">
                                    Your booking for <b>{car.model}</b> is currently pending <b>Admin Approval</b>.<br />
                                    Your official Drivify invoice will be dispatched directly to your email immediately upon verification!
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .cursor-pointer { cursor: pointer; }
                .transition { transition: all 0.2s ease-in-out; }
                .payment-card:hover { transform: translateY(-2px); border-color: #0d6efd; }
            `}</style>
        </div>
    );
};

export default BookingModal;
