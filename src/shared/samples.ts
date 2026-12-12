import type { SampleInvoice } from './types.ts';

export const SAMPLE_INVOICES: SampleInvoice[] = [
  {
    id: 'retail-oakridge',
    title: 'Nilgiri Fresh Mart & Goods',
    category: 'Retail Receipt',
    layoutStyle: 'Thermal POS Receipt (₹ + CGST/SGST)',
    hasIntentionalDefect: false,
    rawText: `NILGIRI FRESH MART & GOODS
412 Indiranagar 100ft Rd, Bengaluru 560038
GSTIN: 29AAACN4120F1Z5
----------------------------------------
Receipt #: POS-88412-B
Date: 14/11/2026  02:18 PM
Cashier: M. Nair

QTY  ITEM                     PRICE     AMT
2    Filter Coffee Roast 250g 145.00   290.00
1    Cold-Pressed Sesame Oil  210.00   210.00
3    Sparkling Lime Soda       60.00   180.00
1    Organic Gir Cow Ghee     320.00   320.00
----------------------------------------
SUBTOTAL                             ₹1,000.00
CGST (2.5%)                            ₹25.00
SGST (2.5%)                            ₹25.00
TOTAL                                ₹1,050.00

UPI REF 631920448120 APPROVED
Thank you for shopping at Nilgiri Fresh Mart!`,
    groundTruth: {
      vendor: 'Nilgiri Fresh Mart & Goods',
      invoice_number: 'POS-88412-B',
      date: '2026-11-14',
      currency: 'INR',
      line_items: [
        { description: 'Filter Coffee Roast 250g', quantity: 2, unit_price: 145.00, amount: 290.00 },
        { description: 'Cold-Pressed Sesame Oil', quantity: 1, unit_price: 210.00, amount: 210.00 },
        { description: 'Sparkling Lime Soda', quantity: 3, unit_price: 60.00, amount: 180.00 },
        { description: 'Organic Gir Cow Ghee', quantity: 1, unit_price: 320.00, amount: 320.00 },
      ],
      subtotal: 1000.00,
      tax: 50.00,
      total: 1050.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'saas-cloudscale',
    title: 'CloudScale India Pvt. Ltd.',
    category: 'SaaS Subscription',
    layoutStyle: 'Tax Invoice (INR + IGST 18%)',
    hasIntentionalDefect: false,
    rawText: `CLOUDSCALE INDIA PVT. LTD.
Level 9, Prestige Meridian, M.G. Road, Bengaluru 560001
GSTIN: 29AABCC9012D1Z2 | billing@cloudscale.in

TAX INVOICE
Invoice Number: CS-2026-09418
Issue Date: December 1, 2026
Billing Period: Dec 1, 2026 - Dec 31, 2026

Description                                  Qty    Unit Price       Amount
----------------------------------------------------------------------------
Pro Workspace Seats (Monthly)                 12     ₹1,500.00    ₹18,000.00
Managed Postgres Cluster (db.m6.large)         1     ₹9,500.00     ₹9,500.00
Outbound Data Transfer (per 100GB block)       4       ₹750.00     ₹3,000.00
Dedicated VPC Peering                          1     ₹2,500.00     ₹2,500.00
----------------------------------------------------------------------------
Subtotal:                                                         ₹33,000.00
IGST (18.00%):                                                     ₹5,940.00
Total Payable (INR):                                              ₹38,940.00`,
    groundTruth: {
      vendor: 'CloudScale India Pvt. Ltd.',
      invoice_number: 'CS-2026-09418',
      date: '2026-12-01',
      currency: 'INR',
      line_items: [
        { description: 'Pro Workspace Seats (Monthly)', quantity: 12, unit_price: 1500.00, amount: 18000.00 },
        { description: 'Managed Postgres Cluster (db.m6.large)', quantity: 1, unit_price: 9500.00, amount: 9500.00 },
        { description: 'Outbound Data Transfer (per 100GB block)', quantity: 4, unit_price: 750.00, amount: 3000.00 },
        { description: 'Dedicated VPC Peering', quantity: 1, unit_price: 2500.00, amount: 2500.00 },
      ],
      subtotal: 33000.00,
      tax: 5940.00,
      total: 38940.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'b2b-northstar',
    title: 'Northstar Advisory LLP',
    category: 'B2B Consulting',
    layoutStyle: 'Corporate Retainer Invoice (Rs. + CGST/SGST)',
    hasIntentionalDefect: false,
    rawText: `NORTHSTAR ADVISORY LLP
Nariman Point, Floor 14, Mumbai, MH 400021
GSTIN: 27AABFN4471H1Z9

Bill To: Meridian Manufacturing Pvt. Ltd.
Invoice No: NSP-2026-447
Invoice Date: 2026-10-31
Terms: Net 30

ITEMIZED PROFESSIONAL SERVICES
1. Supply Chain Optimization Audit (20 hrs @ Rs. 4,500.00/hr) .... Rs. 90,000.00
2. Executive Steering Committee Workshop (1 session) .............. Rs. 25,000.00
3. ERP Migration Readiness Blueprint (Fixed Deliverable) .......... Rs. 35,000.00

Subtotal: Rs. 1,50,000.00
CGST (9%): Rs. 13,500.00
SGST (9%): Rs. 13,500.00
TOTAL AMOUNT DUE: Rs. 1,77,000.00`,
    groundTruth: {
      vendor: 'Northstar Advisory LLP',
      invoice_number: 'NSP-2026-447',
      date: '2026-10-31',
      currency: 'INR',
      line_items: [
        { description: 'Supply Chain Optimization Audit', quantity: 20, unit_price: 4500.00, amount: 90000.00 },
        { description: 'Executive Steering Committee Workshop', quantity: 1, unit_price: 25000.00, amount: 25000.00 },
        { description: 'ERP Migration Readiness Blueprint', quantity: 1, unit_price: 35000.00, amount: 35000.00 },
      ],
      subtotal: 150000.00,
      tax: 27000.00,
      total: 177000.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'restaurant-osteria',
    title: 'Dakshin Spice Kitchen',
    category: 'Restaurant Bill',
    layoutStyle: 'Hospitality Dining Check (CGST + SGST)',
    hasIntentionalDefect: false,
    rawText: `DAKSHIN SPICE KITCHEN
18 Cathedral Rd, Chennai, TN 600086
Check # 3091-4   Table: 14   Server: Karthik
Date: Oct 19, 2026  8:42 PM

2  Malabar Parotta & Chettinad Curry   320.00    640.00
1  Ghee Roast Dosai Platter            480.00    480.00
2  Madras Filter Coffee                140.00    280.00
1  Tender Coconut Payasam               90.00     90.00

Subtotal:                                      1,490.00
CGST (2.5%):                                      37.25
SGST (2.5%):                                      37.25
Grand Total:                                  ₹1,564.50`,
    groundTruth: {
      vendor: 'Dakshin Spice Kitchen',
      invoice_number: '3091-4',
      date: '2026-10-19',
      currency: 'INR',
      line_items: [
        { description: 'Malabar Parotta & Chettinad Curry', quantity: 2, unit_price: 320.00, amount: 640.00 },
        { description: 'Ghee Roast Dosai Platter', quantity: 1, unit_price: 480.00, amount: 480.00 },
        { description: 'Madras Filter Coffee', quantity: 2, unit_price: 140.00, amount: 280.00 },
        { description: 'Tender Coconut Payasam', quantity: 1, unit_price: 90.00, amount: 90.00 },
      ],
      subtotal: 1490.00,
      tax: 74.50,
      total: 1564.50,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'utility-cascadia',
    title: 'BESCOM & Metro Water Utility',
    category: 'Utility Bill',
    layoutStyle: 'Municipal Utility Statement (INR)',
    hasIntentionalDefect: false,
    rawText: `BESCOM & METRO WATER UTILITY
Customer Care: 1800-425-1912
Statement ID: BMWU-7710293
Statement Date: 2026-11-05
Service Address: 88 Residency Rd, Bengaluru 560025

METERED CHARGES
Commercial Electric Usage (1,200 kWh @ ₹8.50/kWh) ....... ₹10,200.00
Commercial Water Usage (15 KL @ ₹120.00/KL) .............. ₹1,800.00
Sanitation & Meter Fixed Fee (1 month) ...................... ₹450.00

Subtotal Current Charges: ₹12,450.00
State Electricity Duty & Municipal Tax: ₹622.50
Total Amount Due by 2026-11-25: ₹13,072.50`,
    groundTruth: {
      vendor: 'BESCOM & Metro Water Utility',
      invoice_number: 'BMWU-7710293',
      date: '2026-11-05',
      currency: 'INR',
      line_items: [
        { description: 'Commercial Electric Usage (kWh)', quantity: 1200, unit_price: 8.50, amount: 10200.00 },
        { description: 'Commercial Water Usage (KL)', quantity: 15, unit_price: 120.00, amount: 1800.00 },
        { description: 'Sanitation & Meter Fixed Fee', quantity: 1, unit_price: 450.00, amount: 450.00 },
      ],
      subtotal: 12450.00,
      tax: 622.50,
      total: 13072.50,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'logistics-atlas',
    title: 'Atlas Cargo & Logistics Pvt. Ltd.',
    category: 'Logistics Freight',
    layoutStyle: 'Lorry Receipt & Freight Invoice (IGST 12%)',
    hasIntentionalDefect: false,
    rawText: `ATLAS CARGO & LOGISTICS PVT. LTD.
GSTIN: 27AABCA8839K1Z4
JNPT Logistics Park, Navi Mumbai 400707

FREIGHT INVOICE # AIF-90218
Date Issued: 18-Nov-2026
Origin: Mumbai -> Destination: Pune

Line   Service Description                     Qty    Rate        Extended
--------------------------------------------------------------------------
01     FTL Palletized Linehaul (Pallets)         6   3,500.00    21,000.00
02     Diesel Fuel Surcharge (Flat Fee)          1   2,400.00     2,400.00
03     Hydraulic Unloading Accessorial           1   1,200.00     1,200.00
04     Transit Cargo Insurance                   1     650.00       650.00
--------------------------------------------------------------------------
Subtotal: ₹25,250.00
IGST (12%): ₹3,030.00
Invoice Total: ₹28,280.00`,
    groundTruth: {
      vendor: 'Atlas Cargo & Logistics Pvt. Ltd.',
      invoice_number: 'AIF-90218',
      date: '2026-11-18',
      currency: 'INR',
      line_items: [
        { description: 'FTL Palletized Linehaul (Pallets)', quantity: 6, unit_price: 3500.00, amount: 21000.00 },
        { description: 'Diesel Fuel Surcharge (Flat Fee)', quantity: 1, unit_price: 2400.00, amount: 2400.00 },
        { description: 'Hydraulic Unloading Accessorial', quantity: 1, unit_price: 1200.00, amount: 1200.00 },
        { description: 'Transit Cargo Insurance', quantity: 1, unit_price: 650.00, amount: 650.00 },
      ],
      subtotal: 25250.00,
      tax: 3030.00,
      total: 28280.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'medical-biomed',
    title: 'MedCore Diagnostics & Supply Co.',
    category: 'Medical Supply',
    layoutStyle: 'Healthcare Procurement Invoice (CGST/SGST)',
    hasIntentionalDefect: false,
    rawText: `MEDCORE DIAGNOSTICS & SUPPLY CO.
740 Genome Valley, Hyderabad 500078
Order Ref: PO-44102 | Invoice #: BMCS-55821
Invoice Date: 2026-09-28

SKU        Item Description                      Qty     Unit      Total
-------------------------------------------------------------------------
GLV-N100   Nitrile Exam Gloves (Case of 1000)      4   850.00    3,400.00
SYR-3ML    Sterile 3mL Syringes (Box of 100)      10   240.00    2,400.00
MSK-KN95   Surgical Respirator Masks (Box/50)      6   420.00    2,520.00
ALC-SWB    70% Isopropyl Prep Pads (Case/2000)     2   540.00    1,080.00
-------------------------------------------------------------------------
Taxable Value (Subtotal):                                        9,400.00
CGST (6%):                                                         564.00
SGST (6%):                                                         564.00
Total Payable:                                                 ₹10,528.00`,
    groundTruth: {
      vendor: 'MedCore Diagnostics & Supply Co.',
      invoice_number: 'BMCS-55821',
      date: '2026-09-28',
      currency: 'INR',
      line_items: [
        { description: 'Nitrile Exam Gloves (Case of 1000)', quantity: 4, unit_price: 850.00, amount: 3400.00 },
        { description: 'Sterile 3mL Syringes (Box of 100)', quantity: 10, unit_price: 240.00, amount: 2400.00 },
        { description: 'Surgical Respirator Masks (Box/50)', quantity: 6, unit_price: 420.00, amount: 2520.00 },
        { description: '70% Isopropyl Prep Pads (Case/2000)', quantity: 2, unit_price: 540.00, amount: 1080.00 },
      ],
      subtotal: 9400.00,
      tax: 1128.00,
      total: 10528.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'wholesale-pacificrim',
    title: 'Malabar Estate Coffee Wholesale',
    category: 'Wholesale Order',
    layoutStyle: 'B2B Distribution Invoice (Rs.)',
    hasIntentionalDefect: false,
    rawText: `MALABAR ESTATE COFFEE WHOLESALE
92 Willingdon Island, Kochi, KL 682003

INVOICE NO: MEC-W-2026-319
DATE: November 22, 2026
Customer: Bluebird Cafe Group

QTY   PRODUCT                             UNIT PRICE    LINE TOTAL
------------------------------------------------------------------
15    Chikmagalur Single-Estate 1kg          920.00      13,800.00
10    House Espresso Roast 1kg               780.00       7,800.00
4     Oat Barista Milk (Case of 12)          650.00       2,600.00
2     Compostable 250ml Cups (Pack/500)    1,100.00       2,200.00
------------------------------------------------------------------
SUBTOTAL                                                 26,400.00
GST (5%)                                                  1,320.00
TOTAL DUE                                               Rs. 27,720.00`,
    groundTruth: {
      vendor: 'Malabar Estate Coffee Wholesale',
      invoice_number: 'MEC-W-2026-319',
      date: '2026-11-22',
      currency: 'INR',
      line_items: [
        { description: 'Chikmagalur Single-Estate 1kg', quantity: 15, unit_price: 920.00, amount: 13800.00 },
        { description: 'House Espresso Roast 1kg', quantity: 10, unit_price: 780.00, amount: 7800.00 },
        { description: 'Oat Barista Milk (Case of 12)', quantity: 4, unit_price: 650.00, amount: 2600.00 },
        { description: 'Compostable 250ml Cups (Pack/500)', quantity: 2, unit_price: 1100.00, amount: 2200.00 },
      ],
      subtotal: 26400.00,
      tax: 1320.00,
      total: 27720.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'freelance-elenavance',
    title: 'Ananya Verma Design Studio',
    category: 'Freelance Invoice',
    layoutStyle: 'Independent Consultant Invoice (Zero Tax)',
    hasIntentionalDefect: false,
    rawText: `ANANYA VERMA DESIGN STUDIO
Brand & Product Design | ananya@verma.studio
Invoice # AV-2026-019
Issued: 2026-12-03

Billed To: Harbor Technologies India Pvt. Ltd.

Work Completed:
- Design System Token Audit (16 hours @ ₹2,500/hr): ₹40,000.00
- Interactive Checkout Prototype (12 hours @ ₹2,500/hr): ₹30,000.00
- Iconography Asset Pack (1 flat package): ₹8,500.00

Subtotal: ₹78,500.00
GST: ₹0.00
Grand Total: ₹78,500.00`,
    groundTruth: {
      vendor: 'Ananya Verma Design Studio',
      invoice_number: 'AV-2026-019',
      date: '2026-12-03',
      currency: 'INR',
      line_items: [
        { description: 'Design System Token Audit', quantity: 16, unit_price: 2500.00, amount: 40000.00 },
        { description: 'Interactive Checkout Prototype', quantity: 12, unit_price: 2500.00, amount: 30000.00 },
        { description: 'Iconography Asset Pack', quantity: 1, unit_price: 8500.00, amount: 8500.00 },
      ],
      subtotal: 78500.00,
      tax: 0.00,
      total: 78500.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'hotel-halcyon',
    title: 'The Halcyon Courtyard Bengaluru',
    category: 'Hotel Folio',
    layoutStyle: 'Itemized Guest Folio (CGST + SGST)',
    hasIntentionalDefect: false,
    rawText: `THE HALCYON COURTYARD BENGALURU
110 Race Course Road, Bengaluru 560001
Guest Folio #: FOL-609184
Check-Out Date: 10/11/2026

Room: 1408 (Deluxe King)
Date        Description                      Qty     Rate      Amount
---------------------------------------------------------------------
08/11/2026  Room Charge - Deluxe King          1   7,500.00  7,500.00
09/11/2026  Room Charge - Deluxe King          1   7,500.00  7,500.00
09/11/2026  Airport Transfer & Valet           2     650.00  1,300.00
10/11/2026  In-Room Breakfast & Coffee         1     850.00    850.00
---------------------------------------------------------------------
Folio Subtotal:                                             17,150.00
CGST (6%):                                                   1,029.00
SGST (6%):                                                   1,029.00
Total Settled (UPI / RuPay):                               ₹19,208.00`,
    groundTruth: {
      vendor: 'The Halcyon Courtyard Bengaluru',
      invoice_number: 'FOL-609184',
      date: '2026-11-10',
      currency: 'INR',
      line_items: [
        { description: 'Room Charge - Deluxe King (08/11/2026)', quantity: 1, unit_price: 7500.00, amount: 7500.00 },
        { description: 'Room Charge - Deluxe King (09/11/2026)', quantity: 1, unit_price: 7500.00, amount: 7500.00 },
        { description: 'Airport Transfer & Valet', quantity: 2, unit_price: 650.00, amount: 1300.00 },
        { description: 'In-Room Breakfast & Coffee', quantity: 1, unit_price: 850.00, amount: 850.00 },
      ],
      subtotal: 17150.00,
      tax: 2058.00,
      total: 19208.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'telecom-apex',
    title: 'Apex Business Fiber & Mobility',
    category: 'Telecom Bill',
    layoutStyle: 'Enterprise Carrier Statement (CGST + SGST)',
    hasIntentionalDefect: false,
    rawText: `APEX BUSINESS FIBER & MOBILITY
DLF Cyber City, Phase III, Gurugram 122002
Bill Number: ABF-202611-883
Bill Date: November 15, 2026

MONTHLY RECURRING CHARGES
1  10Gbps Dedicated Business Fiber Line     ₹4,999.00   ₹4,999.00
8  Unlimited 5G Corporate Mobile Lines        ₹499.00   ₹3,992.00
1  Static IPv4 /29 Subnet Block               ₹999.00     ₹999.00

Subtotal:                                               ₹9,990.00
CGST (9%):                                                ₹899.10
SGST (9%):                                                ₹899.10
Total Current Charges:                                 ₹11,788.20`,
    groundTruth: {
      vendor: 'Apex Business Fiber & Mobility',
      invoice_number: 'ABF-202611-883',
      date: '2026-11-15',
      currency: 'INR',
      line_items: [
        { description: '10Gbps Dedicated Business Fiber Line', quantity: 1, unit_price: 4999.00, amount: 4999.00 },
        { description: 'Unlimited 5G Corporate Mobile Lines', quantity: 8, unit_price: 499.00, amount: 3992.00 },
        { description: 'Static IPv4 /29 Subnet Block', quantity: 1, unit_price: 999.00, amount: 999.00 },
      ],
      subtotal: 9990.00,
      tax: 1798.20,
      total: 11788.20,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'hardware-redwood',
    title: 'Sri Ganesh Timber & Hardware',
    category: 'Hardware Store',
    layoutStyle: 'Contractor Counter Invoice (Omitted Symbol)',
    hasIntentionalDefect: false,
    rawText: `SRI GANESH TIMBER & HARDWARE
3350 Industrial Estate, Peenya, Bengaluru 560058
Ticket #: SGTH-119042
Date: 2026-10-27

QTY   DESCRIPTION                           EA         EXT
----------------------------------------------------------
20    Teakwood Battens 2x4x8              320.00   6,400.00
4     18mm Marine Plywood Sheet 8x4     2,450.00   9,800.00
2     Structural Framing Screws 5kg Box   850.00   1,700.00
1     Heavy-Duty Chalk Line Reel          350.00     350.00
----------------------------------------------------------
Subtotal:                                         18,250.00
CGST (9%):                                         1,642.50
SGST (9%):                                         1,642.50
Total Charged:                                    21,535.00`,
    groundTruth: {
      vendor: 'Sri Ganesh Timber & Hardware',
      invoice_number: 'SGTH-119042',
      date: '2026-10-27',
      currency: 'INR',
      line_items: [
        { description: 'Teakwood Battens 2x4x8', quantity: 20, unit_price: 320.00, amount: 6400.00 },
        { description: '18mm Marine Plywood Sheet 8x4', quantity: 4, unit_price: 2450.00, amount: 9800.00 },
        { description: 'Structural Framing Screws 5kg Box', quantity: 2, unit_price: 850.00, amount: 1700.00 },
        { description: 'Heavy-Duty Chalk Line Reel', quantity: 1, unit_price: 350.00, amount: 350.00 },
      ],
      subtotal: 18250.00,
      tax: 3285.00,
      total: 21535.00,
      expectedStatus: 'VALID',
    },
  },
  {
    id: 'defect-catering-math',
    title: 'Saffron & Sage Catering (Math Mismatch)',
    category: 'Catering Invoice · Defect Test',
    layoutStyle: 'Event Invoice with Erroneous Total',
    hasIntentionalDefect: true,
    defectSummary: 'Items (₹24,000.00) + GST (₹1,200.00) = ₹25,200.00, but printed Total erroneously reads ₹26,400.00.',
    rawText: `SAFFRON & SAGE CATERING
615 Banjara Hills, Hyderabad 500034
Invoice #: SSC-2026-882
Event Date: 2026-11-12

Client: Deccan Robotics Summit

QTY   ITEM                                 UNIT       TOTAL
-----------------------------------------------------------
40    Executive Millet Lunch Box          450.00   18,000.00
3     Cold-Pressed Juice Dispenser (5L) 1,200.00    3,600.00
1     On-Site Chafing & Setup Service   2,400.00    2,400.00
-----------------------------------------------------------
Subtotal:                                         24,000.00
CGST (2.5%):                                         600.00
SGST (2.5%):                                         600.00
TOTAL DUE:                                       ₹26,400.00`,
    groundTruth: {
      vendor: 'Saffron & Sage Catering',
      invoice_number: 'SSC-2026-882',
      date: '2026-11-12',
      currency: 'INR',
      line_items: [
        { description: 'Executive Millet Lunch Box', quantity: 40, unit_price: 450.00, amount: 18000.00 },
        { description: 'Cold-Pressed Juice Dispenser (5L)', quantity: 3, unit_price: 1200.00, amount: 3600.00 },
        { description: 'On-Site Chafing & Setup Service', quantity: 1, unit_price: 2400.00, amount: 2400.00 },
      ],
      subtotal: 24000.00,
      tax: 1200.00,
      total: 26400.00,
      expectedStatus: 'NEEDS_REVIEW',
    },
  },
  {
    id: 'defect-auto-math',
    title: 'Harborline Auto & Tyre Service (Math Mismatch)',
    category: 'Service Receipt · Defect Test',
    layoutStyle: 'Shop Ticket with Incorrect Sum',
    hasIntentionalDefect: true,
    defectSummary: 'Items (₹2,400.00) + GST (₹432.00) = ₹2,832.00, but printed Total reads ₹2,950.00.',
    rawText: `HARBORLINE AUTO & TYRE SERVICE
104 Anna Salai, Chennai 600002
Work Order: HAT-40219
Date: 29/11/2026

1  Synthetic Blend Engine Oil Service   1,450.00   1,450.00
1  Wheel Alignment & Balancing            600.00     600.00
2  Windshield Washer Concentrate          175.00     350.00

Subtotal:                                          2,400.00
GST (18%):                                           432.00
Total Paid:                                       ₹2,950.00`,
    groundTruth: {
      vendor: 'Harborline Auto & Tyre Service',
      invoice_number: 'HAT-40219',
      date: '2026-11-29',
      currency: 'INR',
      line_items: [
        { description: 'Synthetic Blend Engine Oil Service', quantity: 1, unit_price: 1450.00, amount: 1450.00 },
        { description: 'Wheel Alignment & Balancing', quantity: 1, unit_price: 600.00, amount: 600.00 },
        { description: 'Windshield Washer Concentrate', quantity: 2, unit_price: 175.00, amount: 350.00 },
      ],
      subtotal: 2400.00,
      tax: 432.00,
      total: 2950.00,
      expectedStatus: 'NEEDS_REVIEW',
    },
  },
  {
    id: 'defect-missing-fields',
    title: 'RapidDrop Local Courier (Missing Fields)',
    category: 'Courier Slip · Defect Test',
    layoutStyle: 'Incomplete Dispatch Receipt',
    hasIntentionalDefect: true,
    defectSummary: 'Missing invoice number and unparsed/missing calendar date.',
    rawText: `RAPIDDROP LOCAL COURIER
Downtown Dispatch Slip
Invoice No: [UNASSIGNED]
Date: Pending Billing Cycle

1  Same-Day Intra-City Document Rush     350.00     350.00
1  After-Hours Waiting Time (15 min)     150.00     150.00

Subtotal:                                          500.00
GST (18%):                                          90.00
Total:                                            ₹590.00`,
    groundTruth: {
      vendor: 'RapidDrop Local Courier',
      invoice_number: '',
      date: '',
      currency: 'INR',
      line_items: [
        { description: 'Same-Day Intra-City Document Rush', quantity: 1, unit_price: 350.00, amount: 350.00 },
        { description: 'After-Hours Waiting Time (15 min)', quantity: 1, unit_price: 150.00, amount: 150.00 },
      ],
      subtotal: 500.00,
      tax: 90.00,
      total: 590.00,
      expectedStatus: 'NEEDS_REVIEW',
    },
  },
];
