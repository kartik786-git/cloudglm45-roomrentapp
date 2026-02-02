// Helper functions for calculations

// Calculate days left until check-out
export const getDaysLeft = (checkOutDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const checkOut = new Date(checkOutDate);
  checkOut.setHours(0, 0, 0, 0);
  
  const diffTime = checkOut - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

// Check if room is available for a date range
export const isRoomAvailable = (roomId, checkInDate, checkOutDate, currentBookings) => {
  const roomBookings = currentBookings.filter(b => b.roomId === roomId);
  
  const newCheckIn = new Date(checkInDate);
  const newCheckOut = new Date(checkOutDate);
  
  for (const booking of roomBookings) {
    const existingCheckIn = new Date(booking.checkInDate);
    const existingCheckOut = new Date(booking.checkOutDate);
    
    // Check for overlap
    if (newCheckIn < existingCheckOut && newCheckOut > existingCheckIn) {
      return false;
    }
  }
  
  return true;
};

// Format date for display
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Calculate total price for a booking
export const calculateTotalPrice = (pricePerDay, checkInDate, checkOutDate) => {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const diffTime = checkOut - checkIn;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays * pricePerDay;
};