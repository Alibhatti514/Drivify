import React from 'react';
// import removed

export interface Car {
    id: number;
    model: string;
    year: number;
    category: string;
    fuel_type?: string;
    picture: string;
    location: string;
    daily_rent: number;
    quantity: number;
}

interface CarCardProps {
    car: Car;
    onBookClick: (car: Car) => void;
}

const CarCard: React.FC<CarCardProps> = ({ car, onBookClick }) => {
    // Construct picture URL based on how FastAPI serves static files. Assuming '/static/' or similar. 
    // The backend already prefixes '/static/' to the path, so we just need to append the host.
    const pictureUrl = car.picture?.startsWith('http') 
        ? car.picture 
        : `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}${car.picture?.startsWith('/') ? car.picture : '/' + car.picture}`;

    let displayAddress = car.location;
    let lat = null, lng = null;
    try {
        const parsed = JSON.parse(car.location);
        if (parsed.address) displayAddress = parsed.address;
        if (parsed.lat) lat = parsed.lat;
        if (parsed.lng) lng = parsed.lng;
    } catch (e) {
        // Assume standard string
    }

    // For Phase 4, we'll hook this button to a Book Modal
    return (
        <div className="categories-item p-4">
            <div className="categories-item-inner">
                <div className="categories-img rounded-top" style={{ backgroundColor: '#f8f9fa' }}>
                    <img src={pictureUrl} className="img-fluid w-100 rounded-top" alt={car.model} style={{height: '250px', objectFit: 'contain'}} />
                </div>
                <div className="categories-content rounded-bottom p-4">
                    <h4>{car.model}</h4>
                    <div className="categories-review mb-4">
                        <div className="me-3">{car.category}</div>
                        <div className="d-flex justify-content-center text-secondary">
                            <i className="fas fa-star"></i>
                            <i className="fas fa-star"></i>
                            <i className="fas fa-star"></i>
                            <i className="fas fa-star"></i>
                            <i className="fas fa-star text-body"></i>
                        </div>
                    </div>
                    <div className="mb-4">
                        <h4 className="bg-white text-primary rounded-pill py-2 px-4 mb-0">PKR {car.daily_rent}/Day</h4>
                    </div>
                    <div className="row gy-2 gx-0 text-center mb-4">
                        <div className="col-4 border-end border-white p-2">
                            {lat && lng ? (
                                <a href={`https://www.google.com/maps?q=${lat},${lng}`} target="_blank" rel="noopener noreferrer" style={{textDecoration: 'none'}}>
                                    <i className="fa fa-map-marker-alt text-danger"></i> 
                                    <span className="text-body ms-1 d-block text-truncate" style={{maxWidth: '100px', fontSize: '0.8rem'}}>{displayAddress}</span>
                                </a>
                            ) : (
                                <>
                                    <i className="fa fa-map-marker-alt text-dark"></i> 
                                    <span className="text-body ms-1 d-block text-truncate" style={{maxWidth: '100px', fontSize: '0.8rem'}}>{displayAddress}</span>
                                </>
                            )}
                        </div>
                        <div className="col-4 border-end border-white p-2">
                            <i className="fa fa-car text-dark"></i> <span className="text-body ms-1 d-block">{car.year}</span>
                        </div>
                        <div className="col-4 p-2">
                            <i className="fa fa-gas-pump text-dark"></i> <span className="text-body ms-1 d-block">{car.fuel_type || 'Petrol'}</span>
                        </div>
                    </div>
                    {car.quantity <= 0 ? (
                        <button disabled className="btn btn-danger rounded-pill d-flex justify-content-center py-3 w-100 fw-bold">
                            OUT OF STOCK
                        </button>
                    ) : (
                        <button onClick={() => onBookClick(car)} className="btn btn-primary rounded-pill d-flex justify-content-center py-3 w-100">
                            Book Now
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CarCard;
