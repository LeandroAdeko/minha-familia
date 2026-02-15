/**
 * Formats a date string or object into DD/MM/YYYY format.
 * @param {string|Date|object} date - The date to format. Can be a string, Date object, or Firestore Timestamp.
 * @returns {string} The formatted date string or original value if invalid.
 */
export const formatDate = (date) => {
  if (!date) return '';

  let d;

  // Handle Firestore Timestamp (has seconds)
  if (date && typeof date === 'object' && date.seconds) {
    d = new Date(date.seconds * 1000);
  } else {
    d = new Date(date);
  }

  // Check if date is valid
  if (isNaN(d.getTime())) {
    return date; // Return original if not a valid date
  }

  const day = d.getUTCDate().toString().padStart(2, '0');
  const month = (d.getUTCMonth() + 1).toString().padStart(2, '0');
  const year = d.getUTCFullYear();

  return `${day}/${month}/${year}`;
};

/**
 * Formats a date string or object into HH:mm format.
 * @param {string|Date|object} date - The date to format.
 * @returns {string} The formatted time string or empty if invalid/unavailable.
 */
export const formatTime = (date) => {
  if (!date) return '';

  let d;

  if (date && typeof date === 'object' && date.seconds) {
    d = new Date(date.seconds * 1000);
  } else {
    d = new Date(date);
  }

  if (isNaN(d.getTime())) {
    return '';
  }

  // Check if it's a date-only string (length 10 like YYYY-MM-DD)
  if (typeof date === 'string' && date.length === 10) {
    return '';
  }

  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  
  // If midnight (00:00) and it might be a default, consider checking if we want to show it.
  // For now, return it.
  return `${hours}:${minutes}`;
};

/**
 * Returns the zodiac sign for a given date.
 * @param {string|Date|object} date - The date.
 * @returns {string} The name of the zodiac sign in Portuguese.
 */
export const getZodiacSign = (date) => {
  if (!date) return 'Desconhecido';

  let d;
  if (date && typeof date === 'object' && date.seconds) {
    d = new Date(date.seconds * 1000);
  } else {
    d = new Date(date);
    // Adjust for timezone issues with string dates like "2000-01-20" which might be parsed as UTC 
    // and show previous day in local time.
    // If it's a string YYYY-MM-DD, treat as UTC or append T12:00:00 to be safe for sign calc
    if (typeof date === 'string' && date.length === 10) {
       d = new Date(date + 'T12:00:00');
    }
  }

  if (isNaN(d.getTime())) return 'Desconhecido';

  const day = d.getDate();
  const month = d.getMonth() + 1;

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Áries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Touro";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gêmeos";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Câncer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leão";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgem";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Escorpião";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Sagitário";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Capricórnio";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquário";
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "Peixes";

  return "Desconhecido";
};
