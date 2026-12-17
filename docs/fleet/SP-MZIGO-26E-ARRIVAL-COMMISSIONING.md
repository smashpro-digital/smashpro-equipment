# SP-MZIGO-26E arrival and commissioning form

**Status on December 16, 2026: customs cleared in Savannah; delivery by ABF Freight scheduled for Friday afternoon, December 18, 2026.** The machine has not been received. Every result below is empty on purpose. Fill in a line only when the check was made, with the date, the person and a photo or document.

This file is public. Keep addresses, shipment references, carrier contacts and phone numbers in private records.

## 1. Before accepting a delivery appointment

| Needed | Why | Result |
|---|---|---|
| Packed gross weight and outer crate size, from the packing list or carrier | The 320 kg on the plate is the vehicle only, not the crate | |
| Truck type and unloading method | "Door-to-door" does not say who unloads | |
| Rated capacity of the unloading equipment, and its operator | Must exceed the packed gross weight at the reach needed | |
| Firm, level place for the crate | | |
| Discharge or arrival record for this cargo | Required before U.S. Arrival is marked complete | SmashPro-confirmed 2026-12-15 (record private) |
| Customs release | Separate from arrival | Cleared, SmashPro-confirmed 2026-12-15 (record private) |
| Delivery appointment | Sets when the unloading plan must be ready | ABF Freight, Friday afternoon 2026-12-18; owner-confirmed, corroborated by Mothership email 2026-12-16 (record private). No exact hour |

**Owner decision if SmashPro must unload:** hire a qualified unloading service, or use equipment with a documented rating for this weight. Decide this before accepting the appointment.

## 2. Receiving

| Check | Result | Date, person, evidence |
|---|---|---|
| Photograph all sides of the crate before opening | | |
| Note damage on the carrier's paper before signing | | |
| Photograph the machine on its skid before moving it | | |
| Compare the contents with the October 6 packing photographs: controller and batteries, two chargers and cords, tool case, spare wheel, metal joint or shaft part, labeled bottle, paperwork, two closed boxes | | |
| Identify the labeled bottle before use | | |

## 3. Identity

| Check | Expected | Result |
|---|---|---|
| Manufacturer plate | K600, 750 kg rated load, 320 kg, 2026; serial as recorded in the passport | |
| Fleet number and QR panel | SP-MZIGO-26E; the code opens its passport | |
| Finish and revisions | Green body, black wheels, black battery boxes, tie-down anchors | |

## 4. Commissioning, without a load

| Check | Result | Date, person, evidence |
|---|---|---|
| Manufacturer instructions for charging, operation and emergency stop are on hand | | |
| Battery boxes, cables and connectors: damage, loose parts, moisture | | |
| Charger label matches the supply voltage; first charge supervised | | |
| Wheel nuts, tires, frame and dump-bed hinges | | |
| Hydraulic hoses, fluid level and leaks | | |
| Emergency stop stops all movement | | |
| Machine stops when the remote loses signal or is switched off | | |
| Forward, reverse, steering and braking at low speed | | |
| Empty dump bed raises, holds and lowers | | |
| Work lights | | |
| Hour meter, if fitted: first reading | | |

## 5. Before any loaded test

- [ ] The manufacturer explains the two load values: 750 kg on the plate, 500 kg in the earlier supplier information. **Until then, use the lower value as the limit**
- [ ] All checks in section 4 passed
- [ ] Slope, braking and tipping limits are documented
- [ ] Insurance covers the machine

## 6. Passport updates

| When | Change |
|---|---|
| Discharge or arrival record for this cargo, or physical receipt | U.S. Arrival complete |
| Customs release document | Customs complete |
| Signed delivery and photographs | Delivery complete |
| Section 4 complete and approved by the owner | Commissioning complete |
| Documented loaded work | Field Validation |

The stages are in `src/data/mzigoPassport.ts`. Rental stays unannounced until the owner decides.
