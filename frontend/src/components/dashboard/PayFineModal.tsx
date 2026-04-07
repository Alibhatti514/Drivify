import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

interface PayFineModalProps {
    rentalId: number;
    carModel: string;
    fineAmount: number;
    onClose: () => void;
}

const PayFineModal: React.FC<PayFineModalProps> = ({ rentalId, carModel, fineAmount, onClose }) => {
    const { token, user } = useAuth();

    // Step 2: Payment
    const [step, setStep] = useState(2);
    const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'WALLET' | 'CASH'>('CARD');
    const [cardNumber, setCardNumber] = useState('');
    const [cardName, setCardName] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [isCardFlipped, setIsCardFlipped] = useState(false);
    const [currentCardBackground] = useState(Math.floor(Math.random() * 25 + 1));
    const [walletType, setWalletType] = useState('Easypaisa');
    const [phoneNumber, setPhoneNumber] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const getCardType = () => {
        const reVisa = new RegExp("^4");
        if (cardNumber.match(reVisa) != null) return "visa";
        const reAmex = new RegExp("^(34|37)");
        if (cardNumber.match(reAmex) != null) return "amex";
        const reMaster = new RegExp("^5[1-5]");
        if (cardNumber.match(reMaster) != null) return "mastercard";
        const reDiscover = new RegExp("^6011");
        if (cardNumber.match(reDiscover) != null) return "discover";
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

    const handleFinalBookingSubmission = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const minLength = getCardType() === 'amex' ? 17 : 19;
        if (paymentMethod === 'CARD') {
            if (cardNumber.length < minLength || expiry.length < 5 || cvv.length < (getCardType() === 'amex' ? 4 : 3)) {
                setError('Please enter valid, complete card credentials to proceed.');
                setLoading(false);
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
                setLoading(false);
                return;
            }
        }
        if (paymentMethod === 'WALLET' && phoneNumber.length < 11) {
            setError('Please enter a valid 11-digit phone number.');
            setLoading(false);
            return;
        }

        try {
            await api.post(`/rentals/${rentalId}/pay-fine`, {
                payment_method: paymentMethod,
                otp_code: "BYPASSED_DUMMY" // Skip OTP for fine to save UX clicks, just process transaction natively
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setStep(4);
            setTimeout(() => {
                onClose();
                window.location.reload(); // Refresh dashboard safely
            }, 2500);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to establish payment.');
            setLoading(false);
        }
    };

    return (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(3px)' }} tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content shadow-lg border-0">
                    <div className="modal-header bg-danger text-white border-0">
                        <h5 className="modal-title fw-bold">Pay Overdue Penalty: {carModel}</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <div className="modal-body p-4">
                        {error && <div className="alert alert-danger mb-4 shadow-sm">{error}</div>}

                        {step < 4 && (
                            <div className="d-flex justify-content-center mb-4">
                                <span className="badge rounded-pill bg-danger shadow-sm">Secure Penalty Checkout</span>
                            </div>
                        )}

                        {step === 2 && (
                            <form onSubmit={handleFinalBookingSubmission} className="animate__animated animate__fadeInRight">
                                <div className="alert alert-light border bg-danger bg-opacity-10 d-flex justify-content-between mb-4 shadow-sm">
                                    <span>Overdue Penalty Due Now:</span>
                                    <strong className="fs-5 text-danger">PKR {fineAmount.toLocaleString()}</strong>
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
                                            <i className="fas fa-wallet text-warning fs-4 me-3"></i>
                                            <span className="fw-bold">Mobile Wallet</span>
                                        </div>
                                    </div>
                                    <div className={`payment-card card mb-2 cursor-pointer transition ${paymentMethod === 'CASH' ? 'border-primary bg-light' : ''}`} onClick={() => setPaymentMethod('CASH')}>
                                        <div className="card-body py-2 px-3 d-flex align-items-center">
                                            <input type="radio" className="form-check-input me-3 mt-0" checked={paymentMethod === 'CASH'} readOnly />
                                            <i className="fas fa-money-bill-wave text-success fs-4 me-3"></i>
                                            <span className="fw-bold">Cash at Desk</span>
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

                                                        <div style={{ color: '#fff', fontSize: '24px', letterSpacing: '2px', fontFamily: '"Source Code Pro", monospace', fontWeight: 600 }}>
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
                                            </select>
                                        </div>
                                        <div className="mb-2">
                                            <label className="form-label small">Mobile Number</label>
                                            <input type="number" className="form-control" placeholder="03XXXXXXXXX" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} required />
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === 'CASH' && (
                                    <div className="p-3 border rounded mb-4 bg-white shadow-sm mt-3 animate__animated animate__fadeIn">
                                        <div className="text-center py-2">
                                            <i className="fas fa-money-bill-wave text-success mb-2" style={{ fontSize: '2rem' }}></i>
                                            <p className="mb-0 fw-bold text-dark">Reserve Penalty Clearance via Cash</p>
                                            <p className="text-muted small mt-1 px-3">By securely proceeding with this option, you strictly pledge to clear this overdue balance physically at our administrative desk explicitly at the time of your return.</p>
                                        </div>
                                    </div>
                                )}

                                <div className="d-flex justify-content-end mt-3">
                                    <button type="submit" className="btn btn-danger px-4 shadow-sm" disabled={loading}>
                                        {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fas fa-lock ms-2"></i>}
                                        {loading ? 'Processing...' : 'Secure Penalty Clearance'}
                                    </button>
                                </div>
                            </form>
                        )}

                        {step === 4 && (
                            <div className="text-center py-4 animate__animated animate__jackInTheBox">
                                <i className="fas fa-check-circle text-success mb-3 shadow-sm rounded-circle bg-white" style={{ fontSize: '4rem' }}></i>
                                <h4 className="fw-bold text-dark">Penalty Cleared!</h4>
                                <p className="text-muted">Your overdue balance for {carModel} is strictly cleared! You can now freely return the car.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .cursor-pointer { cursor: pointer; }
                .transition { transition: all 0.2s ease-in-out; }
                .payment-card:hover { transform: translateY(-2px); border-color: #dc3545; }
            `}</style>
        </div>
    );
};

export default PayFineModal;
