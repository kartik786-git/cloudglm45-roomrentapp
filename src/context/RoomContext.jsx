import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getRooms,
  addRoom,
  updateRoom,
  deleteRoom,
  getBookings,
  addBooking,
  deleteBooking,
} from '../utils/storage.jsx';
import { generateId, getDaysLeft } from '../utils/helpers.jsx';

const RoomContext = createContext();

export const useRoomContext = () => {
  const context = useContext(RoomContext);
  if (!context) {
    throw new Error('useRoomContext must be used within a RoomProvider');
  }
  return context;
};

export const RoomProvider = ({ children }) => {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load data from localStorage on mount
  useEffect(() => {
    const loadedRooms = getRooms();
    const loadedBookings = getBookings();
    
    // Update room status based on bookings
    const updatedRooms = loadedRooms.map(room => {
      const roomBookings = loadedBookings.filter(b => b.roomId === room.id);
      const activeBooking = roomBookings.find(b => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const checkIn = new Date(b.checkInDate);
        const checkOut = new Date(b.checkOutDate);
        checkIn.setHours(0, 0, 0, 0);
        checkOut.setHours(0, 0, 0, 0);
        return today >= checkIn && today < checkOut;
      });
      
      return {
        ...room,
        status: activeBooking ? 'booked' : 'available',
        currentBooking: activeBooking || null
      };
    });
    
    setRooms(updatedRooms);
    setBookings(loadedBookings);
    setLoading(false);
  }, []);

  // Add a new room
  const createRoom = (roomData) => {
    const newRoom = {
      id: generateId(),
      ...roomData,
      status: 'available',
      currentBooking: null
    };
    addRoom(newRoom);
    setRooms([...rooms, newRoom]);
    return newRoom;
  };

  // Delete a room
  const removeRoom = (roomId) => {
    deleteRoom(roomId);
    setRooms(rooms.filter(room => room.id !== roomId));
    
    // Also delete all bookings for this room
    const bookingsToDelete = bookings.filter(b => b.roomId === roomId);
    bookingsToDelete.forEach(booking => {
      deleteBooking(booking.id);
    });
    setBookings(bookings.filter(b => b.roomId !== roomId));
  };

  // Create a new booking
  const createBooking = (bookingData) => {
    const newBooking = {
      id: generateId(),
      ...bookingData,
      createdAt: new Date().toISOString()
    };
    
    addBooking(newBooking);
    setBookings([...bookings, newBooking]);
    
    // Update room status
    const updatedRooms = rooms.map(room => {
      if (room.id === bookingData.roomId) {
        return {
          ...room,
          status: 'booked',
          currentBooking: newBooking
        };
      }
      return room;
    });
    setRooms(updatedRooms);
    
    return newBooking;
  };

  // Cancel/delete a booking
  const cancelBooking = (bookingId) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;
    
    deleteBooking(bookingId);
    const updatedBookings = bookings.filter(b => b.id !== bookingId);
    setBookings(updatedBookings);
    
    // Update room status
    const updatedRooms = rooms.map(room => {
      if (room.id === booking.roomId) {
        // Check if there are other active bookings for this room
        const otherBookings = updatedBookings.filter(b => b.roomId === room.id);
        const activeBooking = otherBookings.find(b => {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const checkIn = new Date(b.checkInDate);
          const checkOut = new Date(b.checkOutDate);
          checkIn.setHours(0, 0, 0, 0);
          checkOut.setHours(0, 0, 0, 0);
          return today >= checkIn && today < checkOut;
        });
        
        return {
          ...room,
          status: activeBooking ? 'booked' : 'available',
          currentBooking: activeBooking || null
        };
      }
      return room;
    });
    setRooms(updatedRooms);
  };

  // Get available rooms for a date range
  const getAvailableRooms = (checkInDate, checkOutDate) => {
    return rooms.filter(room => {
      const roomBookings = bookings.filter(b => b.roomId === room.id);
      const newCheckIn = new Date(checkInDate);
      const newCheckOut = new Date(checkOutDate);
      
      for (const booking of roomBookings) {
        const existingCheckIn = new Date(booking.checkInDate);
        const existingCheckOut = new Date(booking.checkOutDate);
        
        if (newCheckIn < existingCheckOut && newCheckOut > existingCheckIn) {
          return false;
        }
      }
      return true;
    });
  };

  // Get room status with days left
  const getRoomStatus = (roomId) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return null;
    
    if (room.status === 'available') {
      return {
        status: 'available',
        daysLeft: null
      };
    }
    
    const daysLeft = getDaysLeft(room.currentBooking.checkOutDate);
    return {
      status: 'booked',
      daysLeft,
      checkOutDate: room.currentBooking.checkOutDate
    };
  };

  const value = {
    rooms,
    bookings,
    loading,
    createRoom,
    removeRoom,
    createBooking,
    cancelBooking,
    getAvailableRooms,
    getRoomStatus
  };

  return (
    <RoomContext.Provider value={value}>
      {children}
    </RoomContext.Provider>
  );
};