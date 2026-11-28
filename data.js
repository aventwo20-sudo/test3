// Koordinat kota (lat, lng)
const CITIES = {
  Jakarta:[-6.2088,106.8456], Bogor:[-6.5950,106.8166], Sukabumi:[-6.9277,106.9300],
  Bandung:[-6.9175,107.6191], Tasikmalaya:[-7.3274,108.2207], Cirebon:[-6.7063,108.5570],
  Tegal:[-6.8694,109.1402], Pekalongan:[-6.8886,109.6753], Purwokerto:[-7.4242,109.2396],
  Semarang:[-6.9667,110.4167], Magelang:[-7.4797,110.2177], Yogyakarta:[-7.7956,110.3695],
  Solo:[-7.5755,110.8243], Madiun:[-7.6298,111.5239], Kediri:[-7.8480,112.0178],
  Surabaya:[-7.2575,112.7521], Malang:[-7.9666,112.6326], Probolinggo:[-7.7543,113.2159],
  Jember:[-8.1845,113.6681], Banyuwangi:[-8.2192,114.3691]
};

// [kota A, kota B, jarak CSV (km), jarak dipakai (km), catatan penyesuaian]
const EDGES = [
 ["Jakarta","Bandung",168,168],["Bandung","Cirebon",128,128],["Bandung","Yogyakarta",391,391],
 ["Cirebon","Semarang",234,234],["Yogyakarta","Semarang",119,119],["Yogyakarta","Solo",65,65],
 ["Solo","Semarang",92,92],["Semarang","Surabaya",308,308],["Solo","Malang",264,264],
 ["Malang","Surabaya",89,89],["Jakarta","Bogor",59,59],
 ["Bogor","Bandung",266,135,"Jalan via Puncak–Cianjur sekitar 130–140 km, bukan 266"],
 ["Jakarta","Cirebon",243,243],["Cirebon","Yogyakarta",309,309],["Cirebon","Tegal",70,70],
 ["Tegal","Semarang",157,157],["Yogyakarta","Purwokerto",166,166],["Solo","Madiun",113,113],
 ["Madiun","Surabaya",165,165],["Madiun","Kediri",94,94],["Kediri","Malang",105,105],
 ["Bandung","Tasikmalaya",110,110],["Bogor","Sukabumi",60,60],["Tegal","Pekalongan",66,66],
 ["Pekalongan","Semarang",92,92],["Yogyakarta","Magelang",44,44],["Magelang","Semarang",84,84],
 ["Surabaya","Probolinggo",107,107],["Probolinggo","Jember",96,96],
 ["Jember","Banyuwangi",103,120,"Jalan via Kalibaru sekitar 115–125 km"],
 ["Sukabumi","Bandung",94,110,"Jalan via Cianjur sekitar 105–115 km"],
 ["Tasikmalaya","Purwokerto",142,142],["Banyuwangi","Malang",305,305],["Solo","Magelang",84,84],
 ["Banyuwangi","Probolinggo",198,198]
];
