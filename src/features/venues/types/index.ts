import { SetupType } from "@/features/events/types";

export interface Venue {
  id?: string;
  adminId: string;
  name: string;
  address: string;
  totalAreaM2: number;
  nonUsableAreaM2: number;
  defaultSetupType: SetupType;
  capacityOverride?: number;
  notes?: string;
  createdAt: number;
}
