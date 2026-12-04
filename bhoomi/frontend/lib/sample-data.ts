// Illustrative sample records so the Compensation, Rehabilitation and Land parcels
// screens are populated before the backend has any live data.
import { parcels, PROJECT } from "@/lib/gis-data";
import type { WorkspaceRecord } from "@/lib/workspace";

const base = { project: PROJECT.name, district: "Raipur", state: "Chhattisgarh" };
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const ref = (prefix: string, index: number) => `${prefix}-2026-${String(index + 1).padStart(3, "0")}`;

export const sampleLandParcels: WorkspaceRecord[] = parcels.slice(0, 14).map((parcel, index) => ({
  _id: `sample-lp-${index}`,
  reference: parcel.id,
  ...base,
  status: parcel.stage === "Possession taken" ? "Possession" : parcel.stage === "Under scrutiny" ? "Identified" : parcel.stage === "Notice issued" ? "Verified" : "Under acquisition",
  updatedAt: daysAgo(index + 1),
  surveyNumber: parcel.khasra,
  ownerName: parcel.owner,
  areaHectares: parcel.areaHa,
}));

export const sampleCompensation: WorkspaceRecord[] = parcels
  .filter((parcel) => parcel.award > 0 && parcel.stage !== "Under scrutiny" && parcel.stage !== "Notice issued")
  .slice(0, 12)
  .map((parcel, index) => ({
    _id: `sample-ca-${index}`,
    reference: ref("CA", index),
    ...base,
    status: parcel.paid >= parcel.award ? "Paid" : parcel.paid > 0 ? "Partially paid" : "Approved",
    updatedAt: daysAgo(index + 2),
    recipient: parcel.owner,
    parcelReference: parcel.id,
    awardAmount: parcel.award,
    paidAmount: parcel.paid,
  }));

const entitlements = [
  "Alternate house plot (200 sq m) + ₹1.5 lakh construction aid",
  "One-time resettlement allowance of ₹50,000",
  "Skill training + one job per affected family",
  "Subsistence allowance ₹3,000 / month for 12 months",
  "Transport allowance ₹50,000 + shifting assistance",
  "Annuity ₹2,000 / month for 20 years",
];
const rehabStatus: Record<string, string> = {
  Verification: "Verification",
  Eligible: "Eligible",
  "Support in progress": "Support in progress",
  Completed: "Completed",
};

export const sampleRehabilitation: WorkspaceRecord[] = parcels
  .filter((parcel) => parcel.rehab !== "Not applicable")
  .slice(0, 12)
  .map((parcel, index) => ({
    _id: `sample-rr-${index}`,
    reference: ref("RR", index),
    ...base,
    status: rehabStatus[parcel.rehab] ?? "Verification",
    updatedAt: daysAgo(index + 3),
    familyName: `${parcel.owner.split(" ").slice(-1)[0]} family (${parcel.village})`,
    affectedMembers: 3 + ((index * 5) % 5),
    entitlement: entitlements[index % entitlements.length],
  }));

export const sampleByModule = {
  "Land parcels": sampleLandParcels,
  Compensation: sampleCompensation,
  Rehabilitation: sampleRehabilitation,
} as const;
