import React, { useState } from 'react';
import './RoomForm.css';

const RoomForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    roomNumber: '',
    roomType: 'single',
    pricePerDay: '',
    floor: '',
    amenities: []
  });
  const [errors, setErrors] = useState({});

  const amenitiesList = [
    'WiFi',
    'Air Conditioning',
    'TV',
    'Mini Fridge',
    'Private Bathroom',
    'Balcony',
    'Desk',
    'Wardrobe'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleAmenityToggle = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.roomNumber.trim()) {
      newErrors.roomNumber = 'Room number is required';
    }
    
    if (!formData.pricePerDay || formData.pricePerDay <= 0) {
      newErrors.pricePerDay = 'Please enter a valid price';
    }
    
    if (!formData.floor || formData.floor < 0) {
      newErrors.floor = 'Please enter a valid floor number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit({
        roomNumber: formData.roomNumber.trim(),
        roomType: formData.roomType,
        pricePerDay: parseFloat(formData.pricePerDay),
        floor: parseInt(formData.floor),
        amenities: formData.amenities
      });
    }
  };

  return (
    <div className="form-overlay">
      <div className="form-container">
        <h2>Add New Room</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="roomNumber">Room Number *</label>
            <input
              type="text"
              id="roomNumber"
              name="roomNumber"
              value={formData.roomNumber}
              onChange={handleChange}
              placeholder="e.g., 101, 201A"
              className={errors.roomNumber ? 'error' : ''}
            />
            {errors.roomNumber && <span className="error-message">{errors.roomNumber}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="roomType">Room Type *</label>
            <select
              id="roomType"
              name="roomType"
              value={formData.roomType}
              onChange={handleChange}
            >
              <option value="single">Single Room</option>
              <option value="double">Double Room</option>
              <option value="suite">Suite</option>
              <option value="deluxe">Deluxe Room</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="pricePerDay">Price Per Day ($) *</label>
            <input
              type="number"
              id="pricePerDay"
              name="pricePerDay"
              value={formData.pricePerDay}
              onChange={handleChange}
              placeholder="e.g., 100"
              min="0"
              step="0.01"
              className={errors.pricePerDay ? 'error' : ''}
            />
            {errors.pricePerDay && <span className="error-message">{errors.pricePerDay}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="floor">Floor *</label>
            <input
              type="number"
              id="floor"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              placeholder="e.g., 1, 2, 3"
              min="0"
              className={errors.floor ? 'error' : ''}
            />
            {errors.floor && <span className="error-message">{errors.floor}</span>}
          </div>

          <div className="form-group">
            <label>Amenities</label>
            <div className="amenities-grid">
              {amenitiesList.map(amenity => (
                <label key={amenity} className="amenity-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => handleAmenityToggle(amenity)}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Room
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomForm;