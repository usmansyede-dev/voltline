import type { Room } from "@/types";

/**
 * Seed home layout: 5 rooms with devices + starting sensor values.
 * In a real product this would come from an API / MQTT broker.
 */
export const INITIAL_ROOMS: Room[] = [
  {
    id: "living-room",
    name: "Living Room",
    sensors: {
      temperature: 27.4,
      humidity: 52,
      motion: false,
      doorOpen: false,
    },
    devices: [
      {
        id: "lr-light-main",
        name: "Ceiling Light",
        type: "light",
        isOn: true,
        powerWatts: 18,
        level: 70,
      },
      {
        id: "lr-light-lamp",
        name: "Floor Lamp",
        type: "light",
        isOn: false,
        powerWatts: 12,
        level: 40,
      },
      {
        id: "lr-fan",
        name: "Ceiling Fan",
        type: "fan",
        isOn: true,
        powerWatts: 75,
        level: 3,
      },
      {
        id: "lr-ac",
        name: "AC",
        type: "ac",
        isOn: false,
        powerWatts: 1500,
        level: 24,
      },
      {
        id: "lr-tv",
        name: "TV",
        type: "tv",
        isOn: false,
        powerWatts: 120,
      },
      {
        id: "lr-plug",
        name: "Smart Plug",
        type: "plug",
        isOn: true,
        powerWatts: 40,
      },
    ],
  },
  {
    id: "bedroom",
    name: "Bedroom",
    sensors: {
      temperature: 26.1,
      humidity: 48,
      motion: false,
      doorOpen: false,
    },
    devices: [
      {
        id: "br-light",
        name: "Bedside Light",
        type: "light",
        isOn: false,
        powerWatts: 9,
        level: 50,
      },
      {
        id: "br-fan",
        name: "Ceiling Fan",
        type: "fan",
        isOn: true,
        powerWatts: 70,
        level: 2,
      },
      {
        id: "br-ac",
        name: "AC",
        type: "ac",
        isOn: true,
        powerWatts: 1400,
        level: 23,
      },
      {
        id: "br-plug",
        name: "Phone Charger Plug",
        type: "plug",
        isOn: true,
        powerWatts: 15,
      },
    ],
  },
  {
    id: "kitchen",
    name: "Kitchen",
    sensors: {
      temperature: 29.8,
      humidity: 58,
      motion: true,
      doorOpen: false,
    },
    devices: [
      {
        id: "kt-light",
        name: "Kitchen Light",
        type: "light",
        isOn: true,
        powerWatts: 24,
        level: 90,
      },
      {
        id: "kt-geyser",
        name: "Water Heater",
        type: "geyser",
        isOn: false,
        powerWatts: 2000,
        turnedOnAt: null,
      },
      {
        id: "kt-plug",
        name: "Mixer Plug",
        type: "plug",
        isOn: false,
        powerWatts: 200,
      },
      {
        id: "kt-fan",
        name: "Exhaust Fan",
        type: "fan",
        isOn: false,
        powerWatts: 45,
        level: 3,
      },
    ],
  },
  {
    id: "bathroom",
    name: "Bathroom",
    sensors: {
      temperature: 28.2,
      humidity: 65,
      doorOpen: false,
    },
    devices: [
      {
        id: "ba-light",
        name: "Bathroom Light",
        type: "light",
        isOn: false,
        powerWatts: 12,
        level: 80,
      },
      {
        id: "ba-geyser",
        name: "Geyser",
        type: "geyser",
        isOn: false,
        powerWatts: 2000,
        turnedOnAt: null,
      },
      {
        id: "ba-fan",
        name: "Exhaust Fan",
        type: "fan",
        isOn: false,
        powerWatts: 40,
        level: 2,
      },
    ],
  },
  {
    id: "office",
    name: "Office",
    sensors: {
      temperature: 27.0,
      humidity: 45,
      motion: true,
      doorOpen: false,
    },
    devices: [
      {
        id: "of-light",
        name: "Desk Light",
        type: "light",
        isOn: true,
        powerWatts: 15,
        level: 85,
      },
      {
        id: "of-fan",
        name: "Desk Fan",
        type: "fan",
        isOn: false,
        powerWatts: 35,
        level: 2,
      },
      {
        id: "of-ac",
        name: "AC",
        type: "ac",
        isOn: false,
        powerWatts: 1200,
        level: 24,
      },
      {
        id: "of-plug",
        name: "Monitor Plug",
        type: "plug",
        isOn: true,
        powerWatts: 60,
      },
      {
        id: "of-tv",
        name: "Secondary Display",
        type: "tv",
        isOn: false,
        powerWatts: 45,
      },
    ],
  },
];

export function getRoomById(rooms: Room[], id: string): Room | undefined {
  return rooms.find((room) => room.id === id);
}
