import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    displayName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const gpsUpdateSchema = z.object({
  deviceId: z.string().min(2).regex(/^[A-Za-z0-9_-]+$/),
  busId: z.string().min(2).regex(/^[A-Za-z0-9_-]+$/),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  speed: z.number().min(0).max(150),
  timestamp: z.number().positive(),
});

export const busFormSchema = z.object({
  busNumber: z.string().min(1, "Bus number is required"),
  registrationNumber: z.string().min(4, "Registration number is required"),
  routeId: z.string().min(1, "Route is required"),
  deviceId: z.string().min(1, "Device ID is required"),
  capacity: z.coerce.number().int().min(10).max(120),
  driverName: z.string().min(2, "Driver name is required"),
  active: z.boolean().default(true),
});

export const stopFormSchema = z.object({
  nameEn: z.string().min(2, "English stop name is required"),
  nameTa: z.string().min(2, "Tamil stop name is required"),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

export const routeFormSchema = z.object({
  routeNumber: z.string().min(1, "Route code is required"),
  nameEn: z.string().min(2, "English route name is required"),
  nameTa: z.string().min(2, "Tamil route name is required"),
  originEn: z.string().min(2, "Origin is required"),
  originTa: z.string().min(2, "Tamil origin is required"),
  destinationEn: z.string().min(2, "Destination is required"),
  destinationTa: z.string().min(2, "Tamil destination is required"),
  distanceKm: z.coerce.number().positive(),
  estimatedDurationMin: z.coerce.number().int().positive(),
  active: z.boolean().default(true),
});

export const deviceFormSchema = z.object({
  serialNumber: z.string().min(3, "Serial number is required"),
  busId: z.string().min(1, "Assigned bus is required"),
  firmwareVersion: z.string().min(2, "Firmware version is required"),
  status: z.enum(["connected", "disconnected", "maintenance"]),
});
