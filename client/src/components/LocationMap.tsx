import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import {
	APIProvider,
	Map,
	AdvancedMarker,
	Pin,
	InfoWindow,
	useMap,
} from "@vis.gl/react-google-maps";
import conf from "../config/config";

export interface LocationData {
	address: string;
	latitude: number;
	longitude: number;
}

export interface LocationMapRef {
	getCurrentLocation: () => LocationData;
	setLocation: (address: string, lat: number, lng: number) => void;
	geocodeAddress: (address: string) => Promise<void>;
}

interface LocationMapProps {
	initialAddress?: string;
	initialLatitude?: number;
	initialLongitude?: number;
	onLocationChange?: (locationData: LocationData) => void;
}

const DEFAULT_LAT = 22.5726; // India default
const DEFAULT_LNG = 77.5726;
const DEFAULT_ZOOM = 5;

const LocationMap = forwardRef<LocationMapRef, LocationMapProps>(
	(props, ref) => {
		const {
			initialAddress = "",
			initialLatitude = DEFAULT_LAT,
			initialLongitude = DEFAULT_LNG,
			onLocationChange,
		} = props;

		const [address, setAddress] = useState(initialAddress);
		const [position, setPosition] = useState({
			lat: initialLatitude,
			lng: initialLongitude,
		});
		const [open, setOpen] = useState(false);
		const [mapLoaded, setMapLoaded] = useState(false);

		// Expose methods to parent via ref
		useImperativeHandle(ref, () => ({
			getCurrentLocation: () => ({
				address,
				latitude: position.lat,
				longitude: position.lng,
			}),
			setLocation: (newAddress, lat, lng) => {
				setAddress(newAddress);
				setPosition({ lat, lng });
			},
			geocodeAddress: async (newAddress) => {
				try {
					const geocoder = new google.maps.Geocoder();
					const result = await geocoder.geocode({ address: newAddress });

					if (result.results && result.results.length > 0) {
						const location = result.results[0].geometry.location;
						const newPosition = {
							lat: location.lat(),
							lng: location.lng(),
						};

						setPosition(newPosition);
						setAddress(result.results[0].formatted_address);

						if (onLocationChange) {
							onLocationChange({
								address: result.results[0].formatted_address,
								latitude: newPosition.lat,
								longitude: newPosition.lng,
							});
						}
					}
				} catch (error) {
					console.error("Geocoding error:", error);
				}
			},
		}));

		// Handle marker drag
		const handleMarkerDrag = async (e: google.maps.MapMouseEvent) => {
			if (e.latLng) {
				const newPosition = {
					lat: e.latLng.lat(),
					lng: e.latLng.lng(),
				};
				setPosition(newPosition);

				// Reverse geocoding to get address
				try {
					const geocoder = new google.maps.Geocoder();
					const result = await geocoder.geocode({ location: newPosition });

					if (result.results && result.results.length > 0) {
						setAddress(result.results[0].formatted_address);

						if (onLocationChange) {
							onLocationChange({
								address: result.results[0].formatted_address,
								latitude: newPosition.lat,
								longitude: newPosition.lng,
							});
						}
					}
				} catch (error) {
					console.error("Reverse geocoding error:", error);
				}
			}
		};

		// Try to get user's current location when component mounts
		useEffect(() => {
			if (navigator.geolocation && !initialLatitude && !initialLongitude) {
				navigator.geolocation.getCurrentPosition(
					async (position) => {
						const newPosition = {
							lat: position.coords.latitude,
							lng: position.coords.longitude,
						};
						setPosition(newPosition);

						// Get address for the location
						try {
							const geocoder = new google.maps.Geocoder();
							const result = await geocoder.geocode({ location: newPosition });

							if (result.results && result.results.length > 0) {
								setAddress(result.results[0].formatted_address);
							}
						} catch (error) {
							console.error("Reverse geocoding error:", error);
						}
					},
					(error) => {
						console.error("Geolocation error:", error);
					}
				);
			}
		}, [initialLatitude, initialLongitude]);

		const MapComponent = () => {
			const map = useMap();

			useEffect(() => {
				if (map && !mapLoaded) {
					setMapLoaded(true);
				}
			}, [map]);

			return (
				<>
					<AdvancedMarker
						position={position}
						draggable={true}
						onClick={() => setOpen(true)}
						onDragEnd={handleMarkerDrag}
					>
						<Pin />
					</AdvancedMarker>

					{open && (
						<InfoWindow position={position} onCloseClick={() => setOpen(false)}>
							<div className="p-2">
								<h3 className="font-semibold">Event Location</h3>
								<p className="text-sm">
									{address || "Set your event location"}
								</p>
							</div>
						</InfoWindow>
					)}
				</>
			);
		};

		return (
			<div className="w-full h-[300px] rounded-lg overflow-hidden border">
				<APIProvider apiKey={conf.googleMapsApiKey}>
					<Map
						defaultZoom={DEFAULT_ZOOM}
						defaultCenter={position}
						mapId={conf.googleMapId || ""}
						gestureHandling="greedy"
						disableDefaultUI={false}
					>
						<MapComponent />
					</Map>
				</APIProvider>
			</div>
		);
	}
);

export default LocationMap;
