import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const ManageRentals: React.FC = () => {
    const [rentals, setRentals] = useState<any[]>([]);

    const fetchRentals = async () => {
        try {
            const res = await api.get('/rentals/', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setRentals(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchRentals();
    }, []);

    const processApproval = async (id: number) => {
        try {
            await api.post(`/rentals/${id}/approve`, {}, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchRentals();
        } catch (err) {
            console.error(err);
        }
    };

    const processReturn = async (id: number) => {
        try {
            await api.post(`/rentals/${id}/return`, {}, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchRentals();
        } catch (err: any) {
            alert(err.response?.data?.detail || "Failed to process return.");
        }
    };

    return (
        <div className="card shadow-sm border-0">
            <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Manage Rentals</h5>
            </div>
            <div className="card-body">
                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>User ID</th>
                                <th>Car ID</th>
                                <th>Dates</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rentals.map(rental => (
                                <tr key={rental.id}>
                                    <td>{rental.id}</td>
                                    <td>{rental.user_id}</td>
                                    <td>{rental.car_id}</td>
                                    <td>{new Date(rental.start_date).toLocaleDateString()} - {new Date(rental.end_date).toLocaleDateString()}</td>
                                    <td>
                                        <div className="d-flex flex-column align-items-start gap-1">
                                            <span className={`badge ${rental.status === 'ACTIVE' ? 'bg-success' : rental.status === 'PENDING_APPROVAL' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                                                {rental.status}
                                            </span>
                                            {rental.fine_amount && rental.fine_amount > 0 ? (
                                                <span className="badge bg-danger shadow-sm mt-1 animate__animated animate__pulse animate__infinite">
                                                    <i className="fas fa-exclamation-triangle me-1"></i> OVERDUE: PKR {rental.fine_amount.toLocaleString()}
                                                </span>
                                            ) : null}
                                        </div>
                                    </td>
                                    <td>
                                        {rental.status === 'PENDING_APPROVAL' && (
                                            <button className="btn btn-sm btn-success shadow-sm me-2 fw-bold" onClick={() => processApproval(rental.id)}>
                                                <i className="fas fa-check-circle me-1"></i> Approve Booking
                                            </button>
                                        )}
                                        {rental.status === 'ACTIVE' && (
                                            <button className="btn btn-sm btn-warning shadow-sm" onClick={() => processReturn(rental.id)}>
                                                Process Return
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {rentals.length === 0 && (
                                <tr><td colSpan={6} className="text-center">No rentals found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageRentals;
