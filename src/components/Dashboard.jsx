import React, { useState } from 'react';
import { useRoomContext } from '../context/RoomContext.jsx';
import { formatDate, getDaysLeft } from '../utils/helpers.jsx';
import RoomForm from './RoomForm.jsx';
import BookingForm from './BookingForm.jsx';
import './Dashboard.css';

const Dashboard = () => {
  const { rooms, bookings, createRoom, removeRoom, createBooking, cancelBooking } = useRoomContext();
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selectedTab, setSelectedTab] = useState('rooms');

  const handleAddRoom = (roomData) => {
    createRoom(roomData);
    setShowRoomForm(false);
  };

  const handleDeleteRoom = (roomId) => {
    if (window.confirm('Are you sure you want to delete this room? This will also delete all associated bookings.')) {
      removeRoom(roomId);
    }
  };

  const handleBookRoom = (roomId) => {
    setSelectedRoomId(roomId);
    setShowBookingForm(true);
  };

  const handleBookingSubmit = (bookingData) => {
    createBooking(bookingData);
    setShowBookingForm(false);
    setSelectedRoomId(null);
  };

  const handleCancelBooking = (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      cancelBooking(bookingId);
    }
  };

  // Filter rooms based on status
  const filteredRooms = rooms.filter(room => {
    if (filter === 'all') return true;
    return room.status === filter;
  });

  // Sort bookings by check-in date
  const sortedBookings = [...bookings].sort((a, b) => {
    return new Date(a.checkInDate) - new Date(b.checkInDate);
  });

  const getRoomTypeLabel = (type) => {
    const labels = {
      single: 'Single',
      double: 'Double',
      suite: 'Suite',
      deluxe: 'Deluxe'
    };
    return labels[type] || type;
  };

  const getDaysLeftText = (checkOutDate) => {
    const days = getDaysLeft(checkOutDate);
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Today';
    if (days === 1) return '1 day left';
    return `${days} days left`;
  };

  const getDaysLeftColor = (checkOutDate) => {
    const days = getDaysLeft(checkOutDate);
    if (days < 0) return 'color-overdue';
    if (days <= 1) return 'color-urgent';
    if (days <= 3) return 'color-warning';
    return 'color-normal';
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Room Rent Management</h1>
        <div className="stats">
          <div className="stat-card">
            <span className="stat-value">{rooms.length}</span>
            <span className="stat-label">Total Rooms</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{rooms.filter(r => r.status === 'available').length}</span>
            <span className="stat-label">Available</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{rooms.filter(r => r.status === 'booked').length}</span>
            <span className="stat-label">Booked</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{bookings.length}</span>
            <span className="stat-label">Total Bookings</span>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="tabs">
          <button
            className={`tab ${selectedTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setSelectedTab('rooms')}
          >
            Rooms
          </button>
          <button
            className={`tab ${selectedTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setSelectedTab('bookings')}
          >
            Bookings
          </button>
        </div>

        {selectedTab === 'rooms' && (
          <div className="rooms-section">
            <div className="section-header">
              <div className="filters">
                <button
                  className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  All
                </button>
                <button
                  className={`filter-btn ${filter === 'available' ? 'active' : ''}`}
                  onClick={() => setFilter('available')}
                >
                  Available
                </button>
                <button
                  className={`filter-btn ${filter === 'booked' ? 'active' : ''}`}
                  onClick={() => setFilter('booked')}
                >
                  Booked
                </button>
              </div>
              <button className="btn-primary" onClick={() => setShowRoomForm(true)}>
                + Add Room
              </button>
            </div>

            {filteredRooms.length === 0 ? (
              <div className="empty-state">
                <p>No rooms found. Add your first room to get started!</p>
              </div>
            ) : (
              <div className="rooms-grid">
                {filteredRooms.map(room => (
                  <div key={room.id} className={`room-card ${room.status}`}>
                    <div className="room-header">
                      <h3>Room {room.roomNumber}</h3>
                      <span className={`status-badge ${room.status}`}>
                        {room.status}
                      </span>
                    </div>
                    <div className="room-details">
                      <p><strong>Type:</strong> {getRoomTypeLabel(room.roomType)}</p>
                      <p><strong>Floor:</strong> {room.floor}</p>
                      <p><strong>Price:</strong> ${room.pricePerDay}/day</p>
                      {room.amenities && room.amenities.length > 0 && (
                        <div className="amenities">
                          <strong>Amenities:</strong>
                          <div className="amenities-list">
                            {room.amenities.map(amenity => (
                              <span key={amenity} className="amenity-tag">{amenity}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {room.status === 'booked' && room.currentBooking && (
                      <div className="booking-info">
                        <div className="booking-details">
                          <p><strong>Guest:</strong> {room.currentBooking.guestName}</p>
                          <p><strong>Check-out:</strong> {formatDate(room.currentBooking.checkOutDate)}</p>
                        </div>
                        <div className={`days-left ${getDaysLeftColor(room.currentBooking.checkOutDate)}`}>
                          {getDaysLeftText(room.currentBooking.checkOutDate)}
                        </div>
                      </div>
                    )}
                    
                    <div className="room-actions">
                      {room.status === 'available' ? (
                        <button
                          className="btn-primary"
                          onClick={() => handleBookRoom(room.id)}
                        >
                          Book Room
                        </button>
                      ) : (
                        <button
                          className="btn-danger"
                          onClick={() => handleCancelBooking(room.currentBooking.id)}
                        >
                          Cancel Booking
                        </button>
                      )}
                      <button
                        className="btn-danger"
                        onClick={() => handleDeleteRoom(room.id)}
                      >
                        Delete Room
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {selectedTab === 'bookings' && (
          <div className="bookings-section">
            <div className="section-header">
              <h2>All Bookings</h2>
            </div>

            {bookings.length === 0 ? (
              <div className="empty-state">
                <p>No bookings yet. Book a room to get started!</p>
              </div>
            ) : (
              <div className="bookings-list">
                {sortedBookings.map(booking => {
                  const room = rooms.find(r => r.id === booking.roomId);
                  const daysLeft = getDaysLeft(booking.checkOutDate);
                  const isToday = daysLeft === 0;
                  
                  return (
                    <div key={booking.id} className={`booking-card ${isToday ? 'checkout-today' : ''}`}>
                      <div className="booking-room-info">
                        <h3>Room {room?.roomNumber || 'Unknown'}</h3>
                        <span className="room-type">{getRoomTypeLabel(room?.roomType)}</span>
                      </div>
                      <div className="booking-guest-info">
                        <p><strong>Guest:</strong> {booking.guestName}</p>
                        <p><strong>Phone:</strong> {booking.phoneNumber}</p>
                      </div>
                      <div className="booking-dates">
                        <p><strong>Check-in:</strong> {formatDate(booking.checkInDate)}</p>
                        <p><strong>Check-out:</strong> {formatDate(booking.checkOutDate)}</p>
                      </div>
                      <div className={`days-left ${getDaysLeftColor(booking.checkOutDate)}`}>
                        {getDaysLeftText(booking.checkOutDate)}
                      </div>
                      <div className="booking-price">
                        <strong>Total: ${booking.totalPrice?.toFixed(2) || '0.00'}</strong>
                      </div>
                      <button
                        className="btn-danger"
                        onClick={() => handleCancelBooking(booking.id)}
                      >
                        Cancel
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {showRoomForm && (
        <RoomForm
          onSubmit={handleAddRoom}
          onCancel={() => setShowRoomForm(false)}
        />
      )}

      {showBookingForm && selectedRoomId && (
        <BookingForm
          roomId={selectedRoomId}
          onSubmit={handleBookingSubmit}
          onCancel={() => {
            setShowBookingForm(false);
            setSelectedRoomId(null);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;