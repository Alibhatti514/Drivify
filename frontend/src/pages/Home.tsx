import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import CarCard, { type Car } from '../components/cars/CarCard';
import BookingModal from '../components/cars/BookingModal';

const Home: React.FC = () => {
    const [cars, setCars] = useState<Car[]>([]);
    const [selectedCar, setSelectedCar] = useState<Car | null>(null);
    
    // Form States
    const [resCategory, setResCategory] = useState('');
    const [resCarId, setResCarId] = useState('');
    const [resStartDate, setResStartDate] = useState('');
    const [resEndDate, setResEndDate] = useState('');
    
    const [activeDot, setActiveDot] = useState(1);
    
    useEffect(() => {
        const fetchCars = async () => {
            try {
                const res = await api.get('/cars/');
                setCars(res.data);
            } catch (err) {
                console.error("Failed to fetch featured cars");
            }
        };
        fetchCars();
    }, []);

    const luxuryCars = cars.filter(c => c.category === 'Luxury');
    const featuredCars = cars.slice(0, 4);
    
    // Unique categories for the dropdown
    const categories = Array.from(new Set(cars.map(c => c.category)));
    
    // Available cars for the selected category
    const availableResCars = cars.filter(c => c.category === resCategory);

    const handleQuickBook = (e: React.FormEvent) => {
        e.preventDefault();
        const targetCar = cars.find(c => c.id.toString() === resCarId);
        if (targetCar) {
            setSelectedCar(targetCar);
        }
    };
    return (
        <div>
            {/* Carousel Start */}
            <div className="header-carousel mb-5">
                <div id="carouselId" className="carousel slide" data-bs-ride="carousel" data-bs-interval="false">
                    <div className="position-absolute d-flex flex-column" style={{ right: '40px', top: '50%', transform: 'translateY(-50%)', zIndex: 15 }}>
                        <button type="button" data-bs-target="#carouselId" data-bs-slide="prev" aria-label="Previous Slide" onClick={() => setActiveDot(0)} style={{ width: '15px', height: '15px', border: '6px solid var(--bs-white)', borderRadius: '15px', padding: 0, margin: '10px 0', backgroundColor: activeDot === 0 ? 'var(--bs-primary)' : 'var(--bs-secondary)', transition: '0.5s', opacity: 1 }}></button>
                        <button type="button" data-bs-target="#carouselId" data-bs-slide="next" aria-label="Next Slide" onClick={() => setActiveDot(1)} style={{ width: '15px', height: '15px', border: '6px solid var(--bs-white)', borderRadius: '15px', padding: 0, margin: '10px 0', backgroundColor: activeDot === 1 ? 'var(--bs-primary)' : 'var(--bs-secondary)', transition: '0.5s', opacity: 1 }}></button>
                    </div>
<div className="carousel-inner" role="listbox">
                        {luxuryCars.length > 0 ? luxuryCars.map((car, index) => (
                            <div className={`carousel-item ${index === 0 ? 'active' : ''}`} key={car.id}>
                                <div style={{ height: '700px', width: '100%', backgroundColor: '#0b162c', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    <img src={car.picture?.startsWith('http') ? car.picture : `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}${car.picture?.startsWith('/') ? car.picture : '/' + car.picture}`} style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain' }} alt={car.model} />
                                </div>
                                <div className="carousel-caption">
                                    <div className="container py-4">
                                        <div className="row g-5">
                                            <div className="col-lg-6 fadeInLeft animated" data-animation="fadeInLeft" data-delay="1s" style={{animationDelay: '1s'}}>
                                                <div className="bg-secondary rounded p-5">
                                                    <h4 className="text-white mb-4">CONTINUE CAR RESERVATION</h4>
                                                    <form onSubmit={handleQuickBook}>
                                                        <div className="row g-3">
                                                            <div className="col-12">
                                                                <select className="form-select" value={resCategory} onChange={(e) => { setResCategory(e.target.value); setResCarId(''); }} required>
                                                                    <option value="" disabled>Select Car Category</option>
                                                                    {categories.map(cat => (
                                                                        <option key={cat} value={cat}>{cat}</option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                            <div className="col-12">
                                                                <select className="form-select" value={resCarId} onChange={(e) => setResCarId(e.target.value)} required disabled={!resCategory}>
                                                                    <option value="" disabled>Select Available Car</option>
                                                                    {availableResCars.map(c => (
                                                                        <option key={c.id} value={c.id.toString()}>{c.model} - PKR {c.daily_rent}/day</option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                            <div className="col-12">
                                                                <div className="d-flex bg-light text-body rounded-start p-2 mb-1">
                                                                    <span className="fas fa-calendar-alt"></span> <span className="ms-1">Start Date/Time</span>
                                                                </div>
                                                                <input type="datetime-local" className="form-control" value={resStartDate} onChange={e => setResStartDate(e.target.value)} required />
                                                            </div>
                                                            <div className="col-12">
                                                                <div className="d-flex bg-light text-body rounded-start p-2 mb-1">
                                                                    <span className="fas fa-calendar-alt"></span> <span className="ms-1">End Date/Time</span>
                                                                </div>
                                                                <input type="datetime-local" className="form-control" value={resEndDate} onChange={e => setResEndDate(e.target.value)} required />
                                                            </div>
                                                            <div className="col-12 mt-3">
                                                                <button type="submit" className="btn btn-light w-100 py-3 fw-bold" disabled={!resCarId}>Book Now</button>
                                                            </div>
                                                        </div>
                                                    </form>
                                                </div>
                                            </div>
                                            <div className="col-lg-6 d-none d-lg-flex fadeInRight animated" data-animation="fadeInRight" data-delay="1s" style={{animationDelay: '1s'}}>
                                                <div className="text-start">
                                                    <h1 className="display-4 text-white">Drive a Luxury {car.model}</h1>
                                                    <p>Available now at Drivify</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="carousel-item active">
                                <img src="/img/carousel-2.jpg" className="img-fluid w-100" alt="First slide"/>
                                <div className="carousel-caption">
                                    <div className="container py-4">
                                        <div className="row g-5">
                                            <div className="col-lg-6 fadeInLeft animated" data-animation="fadeInLeft" data-delay="1s" style={{animationDelay: '1s'}}>
                                                <div className="bg-secondary rounded p-5">
                                                    <h4 className="text-white mb-4">CONTINUE CAR RESERVATION</h4>
                                                    <form onSubmit={handleQuickBook}>
                                                        <div className="row g-3">
                                                            <div className="col-12">
                                                                <select className="form-select" value={resCategory} onChange={(e) => { setResCategory(e.target.value); setResCarId(''); }} required>
                                                                    <option value="" disabled>Select Car Category</option>
                                                                    {categories.map(cat => (
                                                                        <option key={cat} value={cat}>{cat}</option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                            <div className="col-12">
                                                                <select className="form-select" value={resCarId} onChange={(e) => setResCarId(e.target.value)} required disabled={!resCategory}>
                                                                    <option value="" disabled>Select Available Car</option>
                                                                    {availableResCars.map(c => (
                                                                        <option key={c.id} value={c.id.toString()}>{c.model} - PKR {c.daily_rent}/day</option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                            <div className="col-12">
                                                                <div className="d-flex bg-light text-body rounded-start p-2 mb-1">
                                                                    <span className="fas fa-calendar-alt"></span> <span className="ms-1">Start Date/Time</span>
                                                                </div>
                                                                <input type="datetime-local" className="form-control" value={resStartDate} onChange={e => setResStartDate(e.target.value)} required />
                                                            </div>
                                                            <div className="col-12">
                                                                <div className="d-flex bg-light text-body rounded-start p-2 mb-1">
                                                                    <span className="fas fa-calendar-alt"></span> <span className="ms-1">End Date/Time</span>
                                                                </div>
                                                                <input type="datetime-local" className="form-control" value={resEndDate} onChange={e => setResEndDate(e.target.value)} required />
                                                            </div>
                                                            <div className="col-12 mt-3">
                                                                <button type="submit" className="btn btn-light w-100 py-3 fw-bold" disabled={!resCarId}>Book Now</button>
                                                            </div>
                                                        </div>
                                                    </form>
                                                </div>
                                            </div>
                                            <div className="col-lg-6 d-none d-lg-flex fadeInRight animated" data-animation="fadeInRight" data-delay="1s" style={{animationDelay: '1s'}}>
                                                <div className="text-start">
                                                    <h1 className="display-4 text-white">Get 15% off your rental Plan your trip now</h1>
                                                    <p>Treat yourself today</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {/* Carousel End */}

            {/* About Start */}
            <div className="container-fluid overflow-hidden about py-5">
                <div className="container">
                    <div className="row g-5">
                        <div className="col-xl-6 wow fadeInLeft" data-wow-delay="0.2s">
                            <div className="about-item">
                                <div className="pb-5">
                                    <h1 className="display-5 text-capitalize">Cental <span className="text-primary">About</span></h1>
                                    <p className="mb-0">Drivify ensures you always get the best rates on car rentals, no matter the season or destination.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* About End */}

            {/* Featured Vehicles Start */}
            <div className="container-fluid categories pb-5">
                <div className="container">
                    <div className="text-center mx-auto pb-5 wow fadeInUp" style={{maxWidth: '800px'}}>
                        <h1 className="display-5 text-capitalize mb-3">Featured <span className="text-primary">Vehicles</span></h1>
                    </div>
                    <div className="row g-4">
                        {featuredCars.map(car => (
                            <div key={car.id} className="col-md-6 col-lg-3">
                                <CarCard car={car} onBookClick={setSelectedCar} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {/* Featured Vehicles End */}
            
            {selectedCar && (
                <BookingModal car={selectedCar} onClose={() => setSelectedCar(null)} initialStartDate={resStartDate} initialEndDate={resEndDate} />
            )}
        </div>
    );
};

export default Home;
