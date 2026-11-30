// Sample cadastral data for the Bhoomi Setu GIS demo (illustrative only).
// Parcels are synthetic polygons near Raipur, Chhattisgarh - replace with real survey data.

export type ParcelStage = "Under scrutiny" | "Notice issued" | "Award declared" | "Compensation paid" | "Possession taken";

export type Parcel = {
  id: string;
  khasra: string;
  village: string;
  owner: string;
  areaHa: number;
  landType: string;
  stage: ParcelStage;
  award: number;
  paid: number;
  rehab: string;
  /** [lng, lat] ring (closed implicitly) */
  coords: [number, number][];
};

export const PROJECT = {
  name: "Raipur-Bilaspur Corridor - Package 2",
  agency: "NHAI / PWD Chhattisgarh",
  center: [21.20475, 81.69948] as [number, number],
  crs: "WGS 84 / EPSG:4326",
};

export const STAGE_COLORS: Record<ParcelStage, string> = {
  "Under scrutiny": "#94a3b8",
  "Notice issued": "#38bdf8",
  "Award declared": "#fbbf24",
  "Compensation paid": "#34d399",
  "Possession taken": "#a78bfa",
};

export const parcels: Parcel[] = [
 {
  "id": "LP-2026-101",
  "khasra": "47/10",
  "village": "Tilda",
  "owner": "Ramesh Sahu",
  "areaHa": 6.5,
  "landType": "Barren / waste",
  "stage": "Possession taken",
  "award": 15015000,
  "paid": 15015000,
  "rehab": "Not applicable",
  "coords": [
   [
    81.689915,
    21.199867
   ],
   [
    81.692559,
    21.199838
   ],
   [
    81.692913,
    21.201814
   ],
   [
    81.690493,
    21.202274
   ]
  ]
 },
 {
  "id": "LP-2026-102",
  "khasra": "47/11",
  "village": "Tilda",
  "owner": "Sunita Verma",
  "areaHa": 5.26,
  "landType": "Un-irrigated agricultural",
  "stage": "Compensation paid",
  "award": 12203200,
  "paid": 12203200,
  "rehab": "Eligible",
  "coords": [
   [
    81.692559,
    21.199838
   ],
   [
    81.694838,
    21.199949
   ],
   [
    81.695735,
    21.201521
   ],
   [
    81.692913,
    21.201814
   ]
  ]
 },
 {
  "id": "LP-2026-103",
  "khasra": "48/12",
  "village": "Tilda",
  "owner": "Mohan Lal Yadav",
  "areaHa": 3.78,
  "landType": "Un-irrigated agricultural",
  "stage": "Award declared",
  "award": 10160640,
  "paid": 0,
  "rehab": "Eligible",
  "coords": [
   [
    81.694838,
    21.199949
   ],
   [
    81.696733,
    21.200003
   ],
   [
    81.698011,
    21.201724
   ],
   [
    81.695735,
    21.201521
   ]
  ]
 },
 {
  "id": "LP-2026-104",
  "khasra": "48/13",
  "village": "Kharora",
  "owner": "Kavita Devi",
  "areaHa": 3.93,
  "landType": "Barren / waste",
  "stage": "Notice issued",
  "award": 7867860,
  "paid": 0,
  "rehab": "Not applicable",
  "coords": [
   [
    81.696733,
    21.200003
   ],
   [
    81.699112,
    21.199975
   ],
   [
    81.699656,
    21.20158
   ],
   [
    81.698011,
    21.201724
   ]
  ]
 },
 {
  "id": "LP-2026-105",
  "khasra": "49/14",
  "village": "Kharora",
  "owner": "Bhagat Ram Netam",
  "areaHa": 5.48,
  "landType": "Homestead",
  "stage": "Notice issued",
  "award": 31915520,
  "paid": 0,
  "rehab": "Support in progress",
  "coords": [
   [
    81.699112,
    21.199975
   ],
   [
    81.701546,
    21.199844
   ],
   [
    81.70223,
    21.202164
   ],
   [
    81.699656,
    21.20158
   ]
  ]
 },
 {
  "id": "LP-2026-106",
  "khasra": "49/15",
  "village": "Abhanpur",
  "owner": "Lakshmi Bai",
  "areaHa": 6.0,
  "landType": "Un-irrigated agricultural",
  "stage": "Under scrutiny",
  "award": 13920000,
  "paid": 0,
  "rehab": "Completed",
  "coords": [
   [
    81.701546,
    21.199844
   ],
   [
    81.70432,
    21.200124
   ],
   [
    81.704495,
    21.201968
   ],
   [
    81.70223,
    21.202164
   ]
  ]
 },
 {
  "id": "LP-2026-107",
  "khasra": "50/16",
  "village": "Abhanpur",
  "owner": "Dinesh Kumar Patel",
  "areaHa": 5.58,
  "landType": "Homestead",
  "stage": "Under scrutiny",
  "award": 37497600,
  "paid": 0,
  "rehab": "Completed",
  "coords": [
   [
    81.70432,
    21.200124
   ],
   [
    81.706619,
    21.199895
   ],
   [
    81.707299,
    21.201793
   ],
   [
    81.704495,
    21.201968
   ]
  ]
 },
 {
  "id": "LP-2026-108",
  "khasra": "47/17",
  "village": "Tilda",
  "owner": "Geeta Sahu",
  "areaHa": 3.63,
  "landType": "Un-irrigated agricultural",
  "stage": "Compensation paid",
  "award": 12196800,
  "paid": 12196800,
  "rehab": "Verification",
  "coords": [
   [
    81.690493,
    21.202274
   ],
   [
    81.692913,
    21.201814
   ],
   [
    81.692799,
    21.203554
   ],
   [
    81.690887,
    21.203434
   ]
  ]
 },
 {
  "id": "LP-2026-109",
  "khasra": "47/18",
  "village": "Tilda",
  "owner": "Hari Prasad Tiwari",
  "areaHa": 6.67,
  "landType": "Un-irrigated agricultural",
  "stage": "Compensation paid",
  "award": 22411200,
  "paid": 22411200,
  "rehab": "Support in progress",
  "coords": [
   [
    81.692913,
    21.201814
   ],
   [
    81.695735,
    21.201521
   ],
   [
    81.695855,
    21.203739
   ],
   [
    81.692799,
    21.203554
   ]
  ]
 },
 {
  "id": "LP-2026-110",
  "khasra": "48/19",
  "village": "Tilda",
  "owner": "Savitri Bai",
  "areaHa": 5.37,
  "landType": "Irrigated agricultural",
  "stage": "Award declared",
  "award": 15572999,
  "paid": 0,
  "rehab": "Verification",
  "coords": [
   [
    81.695735,
    21.201521
   ],
   [
    81.698011,
    21.201724
   ],
   [
    81.697868,
    21.203872
   ],
   [
    81.695855,
    21.203739
   ]
  ]
 },
 {
  "id": "LP-2026-111",
  "khasra": "48/20",
  "village": "Kharora",
  "owner": "Ajay Singh Thakur",
  "areaHa": 5.12,
  "landType": "Barren / waste",
  "stage": "Notice issued",
  "award": 8166400,
  "paid": 0,
  "rehab": "Not applicable",
  "coords": [
   [
    81.698011,
    21.201724
   ],
   [
    81.699656,
    21.20158
   ],
   [
    81.700415,
    21.203633
   ],
   [
    81.697868,
    21.203872
   ]
  ]
 },
 {
  "id": "LP-2026-112",
  "khasra": "49/21",
  "village": "Kharora",
  "owner": "Rukmani Devi",
  "areaHa": 5.45,
  "landType": "Un-irrigated agricultural",
  "stage": "Under scrutiny",
  "award": 18312000,
  "paid": 0,
  "rehab": "Support in progress",
  "coords": [
   [
    81.699656,
    21.20158
   ],
   [
    81.70223,
    21.202164
   ],
   [
    81.703175,
    21.203966
   ],
   [
    81.700415,
    21.203633
   ]
  ]
 },
 {
  "id": "LP-2026-113",
  "khasra": "49/22",
  "village": "Abhanpur",
  "owner": "Prem Chand Dewangan",
  "areaHa": 4.45,
  "landType": "Barren / waste",
  "stage": "Under scrutiny",
  "award": 8908900,
  "paid": 0,
  "rehab": "Not applicable",
  "coords": [
   [
    81.70223,
    21.202164
   ],
   [
    81.704495,
    21.201968
   ],
   [
    81.704994,
    21.203862
   ],
   [
    81.703175,
    21.203966
   ]
  ]
 },
 {
  "id": "LP-2026-114",
  "khasra": "50/23",
  "village": "Abhanpur",
  "owner": "Meena Kumari",
  "areaHa": 6.61,
  "landType": "Irrigated agricultural",
  "stage": "Under scrutiny",
  "award": 27762000,
  "paid": 0,
  "rehab": "Completed",
  "coords": [
   [
    81.704495,
    21.201968
   ],
   [
    81.707299,
    21.201793
   ],
   [
    81.707676,
    21.204114
   ],
   [
    81.704994,
    21.203862
   ]
  ]
 },
 {
  "id": "LP-2026-115",
  "khasra": "47/24",
  "village": "Tilda",
  "owner": "Santosh Kurre",
  "areaHa": 5.3,
  "landType": "Homestead",
  "stage": "Possession taken",
  "award": 35616000,
  "paid": 35616000,
  "rehab": "Eligible",
  "coords": [
   [
    81.690887,
    21.203434
   ],
   [
    81.692799,
    21.203554
   ],
   [
    81.694203,
    21.205381
   ],
   [
    81.691406,
    21.205523
   ]
  ]
 },
 {
  "id": "LP-2026-116",
  "khasra": "47/25",
  "village": "Tilda",
  "owner": "Phoolbai Sahu",
  "areaHa": 5.26,
  "landType": "Irrigated agricultural",
  "stage": "Possession taken",
  "award": 19146400,
  "paid": 19146400,
  "rehab": "Completed",
  "coords": [
   [
    81.692799,
    21.203554
   ],
   [
    81.695855,
    21.203739
   ],
   [
    81.69601,
    21.205915
   ],
   [
    81.694203,
    21.205381
   ]
  ]
 },
 {
  "id": "LP-2026-117",
  "khasra": "48/26",
  "village": "Tilda",
  "owner": "Vijay Kumar Verma",
  "areaHa": 4.75,
  "landType": "Un-irrigated agricultural",
  "stage": "Award declared",
  "award": 12768000,
  "paid": 5107200,
  "rehab": "Support in progress",
  "coords": [
   [
    81.695855,
    21.203739
   ],
   [
    81.697868,
    21.203872
   ],
   [
    81.698128,
    21.205691
   ],
   [
    81.69601,
    21.205915
   ]
  ]
 },
 {
  "id": "LP-2026-118",
  "khasra": "48/27",
  "village": "Kharora",
  "owner": "Anita Bai",
  "areaHa": 5.58,
  "landType": "Un-irrigated agricultural",
  "stage": "Award declared",
  "award": 12945599,
  "paid": 5178239,
  "rehab": "Verification",
  "coords": [
   [
    81.697868,
    21.203872
   ],
   [
    81.700415,
    21.203633
   ],
   [
    81.700409,
    21.205841
   ],
   [
    81.698128,
    21.205691
   ]
  ]
 },
 {
  "id": "LP-2026-119",
  "khasra": "49/28",
  "village": "Kharora",
  "owner": "Gopal Das Manikpuri",
  "areaHa": 6.78,
  "landType": "Un-irrigated agricultural",
  "stage": "Notice issued",
  "award": 19743360,
  "paid": 0,
  "rehab": "Eligible",
  "coords": [
   [
    81.700415,
    21.203633
   ],
   [
    81.703175,
    21.203966
   ],
   [
    81.703575,
    21.205761
   ],
   [
    81.700409,
    21.205841
   ]
  ]
 },
 {
  "id": "LP-2026-120",
  "khasra": "49/29",
  "village": "Abhanpur",
  "owner": "Radha Bai",
  "areaHa": 4.46,
  "landType": "Barren / waste",
  "stage": "Under scrutiny",
  "award": 8242080,
  "paid": 0,
  "rehab": "Not applicable",
  "coords": [
   [
    81.703175,
    21.203966
   ],
   [
    81.704994,
    21.203862
   ],
   [
    81.706093,
    21.205544
   ],
   [
    81.703575,
    21.205761
   ]
  ]
 },
 {
  "id": "LP-2026-121",
  "khasra": "50/30",
  "village": "Abhanpur",
  "owner": "Narayan Sahu",
  "areaHa": 4.36,
  "landType": "Irrigated agricultural",
  "stage": "Under scrutiny",
  "award": 15870400,
  "paid": 0,
  "rehab": "Eligible",
  "coords": [
   [
    81.704994,
    21.203862
   ],
   [
    81.707676,
    21.204114
   ],
   [
    81.70819,
    21.205779
   ],
   [
    81.706093,
    21.205544
   ]
  ]
 },
 {
  "id": "LP-2026-122",
  "khasra": "47/31",
  "village": "Tilda",
  "owner": "Pushpa Devi",
  "areaHa": 7.28,
  "landType": "Un-irrigated agricultural",
  "stage": "Possession taken",
  "award": 24460800,
  "paid": 24460800,
  "rehab": "Eligible",
  "coords": [
   [
    81.691406,
    21.205523
   ],
   [
    81.694203,
    21.205381
   ],
   [
    81.694487,
    21.207972
   ],
   [
    81.691766,
    21.207563
   ]
  ]
 },
 {
  "id": "LP-2026-123",
  "khasra": "47/32",
  "village": "Tilda",
  "owner": "Tikaram Yadav",
  "areaHa": 4.77,
  "landType": "Un-irrigated agricultural",
  "stage": "Compensation paid",
  "award": 16027200,
  "paid": 16027200,
  "rehab": "Verification",
  "coords": [
   [
    81.694203,
    21.205381
   ],
   [
    81.69601,
    21.205915
   ],
   [
    81.696501,
    21.207737
   ],
   [
    81.694487,
    21.207972
   ]
  ]
 },
 {
  "id": "LP-2026-124",
  "khasra": "48/33",
  "village": "Tilda",
  "owner": "Shanti Bai",
  "areaHa": 4.61,
  "landType": "Irrigated agricultural",
  "stage": "Award declared",
  "award": 16780400,
  "paid": 6712160,
  "rehab": "Support in progress",
  "coords": [
   [
    81.69601,
    21.205915
   ],
   [
    81.698128,
    21.205691
   ],
   [
    81.698464,
    21.207768
   ],
   [
    81.696501,
    21.207737
   ]
  ]
 },
 {
  "id": "LP-2026-125",
  "khasra": "48/34",
  "village": "Kharora",
  "owner": "Omprakash Sinha",
  "areaHa": 6.3,
  "landType": "Homestead",
  "stage": "Award declared",
  "award": 36691200,
  "paid": 0,
  "rehab": "Eligible",
  "coords": [
   [
    81.698128,
    21.205691
   ],
   [
    81.700409,
    21.205841
   ],
   [
    81.701483,
    21.208012
   ],
   [
    81.698464,
    21.207768
   ]
  ]
 },
 {
  "id": "LP-2026-126",
  "khasra": "49/35",
  "village": "Kharora",
  "owner": "Rekha Devi",
  "areaHa": 6.62,
  "landType": "Irrigated agricultural",
  "stage": "Notice issued",
  "award": 22243200,
  "paid": 0,
  "rehab": "Support in progress",
  "coords": [
   [
    81.700409,
    21.205841
   ],
   [
    81.703575,
    21.205761
   ],
   [
    81.704068,
    21.20742
   ],
   [
    81.701483,
    21.208012
   ]
  ]
 },
 {
  "id": "LP-2026-127",
  "khasra": "49/36",
  "village": "Abhanpur",
  "owner": "Baldev Singh",
  "areaHa": 4.92,
  "landType": "Un-irrigated agricultural",
  "stage": "Notice issued",
  "award": 16531200,
  "paid": 0,
  "rehab": "Verification",
  "coords": [
   [
    81.703575,
    21.205761
   ],
   [
    81.706093,
    21.205544
   ],
   [
    81.706007,
    21.207741
   ],
   [
    81.704068,
    21.20742
   ]
  ]
 },
 {
  "id": "LP-2026-128",
  "khasra": "50/37",
  "village": "Abhanpur",
  "owner": "Kaushalya Bai",
  "areaHa": 5.02,
  "landType": "Homestead",
  "stage": "Under scrutiny",
  "award": 29236480,
  "paid": 0,
  "rehab": "Verification",
  "coords": [
   [
    81.706093,
    21.205544
   ],
   [
    81.70819,
    21.205779
   ],
   [
    81.708299,
    21.207568
   ],
   [
    81.706007,
    21.207741
   ]
  ]
 },
 {
  "id": "LP-2026-129",
  "khasra": "47/38",
  "village": "Tilda",
  "owner": "Jagdish Prasad",
  "areaHa": 4.75,
  "landType": "Un-irrigated agricultural",
  "stage": "Possession taken",
  "award": 11020000,
  "paid": 11020000,
  "rehab": "Eligible",
  "coords": [
   [
    81.691766,
    21.207563
   ],
   [
    81.694487,
    21.207972
   ],
   [
    81.694094,
    21.209602
   ],
   [
    81.692001,
    21.209354
   ]
  ]
 },
 {
  "id": "LP-2026-130",
  "khasra": "47/39",
  "village": "Tilda",
  "owner": "Tulsi Bai",
  "areaHa": 4.21,
  "landType": "Homestead",
  "stage": "Compensation paid",
  "award": 22632960,
  "paid": 22632960,
  "rehab": "Support in progress",
  "coords": [
   [
    81.694487,
    21.207972
   ],
   [
    81.696501,
    21.207737
   ],
   [
    81.696569,
    21.209404
   ],
   [
    81.694094,
    21.209602
   ]
  ]
 },
 {
  "id": "LP-2026-131",
  "khasra": "48/40",
  "village": "Tilda",
  "owner": "Mahesh Chandrakar",
  "areaHa": 4.65,
  "landType": "Irrigated agricultural",
  "stage": "Award declared",
  "award": 19530000,
  "paid": 0,
  "rehab": "Verification",
  "coords": [
   [
    81.696501,
    21.207737
   ],
   [
    81.698464,
    21.207768
   ],
   [
    81.699245,
    21.209641
   ],
   [
    81.696569,
    21.209404
   ]
  ]
 },
 {
  "id": "LP-2026-132",
  "khasra": "48/41",
  "village": "Kharora",
  "owner": "Durga Bai",
  "areaHa": 4.87,
  "landType": "Un-irrigated agricultural",
  "stage": "Notice issued",
  "award": 13090560,
  "paid": 0,
  "rehab": "Eligible",
  "coords": [
   [
    81.698464,
    21.207768
   ],
   [
    81.701483,
    21.208012
   ],
   [
    81.701317,
    21.209481
   ],
   [
    81.699245,
    21.209641
   ]
  ]
 },
 {
  "id": "LP-2026-133",
  "khasra": "49/42",
  "village": "Kharora",
  "owner": "Raju Nishad",
  "areaHa": 5.81,
  "landType": "Irrigated agricultural",
  "stage": "Notice issued",
  "award": 19521600,
  "paid": 0,
  "rehab": "Completed",
  "coords": [
   [
    81.701483,
    21.208012
   ],
   [
    81.704068,
    21.20742
   ],
   [
    81.704212,
    21.209646
   ],
   [
    81.701317,
    21.209481
   ]
  ]
 },
 {
  "id": "LP-2026-134",
  "khasra": "49/43",
  "village": "Abhanpur",
  "owner": "Sarita Devi",
  "areaHa": 5.38,
  "landType": "Un-irrigated agricultural",
  "stage": "Under scrutiny",
  "award": 14461440,
  "paid": 0,
  "rehab": "Completed",
  "coords": [
   [
    81.704068,
    21.20742
   ],
   [
    81.706007,
    21.207741
   ],
   [
    81.706897,
    21.209638
   ],
   [
    81.704212,
    21.209646
   ]
  ]
 },
 {
  "id": "LP-2026-135",
  "khasra": "50/44",
  "village": "Abhanpur",
  "owner": "Hemant Sahu",
  "areaHa": 4.77,
  "landType": "Un-irrigated agricultural",
  "stage": "Under scrutiny",
  "award": 13890240,
  "paid": 0,
  "rehab": "Eligible",
  "coords": [
   [
    81.706007,
    21.207741
   ],
   [
    81.708299,
    21.207568
   ],
   [
    81.708854,
    21.209468
   ],
   [
    81.706897,
    21.209638
   ]
  ]
 }
];
