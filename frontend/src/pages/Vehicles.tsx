import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import CarCard, { type Car } from '../components/cars/CarCard';
import BookingModal from '../components/cars/BookingModal';

const Vehicles: React.FC = () => {
    const [cars, setCars] = useState<Car[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCar, setSelectedCar] = useState<Car | null>(null);

    useEffect(() => {
        const fetchCars = async () => {
            try {
                const res = await api.get('/cars/');
                setCars(res.data);
            } catch (err) {
                console.error("Failed to fetch cars", err);
            } finally {
                setLoading(false);
            }
        };

        fetchCars();
    }, []);

    return (
        <div>
            {/* Header Start */}
            <div className="container-fluid bg-breadcrumb">
                <div className="container text-center py-5" style={{maxWidth: '900px'}}>
                    <h4 className="text-white display-4 mb-4 wow fadeInDown">Our Vehicles</h4>
                </div>
            </div>
            {/* Header End */}

            <div className="container-fluid categories py-5">
                <div className="container">
                    <div className="text-center mx-auto pb-5 wow fadeInUp" style={{maxWidth: '800px'}}>
                        <h1 className="display-5 text-capitalize mb-3">Our <span className="text-primary">Vehicles</span></h1>
                        <p className="mb-0">Choose from a variety of premium cars for your next trip.</p>
                    </div>

                    {loading ? (
                        <div className="text-center">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {cars.map(car => (
                                <div key={car.id} className="col-md-6 col-lg-4">
                                    <CarCard car={car} onBookClick={setSelectedCar} />
                                </div>
                            ))}
                            {cars.length === 0 && (
                                <div className="text-center">No cars available at the moment.</div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            
            {selectedCar && (
                <BookingModal car={selectedCar} onClose={() => setSelectedCar(null)} />
            )}
        </div>
    );
};

export default Vehicles;
