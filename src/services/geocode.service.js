const axios = require('axios');

exports.getMunicipalityName = async (lat, lng) => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse` +
      `?lat=${lat}&lon=${lng}&format=json`;

    const { data } = await axios.get(url, {
      headers: { 'User-Agent': 'Samadhanam/1.0 (hackathon)' },
      timeout: 5000,
    });

    const addr = data.address || {};
    return (
      addr.city ||
      addr.town ||
      addr.municipality ||
      addr.county ||
      addr.state_district ||
      'Unknown'
    );
  } catch (err) {
    console.error('Geocode error:', err.message);
    return 'Unknown';
  }
};
