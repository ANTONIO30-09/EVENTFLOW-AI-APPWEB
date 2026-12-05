export type EventStatus = "planificacion" | "en_curso" | "finalizado";

export interface AdminEvent {
  id?: string;
  name: string;
  type: "boda" | "quince" | "corporativo" | "otro";
  customType?: string;
  date: string;
  location: string;
  lat?: number;
  lng?: number;
  guestCount: number;
  status?: EventStatus;
  adminId: string;
  assignedUserIds?: string[];
  distributionApproved?: boolean;
  distributionSource?: string;
  venueConfig?: VenueConfig;
  venueId?: string;
  venueName?: string;
  createdAt: number;
}

export type SetupType = "banquet" | "imperial" | "cocktail" | "auditorium";

export interface VenueConfig {
  totalAreaM2: number;
  nonUsableAreaM2: number;
  setupType: SetupType;
  securityDepositBs: number;
  capacityOverride?: number;
}

export const SETUP_LABELS: Record<SetupType, string> = {
  banquet: "Banquete (mesas redondas)",
  imperial: "Imperial (mesas rectangulares)",
  cocktail: "Coctel (de pie)",
  auditorium: "Auditorio (solo sillas)",
};
