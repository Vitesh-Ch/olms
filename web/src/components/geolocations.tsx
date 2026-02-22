
"use client";

import { useEffect, useRef, useState } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { FieldValues } from "react-hook-form";

interface LocationProps<T extends FieldValues> {
  isOpen: boolean;
  onClose: () => void;
  onSelectCoordinates: (locCoordinates: string) => void;
  coordinates: string;
}

export default function GeoLocation<T extends FieldValues>({
  isOpen,
  onClose,
  onSelectCoordinates,
  coordinates

}: LocationProps<T>) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [mapInstance, setMapInstance] = useState<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [position, setPosition] = useState({ lat: 0, lng: 0 });
  const loaderRef = useRef(new Loader({
    apiKey: process.env.NEXT_PUBLIC_MAPS_API_KEY as string,
    version: "weekly",
  }));

  const parseCoordinates = (coords: string) => {
    if (!coords) return null;
    const parts = coords.split(',').map(part => parseFloat(part.trim()));
    if (parts.length !== 2 || parts.some(isNaN)) return null;
    return { lat: parts[0], lng: parts[1] };
  };

  useEffect(() => {
    const parsed = parseCoordinates(coordinates);
    if (parsed) {
      setPosition(parsed);
      if (mapInstance) {
        mapInstance.setCenter(parsed);
        if (markerRef.current) {
          markerRef.current.position = parsed;
        } else {
          google.maps.importLibrary("marker").then((markerLib) => {
            const { AdvancedMarkerElement } = markerLib as google.maps.MarkerLibrary;
            markerRef.current = new AdvancedMarkerElement({
              map: mapInstance,
              position: parsed,
              title: "Selected Location",
            });
          });
        }
      }
    }
  }, [coordinates, mapInstance]);

  // Initialize map only once
  const initializeMap = async () => {
    if (!mapRef.current || mapInstance) return;

    try {
      const { Map, InfoWindow } = await loaderRef.current.importLibrary("maps");
      const { AdvancedMarkerElement } = (await google.maps.importLibrary(
        "marker"
      )) as google.maps.MarkerLibrary;

      const map = new Map(mapRef.current, {
        center: { lat: 16.511676, lng: 80.615847 },
        zoom: 16,
        mapId: "Next_Map_Id",
      });

      const infoWindow = new InfoWindow();
      
  const locationButton = document.createElement("button");

  locationButton.innerHTML =` <svg xmlns="http://www.w3.org/2000/svg"  width="49" height="49"
  viewBox="0 0 49 49" fill="none">
  <circle
      d="M48.6084 48.3875L24.6084 48.4184C11.3536 48.4355 0.594569 37.7043 0.57746 24.4494C0.560351 11.1946 11.2916 0.435579 24.5465 0.41847L48.5464 0.387491L48.6084 48.3875Z"
      fill="ffffff" />
  <mask id="mask0_7013_24319" style="mask-type:alpha" maskUnits="userSpaceOnUse"
      x="12" y="12" width="25" height="25">
      <rect x="12.5625" y="12.4807" width="24" height="24"
        fill="black" />
  </mask>
  <g mask="url(#mask0_7013_24319)">
      <path
          d="M23.5886 35.4133L23.586 33.4133C21.5024 33.1826 19.7138 32.3224 18.2202 30.8327C16.7266 29.3429 15.8618 27.5566 15.6258 25.4735L13.6258 25.4761L13.6232 23.4761L15.6232 23.4735C15.8538 21.3899 16.714 19.6013 18.2038 18.1077C19.6935 16.6141 21.4799 15.7493 23.5629 15.5133L23.5603 13.5133L25.5603 13.5107L25.5629 15.5107C27.6466 15.7413 29.4352 16.6015 30.9288 18.0913C32.4224 19.581 33.2872 21.3674 33.5232 23.4504L35.5232 23.4478L35.5258 25.4478L33.5258 25.4504C33.2951 27.5341 32.4349 29.3227 30.9452 30.8163C29.4554 32.3099 27.6691 33.1747 25.586 33.4107L25.5886 35.4107L23.5886 35.4133ZM24.5835 31.462C26.5168 31.4595 28.166 30.774 29.5309 29.4056C30.8958 28.0372 31.577 26.3863 31.5745 24.4529C31.572 22.5196 30.8865 20.8705 29.5181 19.5056C28.1497 18.1407 26.4988 17.4595 24.5654 17.462C22.6321 17.4645 20.983 18.1499 19.6181 19.5184C18.2532 20.8868 17.572 22.5377 17.5745 24.471C17.577 26.4043 18.2624 28.0535 19.6309 29.4184C20.9993 30.7833 22.6502 31.4645 24.5835 31.462ZM24.5796 28.462C23.4796 28.4634 22.5375 28.0729 21.7531 27.2906C20.9688 26.5083 20.5759 25.5671 20.5745 24.4671C20.5731 23.3671 20.9635 22.425 21.7458 21.6406C22.5282 20.8563 23.4693 20.4634 24.5693 20.462C25.6693 20.4606 26.6115 20.851 27.3958 21.6333C28.1802 22.4157 28.5731 23.3568 28.5745 24.4568C28.5759 25.5568 28.1854 26.499 27.4031 27.2833C26.6208 28.0677 25.6796 28.4606 24.5796 28.462ZM24.5771 26.462C25.1271 26.4613 25.5976 26.2648 25.9888 25.8727C26.38 25.4805 26.5752 25.0094 26.5745 24.4594C26.5738 23.9094 26.3773 23.4388 25.9852 23.0477C25.593 22.6565 25.1219 22.4613 24.5719 22.462C24.0219 22.4627 23.5513 22.6591 23.1602 23.0513C22.769 23.4435 22.5738 23.9146 22.5745 24.4646C22.5752 25.0146 22.7716 25.4851 23.1638 25.8763C23.556 26.2675 24.0271 26.4627 24.5771 26.462Z"
          fill="black" />
  </g>
</svg>`
  locationButton.classList.add("custom-map-control-button");

  map.controls[google.maps.ControlPosition.RIGHT_CENTER].push(locationButton);

locationButton.addEventListener("click", () => {  
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        const accuracy = position.coords.accuracy; 

        if (accuracy > 1000) {
          // Warn user if accuracy is low (e.g., > 1km)
          alert('Location accuracy is low (' + Math.round(accuracy) + ' meters). For better results, enable GPS or connect to a known Wi-Fi network.');
        }

        if (markerRef.current) {
          markerRef.current.position = pos;
        } else {
          markerRef.current = new AdvancedMarkerElement({
            map,
            position: pos,
            title: "Selected Location",
          });
        }
        setPosition(pos);

        infoWindow.setPosition(pos);
        infoWindow.setContent(
          `Current location at:<br> Lat: ${pos.lat.toFixed(6)}, Lng: ${pos.lng.toFixed(6)}`
        );
        infoWindow.open(map, markerRef.current);
        map.setCenter(pos);
        map.setZoom(17);
      },
      (error) => {
        let errorMessage = '';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Please allow location access in your browser.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable. Try connecting to Wi-Fi or enabling GPS.';
            break;
          case error.TIMEOUT:
            errorMessage = 'The request to get location timed out.';
            break;
          default:
            errorMessage = 'An unknown error occurred.';
            break;
        }
        handleLocationError(true, infoWindow, map.getCenter()!, errorMessage);
      },
      {
        enableHighAccuracy: true, 
        timeout: 10000,
        maximumAge: 0,
      }
    );
  } else {
    handleLocationError(false, infoWindow, map.getCenter()!, 'Your browser does not support geolocation.');
  }
});

function handleLocationError(
  browserHasGeolocation: boolean,
  infoWindow: google.maps.InfoWindow,
  pos: google.maps.LatLng,
  customMessage: string
) {
  infoWindow.setPosition(pos);
  infoWindow.setContent(customMessage);
  infoWindow.open(map);
}

      map.addListener("click", (event: google.maps.MapMouseEvent) => {
        if (!event.latLng) return;

        const newPositions = {
          lat: event.latLng.lat(),
          lng: event.latLng.lng(),
        };
        setPosition(newPositions);

        if (markerRef.current) {
          markerRef.current.position = newPositions;
        } else {
          markerRef.current = new AdvancedMarkerElement({
            map,
            position: newPositions,
            title: "Selected Location",
          });
        }

        infoWindow.setContent(
          `Pin dropped at:<br> Lat: ${newPositions.lat.toFixed(6)}, Lng: ${newPositions.lng.toFixed(6)}`
        );
        infoWindow.open(map, markerRef.current);
      });

      setMapInstance(map);
    } catch (error) {
      console.error("Error initializing map:", error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        initializeMap().then(() => {
          if (mapInstance) {
            google.maps.event.trigger(mapInstance, "resize");
            mapInstance.setCenter({ lat: 16.511676, lng: 80.615847 });
          }
        });
      }, 300); 

      return () => clearTimeout(timer);
    } else {
      if (mapInstance) {
        google.maps.event.clearInstanceListeners(mapInstance);
      }
      setMapInstance(null);
      markerRef.current = null;
    }
  }, [isOpen]); 
  

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[100vw] w-full sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Set your location coordinates</DialogTitle>
        </DialogHeader>
        <DialogDescription></DialogDescription>

        <div
          ref={mapRef}
          className="w-full h-[400px] rounded-lg overflow-hidden relative"
          style={{ visibility: mapInstance ? "visible" : "hidden" }}
        >
          <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
            {!mapInstance && "Loading map..."}
          </div>
        </div>

        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-100 rounded-lg">
              <p className="text-sm font-medium text-gray-600">Latitude</p>
              <p className="font-mono text-lg">{position.lat.toFixed(6)}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-lg">
              <p className="text-sm font-medium text-gray-600">Longitude</p>
              <p className="font-mono text-lg">{position.lng.toFixed(6)}</p>
            </div>
          </div>

          <Button
            className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg"
            onClick={() => {
              onSelectCoordinates(`${position.lat}, ${position.lng}`);
              onClose();
            }}
            disabled={position.lat === 0}
          >
            Confirm Location
          </Button>
        </div>
   
      </DialogContent>
    </Dialog>
  );
}


