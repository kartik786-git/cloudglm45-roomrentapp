import React, { useState } from 'react';
import { useRoomContext } from '../context/RoomContext.jsx';
import { isRoomAvailable, calculateTotalPrice, formatDate } from '../utils/helpers.jsx';
import './BookingForm.css';

const BookingForm = ({ roomId, onSubmit, onCancel }) => {
  const { rooms, bookings } = useRoomContext();
  const room = rooms.find(r => r.id === roomId);
  
  const [formData, setFormData] = useState({
    guestName: '',
    checkInDate: '',
    checkOutDate: '',
    phoneNumber: ''
  });
  const [errors, setErrors] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);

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
    
    // Calculate total price when dates change
    if (name === 'checkInDate' || name === 'checkOutDate') {
      if (formData.checkInDate && formData.checkOutDate) {
        const checkIn = name === 'checkInDate' ? value : formData.checkInDate;
        const checkOut = name === 'checkOutDate' ? value : formData.checkOutDate;
        if (checkIn && checkOut) {
          const price = calculateTotalPrice(room.pricePerDay, checkIn, checkOut);
          setTotalPrice(price);
        }
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.guestName.trim()) {
      newErrors.guestName = 'Guest name is required';
    }
    
    if (!formData.checkInDate) {
      newErrors.checkInDate = 'Check-in date is required';
    } else {
      const checkIn = new Date(formData.checkInDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      checkIn.setHours(0, 0, 0, 0);
      
      if (checkIn < today) {
        newErrors.checkInDate = 'Check-in date cannot be in the past';
      }
    }
    
    if (!formData.checkOutDate) {
      newErrors.checkOutDate = 'Check-out date is required';
    } else {
      const checkIn = new Date(formData.checkInDate);
      const checkOut = new Date(formData.checkOutDate);
      
      if (checkOut <= checkIn) {
        newErrors.checkOutDate = 'Check-out date must be after check-in date';
      }
    }
    
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^\d{10,}$/.test(formData.phoneNumber.replace(/[-()\s]/g, ''))) {
      newErrors.phoneNumber = 'Please enter a valid phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Check availability
      if (!isRoomAvailable(roomId, formData.checkInDate, formData.checkOutDate, bookings)) {
        setErrors(prev => ({
          ...prev,
          checkInDate: 'Room is not available for these dates'
        }));
        return;
      }
      
      onSubmit({
        roomId,
        guestName: formData.guestName.trim(),
        checkInDate: formData.checkInDate,
        checkOutDate: formData.checkOutDate,
        phoneNumber: formData.phoneNumber.trim(),
        totalPrice
      });
    }
  };

  // Set minimum date for check-in (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="form-overlay">
      <div className="form-container">
        <h2>Book Room {room?.roomNumber}</h2>
        {room && (
          <div className="room-info">
            <p><strong>Type:</strong> {room.roomType.charAt(0).toUpperCase() + room.roomType.slice(1)}</p>
            <p><strong>Price:</strong> ${room.pricePerDay}/day</p>
            <p><strong>Floor:</strong> {room.floor}</p>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="guestName">Guest Name *</label>
            <input
              type="text"
              id="guestName"
              name="guestName"
              value={formData.guestName}
              onChange={handleChange}
              placeholder="Enter guest name"
              className={errors.guestName ? 'error' : ''}
            />
            {errors.guestName && <span className="error-message">{errors.guestName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number *</label>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="e.g., 1234567890"
              className={errors.phoneNumber ? 'error' : ''}
            />
            {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="checkInDate">Check-in Date *</label>
              <input
                type="date"
                id="checkInDate"
                name="checkInDate"
                value={formData.checkInDate}
                onChange={handleChange}
                min={today}
                className={errors.checkInDate ? 'error' : ''}
              />
              {errors.checkInDate && <span className="error-message">{errors.checkInDate}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="checkOutDate">Check-out Date *</label>
              <input
                type="date"
                id="checkOutDate"
                name="checkOutDate"
                value={formData.checkOutDate}
                onChange={handleChange}
                min={formData.checkInDate || today}
                className={errors.checkOutDate ? 'error' : ''}
              />
              {errors.checkOutDate && <span className="error-message">{errors.checkOutDate}</span>}
            </div>
          </div>

          {totalPrice > 0 && (
            <div className="total-price">
              <p><strong>Total Price:</strong> ${totalPrice.toFixed(2)}</p>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Confirm Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;