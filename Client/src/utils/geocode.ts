export async function geocodeAddress(address: string) {
  if (!address.trim()) return null;

  const key = process.env.NEXT_PUBLIC_GOOGLE_MAP_KEY;

  console.log('API KEY:', key);
  console.log('ADDRESS:', address);

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
    address
  )}&key=${key}`;

  const res = await fetch(url);
  const data = await res.json();

  console.log('GEOCODE RESPONSE:', data);

  if (data.status !== 'OK' || !data.results.length) {
    return null;
  }

  const location = data.results[0].geometry.location;

  return {
    lat: location.lat,
    lng: location.lng,
    formattedAddress: data.results[0].formatted_address,
  };
}
