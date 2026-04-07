import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { type Car } from '../cars/CarCard';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet's default icon issue with React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const LocationPicker: React.FC<{ setPosition: (pos: [number, number]) => void }> = ({ setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition([e.latlng.lat, e.latlng.lng]);
        },
    });
    return null;
};

const MapUpdater: React.FC<{ center: [number, number] }> = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        map.flyTo(center, map.getZoom());
    }, [center, map]);
    return null;
};

const ManageCars: React.FC = () => {
    const [cars, setCars] = useState<Car[]>([]);

    // Minimal mock states for the add form
    const [editingCarId, setEditingCarId] = useState<number | null>(null);
    const [model, setModel] = useState('');
    const [year, setYear] = useState('');
    const [category, setCategory] = useState('');
    const [fuelType, setFuelType] = useState('Petrol');
    const [dailyRent, setDailyRent] = useState('');
    const [quantity, setQuantity] = useState('3');
    const [locationInput, setLocationInput] = useState('');
    const [picture, setPicture] = useState<File | null>(null);
    const [position, setPosition] = useState<[number, number]>([51.505, -0.09]); // Default position

    const fetchCars = async () => {
        try {
            const res = await api.get('/cars/');
            setCars(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchCars();
    }, []);

    const handleCurrentLocation = () => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setPosition([pos.coords.latitude, pos.coords.longitude]);
                },
                (err) => {
                    console.error(err);
                    alert("Could not detect location. If you are on macOS, please ensure 'Location Services' are enabled in System Settings > Privacy & Security, and that your browser has permission.");
                },
                { timeout: 10000, enableHighAccuracy: true }
            );
        } else {
            alert("Geolocation is not supported by your browser");
        }
    };

    const handleEditInitiate = (car: Car) => {
        setEditingCarId(car.id);
        setModel(car.model);
        setYear(car.year.toString());
        setCategory(car.category);
        setFuelType(car.fuel_type || 'Petrol');
        setDailyRent(car.daily_rent.toString());
        setQuantity(car.quantity?.toString() || '3');
        setPicture(null); // Keep empty unless assigning a new file physically

        try {
            const parsed = JSON.parse(car.location);
            if (parsed.address) setLocationInput(parsed.address);
            if (parsed.lat && parsed.lng) setPosition([parsed.lat, parsed.lng]);
        } catch (e) {
            setLocationInput(car.location);
        }
    };

    const handleCancelEdit = () => {
        setEditingCarId(null);
        setModel(''); setYear(''); setCategory(''); setFuelType('Petrol'); setDailyRent(''); setQuantity('3'); setLocationInput(''); setPicture(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCarId && !picture) {
            alert("Picture is required for new cars");
            return;
        }

        try {
            const formData = new FormData();
            formData.append('model', model);
            formData.append('year', year);
            formData.append('category', category);
            formData.append('fuel_type', fuelType);
            formData.append('daily_rent', dailyRent);
            formData.append('quantity', quantity);

            // Serialize location + coordinates as JSON string
            const locationData = JSON.stringify({
                address: locationInput,
                lat: position[0],
                lng: position[1]
            });
            formData.append('location', locationData);

            if (picture) {
                formData.append('picture', picture);
            }

            if (editingCarId) {
                await api.put(`/cars/${editingCarId}`, formData);
            } else {
                await api.post('/cars/', formData);
            }
            
            fetchCars();
            // Reset form
            handleCancelEdit();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await api.delete(`/cars/${id}`);
            fetchCars();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="card shadow-sm border-0">
            <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Manage Cars</h5>
            </div>
            <div className="card-body">
                <form onSubmit={handleSubmit} className="row g-3 mb-4 border-bottom pb-4">
                    <div className="col-md-2">
                        <input type="text" className="form-control" placeholder="Model" value={model} onChange={e => setModel(e.target.value)} required />
                    </div>
                    <div className="col-md-2">
                        <input type="number" className="form-control" placeholder="Year" value={year} onChange={e => setYear(e.target.value)} required />
                    </div>
                    <div className="col-md-2">
                        <select className="form-select" value={category} onChange={e => setCategory(e.target.value)} required>
                            <option value="" disabled>Category</option>
                            <option value="Luxury">Luxury</option>
                            <option value="Comfort">Comfort</option>
                            <option value="Economy">Economy</option>
                        </select>
                    </div>
                    <div className="col-md-2">
                        <select className="form-select" value={fuelType} onChange={e => setFuelType(e.target.value)} required>
                            <option value="Petrol">Petrol</option>
                            <option value="Hybrid">Hybrid</option>
                            <option value="Electric">Electric</option>
                        </select>
                    </div>
                    <div className="col-md-2">
                        <input type="number" className="form-control" placeholder="Rent/Day" value={dailyRent} onChange={e => setDailyRent(e.target.value)} required />
                    </div>
                    <div className="col-md-2">
                        <input type="number" className="form-control" placeholder="Stock Qty" value={quantity} onChange={e => setQuantity(e.target.value)} required min="0" />
                    </div>
                    <div className="col-md-2 mt-3">
                        <input type="file" className="form-control" accept="image/*" onChange={e => e.target.files && setPicture(e.target.files[0])} required={!editingCarId} />
                    </div>
                    <div className="col-md-12 mt-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <label className="form-label text-muted mb-0">Click map to drop marker</label>
                            <button type="button" className="btn btn-sm btn-outline-primary" onClick={handleCurrentLocation}>
                                <i className="fas fa-location-arrow"></i> Use Current Location
                            </button>
                        </div>
                        <div style={{ height: '300px', width: '100%', marginBottom: '15px' }}>
                            <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <MapUpdater center={position} />
                                <Marker position={position} />
                                <LocationPicker setPosition={setPosition} />
                            </MapContainer>
                        </div>
                    </div>
                    <div className="col-md-6 mt-3">
                        <input type="text" className="form-control" placeholder="Location Name / Address" value={locationInput} onChange={e => setLocationInput(e.target.value)} required />
                    </div>
                    <div className="col-md-6 mt-3">
                        {editingCarId ? (
                            <div className="d-flex gap-2">
                                <button className="btn btn-warning w-100" type="submit">Update Car</button>
                                <button className="btn btn-secondary w-100" type="button" onClick={handleCancelEdit}>Cancel</button>
                            </div>
                        ) : (
                            <button className="btn btn-success w-100" type="submit">Add Car</button>
                        )}
                    </div>
                </form>

                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Model</th>
                                <th>Year</th>
                                <th>Category</th>
                                <th>Fuel Type</th>
                                <th>Rent</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cars.map(car => (
                                <tr key={car.id}>
                                    <td>{car.id}</td>
                                    <td>{car.model}</td>
                                    <td>{car.year}</td>
                                    <td>{car.category}</td>
                                    <td>{car.fuel_type || 'Petrol'}</td>
                                    <td>PKR {car.daily_rent}</td>
                                    <td>
                                        <span className={`badge ${car.quantity && car.quantity > 0 ? 'bg-success' : 'bg-danger'}`}>
                                            {car.quantity || 0}
                                        </span>
                                    </td>
                                    <td>
                                        <button className="btn btn-sm btn-info me-2 text-white" onClick={() => handleEditInitiate(car)}>Edit</button>
                                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(car.id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageCars;
