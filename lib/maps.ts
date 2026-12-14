export function directionsUrl(params: {
  latitude?: number;
  longitude?: number;
  venueName: string;
  venueAddress: string;
}): string {
  const query =
    params.latitude !== undefined && params.longitude !== undefined
      ? `${params.latitude},${params.longitude}`
      : `${params.venueName}, ${params.venueAddress}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
