# WAYGO Destination Expenses — Research Notes

**Dataset:** `backend/datasets/expenses/destination_expenses.csv`  
**Research date / `last_verified`:** 2026-11-26  
**Currency:** INR, per person per day  
**Primary source:** [Budget Your Trip](https://www.budgetyourtrip.com/)

**Phase 2 (2026-11-26):** 119 previously blank destinations were filled using hierarchical component medians; see §7. All 212 destinations now have complete estimates.

## 1. Scope and normalization

The source list is `backend/datasets/attractions/places.csv` (325 attraction rows, 214 unique `(State, City)` pairs). Destination = `City`, state = `State`. After normalization there are **212 unique destinations** in **33 state/UT labels**.

Normalization applied only to the expense dataset (source CSV untouched):

| Change | Reason |
|---|---|
| `Bangalore` → `Bengaluru` | Same city, two spellings in source |
| `dalhousie` → `Dalhousie` | Case inconsistency |
| `Maharastra` → `Maharashtra` | Misspelling |
| `Porbandar` state `Uttar Pradesh` → `Gujarat` | Kirti Mandir is in Porbandar, Gujarat |
| `Amravati` → `Amaravati`, Andhra Pradesh | Amaravathi Temple is in Amaravati, AP |
| `Chandigarh` state `Punjab` → `Chandigarh` (UT) | Rock Garden is in Chandigarh UT |
| `Delhi` and `New Delhi` kept separate | Distinct source labels; both use the Delhi city page |

All other names and Unicode (e.g. `Dzükou Valley`) are preserved.

## 2. Cost model

| Component | Definition |
|---|---|
| Accommodation | Per-person share of a double room (Budget Your Trip reports "1 person in double occupancy") |
| Food | Daily meals, water and tea |
| Local transport | Auto/metro/bus/local taxi inside the destination; excludes inter-city travel |
| Activities | Entry fees, sightseeing and one main activity per day; excludes shopping/alcohol |
| Daily total | **Computed as the sum of the four components** (not Budget Your Trip's headline figure, which is a separate blended average) |

Shared-accommodation assumption: accommodation is a per-person share of a double room. A solo traveler paying for a whole double room would roughly double that component.

## 3. Source coverage and confidence

Budget Your Trip city pages were found for **29 destinations** (28 unique pages; `New Delhi` uses the `Delhi` page). Every page parsed with all four categories.

| Confidence | Rule | Count |
|---|---|---|
| High | City-specific page with ≥100 recorded expenses | 12 |
| Medium | City-specific page with undisclosed or <100 records | 17 |
| Low | Accepted state-level proxy | 64 |
| Low | No defensible estimate (blank) | 119 |

### City-specific destinations

| Destination | State | Records | Confidence |
|---|---|---|---|
| Agra | Uttar Pradesh | n/d | Medium |
| Amritsar | Punjab | n/d | Medium |
| Bengaluru | Karnataka | 230 | High |
| Bikaner | Rajasthan | n/d | Medium |
| Bodh Gaya | Bihar | n/d | Medium |
| Chandigarh | Chandigarh | n/d | Medium |
| Chennai | Tamil Nadu | n/d | Medium |
| Darjeeling | West Bengal | n/d | Medium |
| Delhi | Delhi | 500 | High |
| Goa | Goa | 440 | High |
| Haridwar | Uttarakhand | n/d | Medium |
| Hyderabad | Telangana | n/d | Medium |
| Jaipur | Rajasthan | 260 | High |
| Jaisalmer | Rajasthan | 230 | High |
| Jodhpur | Rajasthan | n/d | Medium |
| Kochi | Kerala | 310 | High |
| Kolkata | West Bengal | n/d | Medium |
| Leh | Ladakh | n/d | Medium |
| Lucknow | Uttar Pradesh | n/d | Medium |
| Mumbai | Maharashtra | 350 | High |
| Munnar | Kerala | n/d | Medium |
| Mysore | Karnataka | 260 | High |
| New Delhi | Delhi | 500 | High |
| Puducherry | Puducherry | 230 | High |
| Pune | Maharashtra | n/d | Medium |
| Pushkar | Rajasthan | n/d | Medium |
| Srinagar | Jammu and Kashmir | n/d | Medium |
| Udaipur | Rajasthan | 290 | High |
| Varanasi | Uttar Pradesh | 280 | High |

### State-level proxies (Low confidence)

A state page is used only when the destination has no city page **and** the state page passes the plausibility filter below. Its slug and URL are the state page.

| State | Budget | Mid-range | Luxury |
|---|---|---|---|
| Himachal Pradesh | 1334 | 3152 | 6694 |
| Karnataka | 805 | 2930 | 12539 |
| Kerala | 1376 | 3523 | 9129 |
| Maharashtra | 2054 | 5442 | 15164 |
| Puducherry | 1718 | 4325 | 10802 |
| Uttar Pradesh | 1834 | 4664 | 11905 |

Destinations using a proxy:

Ajanta (Maharashtra), Alappuzha (Kerala), Alibaug (Maharashtra), Aligarh (Uttar Pradesh), Allahabad (Uttar Pradesh), Aurangabad (Maharashtra), Auroville (Puducherry), Ayodhya (Uttar Pradesh), Badami (Karnataka), Bandipur (Karnataka), Barot (Himachal Pradesh), Bekal (Kerala), Bijapur (Karnataka), Bir Billing (Himachal Pradesh), Chamba (Himachal Pradesh), Chikmagalur (Karnataka), Coorg (Karnataka), Dalhousie (Himachal Pradesh), Fatehpur Sikri (Uttar Pradesh), Gokarna (Karnataka), Greater Noida (Uttar Pradesh), Halebidu (Karnataka), Hampi (Karnataka), Jhansi (Uttar Pradesh), Kangra (Himachal Pradesh), Kannur (Kerala), Kanpur (Uttar Pradesh), Kinnaur (Himachal Pradesh), Kolhapur (Maharashtra), Kovalam (Kerala), Kozhikode (Kerala), Kufri (Himachal Pradesh), Kullu (Himachal Pradesh), Kumarakom (Kerala), Lonavala (Maharashtra), Manali (Himachal Pradesh), Mandi (Himachal Pradesh), Mangalore (Karnataka), Manikaran (Himachal Pradesh), Matheran (Maharashtra), Mathura (Uttar Pradesh), McLeod Ganj (Himachal Pradesh), Meerut (Uttar Pradesh), Murudeshwar (Karnataka), Nagpur (Maharashtra), Narkanda (Himachal Pradesh), Nashik (Maharashtra), Nelliyampathy (Kerala), Noida (Uttar Pradesh), Palampur (Himachal Pradesh), Ratnagiri (Maharashtra), Sarnath (Uttar Pradesh), Satara (Maharashtra), Shimla (Himachal Pradesh), Shirdi (Maharashtra), Shivamogga (Karnataka), Shoja (Himachal Pradesh), Spiti Valley (Himachal Pradesh), Tarkarli (Maharashtra), Thekkady (Kerala), Thiruvananthapuram (Kerala), Varkala (Kerala), Vrindavan (Uttar Pradesh), Wayanad (Kerala)


### Rejected state pages

Filter caps: budget ≤ 3660, mid-range ≤ 9630, luxury ≤ 31773 INR/day (country benchmark 1,464 / 3,852 / 10,591). Pages above any cap are treated as unreliable and not used.

| State | Budget | Mid-range | Luxury |
|---|---|---|---|
| Gujarat | 3074 | 12137 | 55773 |
| Jammu and Kashmir | 4865 | 18423 | 81771 |
| Madhya Pradesh | 47453 | 146229 | 520154 |
| Odisha | 26780 | 124242 | 639227 |
| Rajasthan | 6946 | 29285 | 141415 |
| Tamil Nadu | 8978 | 33499 | 146751 |

### States with no usable state page

Andaman and Nicobar Islands, Andhra Pradesh, Arunachal Pradesh, Assam, Bihar, Chhattisgarh, Daman and Diu, Haryana, Jharkhand, Ladakh, Meghalaya, Nagaland, Sikkim, Telangana, Tripura, Uttarakhand, West Bengal

Destinations in these states without a city page are left blank rather than estimated.

State pages that passed the filter but were not needed because every destination in that state already has a city page: Chandigarh, Delhi, Goa, Punjab.

## 4. Destinations that required estimation

**119 destinations** initially had all cost fields blank because neither a city page nor a plausible state proxy existed. They were subsequently filled with hierarchical median estimates (see §7); the table below records which destinations required estimation. They remain in the dataset so it covers every destination in `places.csv`.

| Destination | State |
|---|---|
| Agartala | Tripura |
| Ahmedabad | Gujarat |
| Ajmer | Rajasthan |
| Almora | Uttarakhand |
| Amaravati | Andhra Pradesh |
| Amarkantak | Madhya Pradesh |
| Anantapur | Andhra Pradesh |
| Anantnag | Jammu and Kashmir |
| Auli | Uttarakhand |
| Badrinath | Uttarakhand |
| Balasore | Odisha |
| Bandhavgarh | Madhya Pradesh |
| Baratang Island | Andaman and Nicobar Islands |
| Bastar | Chhattisgarh |
| Berhampur | Odisha |
| Bhimbetka | Madhya Pradesh |
| Bhopal | Madhya Pradesh |
| Bhubaneswar | Odisha |
| Bhuj | Gujarat |
| Bolpur | West Bengal |
| Cherrapunji | Meghalaya |
| Chidambaram | Tamil Nadu |
| Chilika | Odisha |
| Chitrakoot | Madhya Pradesh |
| Chittorgarh | Rajasthan |
| Chopta | Uttarakhand |
| Coimbatore | Tamil Nadu |
| Cooch Behar | West Bengal |
| Cuttack | Odisha |
| Dehradun | Uttarakhand |
| Deoghar | Jharkhand |
| Digha | West Bengal |
| Diskit | Ladakh |
| Diu | Daman and Diu |
| Dras | Ladakh |
| Dumboor | Tripura |
| Dwarka | Gujarat |
| Dzükou Valley | Nagaland |
| Gandhinagar | Gujarat |
| Gangtok | Sikkim |
| Guntur | Andhra Pradesh |
| Gurugram | Haryana |
| Guwahati | Assam |
| Gwalior | Madhya Pradesh |
| Hajo | Assam |
| Havelock Island | Andaman and Nicobar Islands |
| Hemis | Ladakh |
| Hooghly | West Bengal |
| Indore | Madhya Pradesh |
| Jabalpur | Madhya Pradesh |
| Jalpaiguri | West Bengal |
| Jammu | Jammu and Kashmir |
| Jim Corbett | Uttarakhand |
| Joshimath | Uttarakhand |
| Junagadh | Gujarat |
| Kadapa | Andhra Pradesh |
| Kanha | Madhya Pradesh |
| Kanyakumari | Tamil Nadu |
| Kargil | Ladakh |
| Kaziranga | Assam |
| Kedarnath | Uttarakhand |
| Kendujhar | Odisha |
| Keonjhar | Odisha |
| Kevadia | Gujarat |
| Khajuraho | Madhya Pradesh |
| Kishtwar | Jammu and Kashmir |
| Kodaikanal | Tamil Nadu |
| Konark | Odisha |
| Kurnool | Andhra Pradesh |
| Madurai | Tamil Nadu |
| Mahabalipuram | Tamil Nadu |
| Majuli | Assam |
| Manas | Assam |
| Mandu | Madhya Pradesh |
| Mount Abu | Rajasthan |
| Murshidabad | West Bengal |
| Mussoorie | Uttarakhand |
| Nainital | Uttarakhand |
| Namchi | Sikkim |
| Neil Island | Andaman and Nicobar Islands |
| Nubra Valley | Ladakh |
| Ooty | Tamil Nadu |
| Orchha | Madhya Pradesh |
| Pachmarhi | Madhya Pradesh |
| Pahalgam | Jammu and Kashmir |
| Patna | Bihar |
| Pelling | Sikkim |
| Porbandar | Gujarat |
| Port Blair | Andaman and Nicobar Islands |
| Puri | Odisha |
| Purulia | West Bengal |
| Puttaparthi | Andhra Pradesh |
| Rajahmundry | Andhra Pradesh |
| Rameswaram | Tamil Nadu |
| Ranchi | Jharkhand |
| Ranikhet | Uttarakhand |
| Rann of Kutch | Gujarat |
| Ravangla | Sikkim |
| Rishikesh | Uttarakhand |
| Rourkela | Odisha |
| Sambalpur | Odisha |
| Sawai Madhopur | Rajasthan |
| Siliguri | West Bengal |
| Sivasagar | Assam |
| Somnath | Gujarat |
| Srisailam | Andhra Pradesh |
| Sundarbans | West Bengal |
| Tawang | Arunachal Pradesh |
| Thanjavur | Tamil Nadu |
| Tirunelveli | Tamil Nadu |
| Udhampur | Jammu and Kashmir |
| Ujjain | Madhya Pradesh |
| Unakoti | Tripura |
| Uttarkashi | Uttarakhand |
| Vadodara | Gujarat |
| Vijayawada | Andhra Pradesh |
| Visakhapatnam | Andhra Pradesh |
| Vizianagaram | Andhra Pradesh |
| Yercaud | Tamil Nadu |

## 5. Limitations

- Budget Your Trip is crowd-sourced spending data, not an official statistic. Figures are averages and vary by season, room type and travel style.
- Category rows are converted by Budget Your Trip from USD; rupee values can move with exchange rates. They are used as published.
- State-level proxies are regional averages applied to individual destinations; they are deliberately marked Low confidence.
- Rejected state pages (e.g. Madhya Pradesh, Odisha, Rajasthan) contain values many times the national benchmark and were not used.
- GoRoam Trip Cost Index returned HTTP 402 during research and was not used or cited.
- No cost is invented: unsupported destinations are blank with an empty `source_url`.

## 6. Validation

- Rows: 212 (expected 212)
- Unique `(destination, state)` pairs: confirmed
- Cost columns numeric or blank: confirmed
- Daily total = sum of four components (±₹10): confirmed
- `currency` = INR and `last_verified` = 2026-11-26 on every row: confirmed
- `source_url` present whenever any cost is present: confirmed
- Validation errors: 0 (Phase 1)
- Phase 2 final validation: see §7.8

## 7. Hierarchical estimation of previously blank destinations (2026-11-26)

### 7.1 Method

The 119 destinations left blank in Phase 1 were filled with component-wise hierarchical medians. Only the **29 city-specific researched estimates** (the High/Medium rows) were used as donors. The 64 state-proxy rows were deliberately excluded, so a regional proxy is never reused as if it were an independent observation. For each tier (Budget, Mid-range, Luxury) and each component (accommodation, food, local transport, activities), the median was taken across donor destinations. For an even number of donors the median is the mean of the two middle values. Each component was then rounded half-up to the nearest ₹10, and each daily total was recomputed as the sum of the four rounded components. All figures remain INR per person per day.

### 7.2 Fallback rules and counts

| Level | Rule | Donor basis | Destinations |
|---|---|---|---|
| 1 | ≥3 distinct city-specific donors in the same state | State median | 4 |
| 2 | State rule fails; ≥3 distinct city-specific donors in the same zone | Zone median | 93 |
| 3 | State and zone rules fail | Median of all 29 city-specific donors | 22 |

- **Level 1** was used only for Rajasthan (6 donors), covering 4 destinations.
- **Level 2** used four zones that passed the ≥3-donor rule: Central (3), Eastern (3), Northern (13), Southern (8). Western (2) and North Eastern (0) failed and fell through to Level 3.
- **Level 3** covers the 10 Western-zone destinations (Daman and Diu plus 9 Gujarat destinations) and the 12 North Eastern destinations.
- The national benchmark (1,464 / 3,852 / 10,591 INR/day) was **not** needed because all component medians were available; it remains a documented fallback only.

### 7.3 Donor destinations and donor sets

| Set | Basis | n | Donor destinations |
|---|---|---|---|
| S1 | Rajasthan state | 6 | Bikaner, Jaipur, Jaisalmer, Jodhpur, Pushkar, Udaipur |
| S2 | Central zone | 3 | Agra, Lucknow, Varanasi |
| S3 | Eastern zone | 3 | Bodh Gaya, Darjeeling, Kolkata |
| S4 | Northern zone | 13 | Amritsar, Bikaner, Chandigarh, Delhi, Haridwar, Jaipur, Jaisalmer, Jodhpur, Leh, New Delhi, Pushkar, Srinagar, Udaipur |
| S5 | Southern zone | 8 | Bengaluru, Chennai, Goa, Hyderabad, Kochi, Munnar, Mysore, Puducherry |
| S6 | National | 29 | Agra, Amritsar, Bengaluru, Bikaner, Bodh Gaya, Chandigarh, Chennai, Darjeeling, Delhi, Goa, Haridwar, Hyderabad, Jaipur, Jaisalmer, Jodhpur, Kochi, Kolkata, Leh, Lucknow, Mumbai, Munnar, Mysore, New Delhi, Puducherry, Pune, Pushkar, Srinagar, Udaipur, Varanasi |

> `Delhi` and `New Delhi` are distinct destinations but share the same Budget Your Trip page (`/india/delhi`) and therefore contribute identical values. They are counted as two destinations because both are original researched rows; this is a known duplication in the Northern and national medians.

### 7.4 Medians used

| Set | Basis | n | Tier | Accommodation | Food | Transport | Activities | Daily total |
|---|---|---|---|---|---|---|---|---|
| S1 | Rajasthan state | 6 | budget | 460 | 700 | 220 | 330 | 1710 |
| S1 | Rajasthan state | 6 | midrange | 1170 | 1740 | 570 | 840 | 4320 |
| S1 | Rajasthan state | 6 | luxury | 2930 | 3980 | 1510 | 2060 | 10480 |
| S2 | Central zone | 3 | budget | 560 | 920 | 340 | 530 | 2350 |
| S2 | Central zone | 3 | midrange | 1360 | 2260 | 860 | 1210 | 5690 |
| S2 | Central zone | 3 | luxury | 3160 | 4690 | 2050 | 2570 | 12470 |
| S3 | Eastern zone | 3 | budget | 610 | 890 | 270 | 410 | 2180 |
| S3 | Eastern zone | 3 | midrange | 1390 | 2050 | 630 | 1010 | 5080 |
| S3 | Eastern zone | 3 | luxury | 2670 | 4220 | 1320 | 2390 | 10600 |
| S4 | Northern zone | 13 | budget | 550 | 680 | 220 | 420 | 1870 |
| S4 | Northern zone | 13 | midrange | 1310 | 1710 | 550 | 1030 | 4600 |
| S4 | Northern zone | 13 | luxury | 3010 | 4290 | 1260 | 2290 | 10850 |
| S5 | Southern zone | 8 | budget | 520 | 640 | 210 | 350 | 1720 |
| S5 | Southern zone | 8 | midrange | 1290 | 1640 | 570 | 920 | 4420 |
| S5 | Southern zone | 8 | luxury | 3020 | 4100 | 1700 | 2480 | 11300 |
| S6 | National | 29 | budget | 560 | 720 | 230 | 400 | 1910 |
| S6 | National | 29 | midrange | 1330 | 1820 | 610 | 990 | 4750 |
| S6 | National | 29 | luxury | 3090 | 4220 | 1350 | 2390 | 11050 |

### 7.5 Destination-wise generated estimates

| Destination | State | Zone | Level | Donor set | Budget | Mid-range | Luxury |
|---|---|---|---|---|---|---|---|
| Baratang Island | Andaman and Nicobar Islands | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Havelock Island | Andaman and Nicobar Islands | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Neil Island | Andaman and Nicobar Islands | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Port Blair | Andaman and Nicobar Islands | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Amaravati | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Anantapur | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Guntur | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Kadapa | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Kurnool | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Puttaparthi | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Rajahmundry | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Srisailam | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Vijayawada | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Visakhapatnam | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Vizianagaram | Andhra Pradesh | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Tawang | Arunachal Pradesh | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Guwahati | Assam | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Hajo | Assam | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Kaziranga | Assam | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Majuli | Assam | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Manas | Assam | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Sivasagar | Assam | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Patna | Bihar | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Bastar | Chhattisgarh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Diu | Daman and Diu | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Ahmedabad | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Bhuj | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Dwarka | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Gandhinagar | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Junagadh | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Kevadia | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Porbandar | Gujarat | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Rann of Kutch | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Somnath | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Vadodara | Gujarat | Western | 3 | S6 | 1910 | 4750 | 11050 |
| Gurugram | Haryana | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Anantnag | Jammu and Kashmir | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Jammu | Jammu and Kashmir | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Kishtwar | Jammu and Kashmir | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Pahalgam | Jammu and Kashmir | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Udhampur | Jammu and Kashmir | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Deoghar | Jharkhand | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Ranchi | Jharkhand | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Diskit | Ladakh | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Dras | Ladakh | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Hemis | Ladakh | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Kargil | Ladakh | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Nubra Valley | Ladakh | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Amarkantak | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Bandhavgarh | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Bhimbetka | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Bhopal | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Chitrakoot | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Gwalior | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Indore | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Jabalpur | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Kanha | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Khajuraho | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Mandu | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Orchha | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Pachmarhi | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Ujjain | Madhya Pradesh | Central | 2 | S2 | 2350 | 5690 | 12470 |
| Cherrapunji | Meghalaya | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Dzükou Valley | Nagaland | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Balasore | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Berhampur | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Bhubaneswar | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Chilika | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Cuttack | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Kendujhar | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Keonjhar | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Konark | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Puri | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Rourkela | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Sambalpur | Odisha | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Ajmer | Rajasthan | Northern | 1 | S1 | 1710 | 4320 | 10480 |
| Chittorgarh | Rajasthan | Northern | 1 | S1 | 1710 | 4320 | 10480 |
| Mount Abu | Rajasthan | Northern | 1 | S1 | 1710 | 4320 | 10480 |
| Sawai Madhopur | Rajasthan | Northern | 1 | S1 | 1710 | 4320 | 10480 |
| Gangtok | Sikkim | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Namchi | Sikkim | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Pelling | Sikkim | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Ravangla | Sikkim | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Chidambaram | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Coimbatore | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Kanyakumari | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Kodaikanal | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Madurai | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Mahabalipuram | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Ooty | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Rameswaram | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Thanjavur | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Tirunelveli | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Yercaud | Tamil Nadu | Southern | 2 | S5 | 1720 | 4420 | 11300 |
| Agartala | Tripura | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Dumboor | Tripura | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Unakoti | Tripura | North Eastern | 3 | S6 | 1910 | 4750 | 11050 |
| Almora | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Auli | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Badrinath | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Chopta | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Dehradun | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Jim Corbett | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Joshimath | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Kedarnath | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Mussoorie | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Nainital | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Ranikhet | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Rishikesh | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Uttarkashi | Uttarakhand | Northern | 2 | S4 | 1870 | 4600 | 10850 |
| Bolpur | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Cooch Behar | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Digha | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Hooghly | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Jalpaiguri | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Murshidabad | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Purulia | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Siliguri | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |
| Sundarbans | West Bengal | Eastern | 2 | S3 | 2180 | 5080 | 10600 |

### 7.6 Original researched versus newly inferred

| Class | Rows | Confidence | Source |
|---|---|---|---|
| Original city-specific | 29 | 12 High, 17 Medium | Budget Your Trip city pages |
| Original state-proxy | 64 | Low | Budget Your Trip state pages (unchanged) |
| Newly inferred | 119 | Low | Hierarchical medians of the 29 city-specific rows |
| **Total** | **212** | **12 High, 17 Medium, 183 Low** | |

The 93 original rows (29 city-specific + 64 state-proxy) were not modified: every one of their 21 fields is byte-identical to the Phase 1 file.

### 7.7 Limitations

- Regional medians smooth over local price differences. Remote or island destinations (e.g. Andaman islands, Ladakh, North Eastern states) may cost more than their zone or national median.
- Zone is taken from the `Zone` column of `places.csv`, per destination. Some states span zones (Gujarat has destinations in both Central and Western), so zone is not a state-level attribute.
- `Delhi` and `New Delhi` share one underlying page and duplicate Delhi's values in the Northern and national medians.
- The 64 state-proxy rows were not used as donors, preventing circular re-use of regional averages.
- Previously rejected state pages (Gujarat, Jammu and Kashmir, Madhya Pradesh, Odisha, Rajasthan, Tamil Nadu) were not used at any stage.
- Generated rows cite the Budget Your Trip India page (`https://www.budgetyourtrip.com/india`) as the genuine benchmark source. It is **not** a destination-specific source; the actual derivation is the donor sets in §7.3.
- All generated estimates are Low confidence and are planning approximations, not official statistics.

### 7.8 Final validation

| Check | Result |
|---|---|
| Rows = 212, columns = 21 | ✅ |
| All 212 destinations complete for Budget/Mid-range/Luxury | ✅ |
| Blank cost fields remaining | 0 |
| Original 93 researched rows unchanged (all 21 fields) | ✅ |
| Negative or invalid numeric values | 0 |
| Component sums equal daily totals | ✅ 0 mismatches |
| Budget < Mid-range < Luxury (totals and every component) | ✅ |
| Generated rows have Low confidence, 2026-11-26, benchmark URL | ✅ 119/119 |
| `places.csv` SHA-256 unchanged | ✅ `6A50ECC038AE3BEC81965D0127C0CA79D7C0109CDB1D7CA6F293491D32B8FE5D` |
