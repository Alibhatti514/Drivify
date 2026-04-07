import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import PayFineModal from './PayFineModal';

interface Rental {
    id: number;
    car: {
        model: string;
        picture: string;
    };
    start_date: string;
    end_date: string;
    total_cost: number;
    status: string;
    fine_amount?: number;
}

const RentalHistory: React.FC = () => {
    const [rentals, setRentals] = useState<Rental[]>([]);
    const [loading, setLoading] = useState(true);
    const [payFineConfig, setPayFineConfig] = useState<{ id: number, model: string, fine: number } | null>(null);

    useEffect(() => {
        const fetchRentals = async () => {
            try {
                const res = await api.get('/rentals/history', {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setRentals(res.data);
            } catch (err) {
                console.error("Failed to fetch rentals", err);
            } finally {
                setLoading(false);
            }
        };

        fetchRentals();
    }, []);

    const handleReturn = async (rentalId: number) => {
        if (!window.confirm("Are you sure you want to return this car?")) return;
        try {
            await api.post(`/rentals/${rentalId}/return`, {}, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            // Update local state organically without full reload
            setRentals(rentals.map(r => r.id === rentalId ? { ...r, status: 'RETURNED' } : r));
        } catch (err: any) {
            alert(err.response?.data?.detail || "Failed to return car");
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="card shadow-sm border-0">
            <div className="card-header bg-primary text-white">
                <h5 className="mb-0">My Rental History</h5>
            </div>
            <div className="card-body">
                {rentals.length === 0 ? (
                    <p>You have not rented any cars yet.</p>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover">
                            <thead>
                                <tr>
                                    <th>Car</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Cost</th>
                                    <th>Fine Penalty</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rentals.map(rental => (
                                    <tr key={rental.id}>
                                        <td>{rental.car?.model || `Car #${rental.id}`}</td>
                                        <td>{new Date(rental.start_date).toLocaleDateString()}</td>
                                        <td>{new Date(rental.end_date).toLocaleDateString()}</td>
                                        <td>PKR {rental.total_cost}</td>
                                        <td>
                                            {(rental.fine_amount && rental.fine_amount > 0) ? (
                                                <span className="fw-bold text-danger">PKR {rental.fine_amount}</span>
                                            ) : (
                                                <span className="text-muted">None</span>
                                            )}
                                        </td>
                                        <td>
                                            <span className={`badge ${rental.status === 'ACTIVE' ? 'bg-success' : rental.status === 'PENDING_APPROVAL' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                                                {rental.status}
                                            </span>
                                        </td>
                                        <td>
                                            {rental.status === 'ACTIVE' && (
                                                <>
                                                    {(rental.fine_amount && rental.fine_amount > 0) ? (
                                                        <button className="btn btn-sm btn-danger shadow-sm fw-bold" onClick={() => setPayFineConfig({ id: rental.id, model: rental.car?.model, fine: rental.fine_amount! })}>
                                                            <i className="fas fa-exclamation-circle me-1"></i> Pay Fine
                                                        </button>
                                                    ) : (
                                                        <button className="btn btn-sm btn-outline-warning shadow-sm" onClick={() => handleReturn(rental.id)}>
                                                            <i className="fas fa-undo-alt me-1"></i> Return Car
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {payFineConfig && (
                <PayFineModal 
                    rentalId={payFineConfig.id} 
                    carModel={payFineConfig.model} 
                    fineAmount={payFineConfig.fine} 
                    onClose={() => setPayFineConfig(null)} 
                />
            )}
        </div>
    );
};

export default RentalHistory;
