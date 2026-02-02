// Local Storage utilities for data persistence

const ROOMS_KEY = 'roomrentapp_rooms';
const BOOKINGS_KEY = 'roomrentapp_bookings';

// Rooms CRUD operations
export const getRooms = () => {
  const rooms = localStorage.getItem(ROOMS_KEY);
  return rooms ? JSON.parse(rooms) : [];
};

export const saveRooms = (rooms) => {
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
};

export const addRoom = (room) => {
  const rooms = getRooms();
  rooms.push(room);
  saveRooms(rooms);
  return room;
};

export const updateRoom = (roomId, updates) => {
  const rooms = getRooms();
  const index = rooms.findIndex(r => r.id === roomId);
  if (index !== -1) {
    rooms[index] = { ...rooms[index], ...updates };
    saveRooms(rooms);
    return rooms[index];
  }
  return null;
};

export const deleteRoom = (roomId) => {
  const rooms = getRooms();
  const filteredRooms = rooms.filter(r => r.id !== roomId);
  saveRooms(filteredRooms);
};

export const getRoomById = (roomId) => {
  const rooms = getRooms();
  return rooms.find(r => r.id === roomId) || null;
};

// Bookings CRUD operations
export const getBookings = () => {
  const bookings = localStorage.getItem(BOOKINGS_KEY);
  return bookings ? JSON.parse(bookings) : [];
};

export const saveBookings = (bookings) => {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
};

export const addBooking = (booking) => {
  const bookings = getBookings();
  bookings.push(booking);
  saveBookings(bookings);
  return booking;
};

export const deleteBooking = (bookingId) => {
  const bookings = getBookings();
  const filteredBookings = bookings.filter(b => b.id !== bookingId);
  saveBookings(filteredBookings);
};

export const getBookingById = (bookingId) => {
  const bookings = getBookings();
  return bookings.find(b => b.id === bookingId) || null;
};

// Clear all data (for testing)
export const clearAllData = () => {
  localStorage.removeItem(ROOMS_KEY);
  localStorage.removeItem(BOOKINGS_KEY);
};