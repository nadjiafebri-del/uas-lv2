function showPage(pageId) {
  const sections = document.querySelectorAll("main section");
  sections.forEach((section) => {
    section.classList.remove("active");
  });

  const buttons = document.querySelectorAll("nav button");
  buttons.forEach((btn) => {
    btn.classList.remove("active");
  });

  const targetSection = document.getElementById(pageId);
  if (targetSection) {
    targetSection.classList.add("active");
  }

  const activeButton = document.getElementById(`nav-${pageId}`);
  if (activeButton) {
    activeButton.classList.add("active");
  }
}

function printResult() {
  window.print();
}

/**
 * LOGIKA ZAKAT DARI USER CODE
 * Diadaptasi untuk script.js
 */

const HARGA_BERAS_KG = 13000; // Asumsi Fitrah
const HARGA_EMAS_GRAM = 1350000; // Updated to market price from previous code, or use User's 2321000? User code said 2.321.000. Let's stick to the User code logic strictly as requested.
// Wait, user code: "Harga Emas: Rp 2.321.000 /gram". I will use the user's constants.
const USER_HARGA_EMAS_GRAM = 2321000;
const USER_HARGA_PERAK_GRAM = 20000;
const USER_HARGA_GABAH_KG = 6000;

const NISAB_EMAS_GRAM = 85;
const NISAB_PERAK_GRAM = 595;
const NISAB_PERTANIAN_KG = 653;

const NISAB_MAAL_RUPIAH = NISAB_EMAS_GRAM * USER_HARGA_EMAS_GRAM; // Rp 197.285.000
const NISAB_PENGHASILAN_BULANAN = Math.round(NISAB_MAAL_RUPIAH / 12); // Rp 16.440.417

let globalTotalZakatRp = 0;
let globalTotalBerasKg = 0;

const dalilData = {
  Fakir:
    "Orang yang tidak memiliki harta atau pekerjaan untuk memenuhi kebutuhan dasarnya.",
  Miskin:
    "Orang yang memiliki harta/pekerjaan, namun tidak cukup untuk memenuhi kebutuhan dasarnya.",
  Amil: "Orang yang bertugas mengumpulkan dan membagikan zakat (QS. At-Taubah [9]: 60).",
  Muallaf:
    "Orang yang baru masuk Islam atau yang hatinya perlu dilunakkan untuk Islam.",
  Riqab: "Budak atau hamba sahaya yang ingin memerdekakan dirinya.",
  Gharim: "Orang yang terlilit utang (untuk kebutuhan pokok atau mendamaikan).",
  Fisabilillah:
    "Orang yang berjuang di jalan Allah (misal: dakwah, jihad, dll).",
  IbnuSabil:
    "Musafir yang kehabisan bekal dalam perjalanan yang diridhai Allah.",
};

const formatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
});

function gantiTampilanZakat() {
  // Check existence to avoid errors if page not loaded fully
  const radio = document.querySelector('input[name="jenisZakatUtama"]:checked');
  if (!radio) return;

  let pilihan = radio.value;

  let kalkulatorMal = document.getElementById("kalkulatorZakatMal");
  let kalkulatorFitrah = document.getElementById("kalkulatorZakatFitrah");
  let distribusiContainer = document.getElementById("distribusiContainer");

  if (pilihan === "mal") {
    kalkulatorMal.style.display = "block";
    kalkulatorFitrah.style.display = "none";
  } else {
    kalkulatorMal.style.display = "none";
    kalkulatorFitrah.style.display = "block";
  }

  const divRupiah = document.getElementById("totalZakatRupiah");
  const divRincian = document.getElementById("rincianZakat");
  const divFitrah = document.getElementById("totalZakatFitrah");

  if (divRupiah) divRupiah.style.display = pilihan === "mal" ? "block" : "none";
  if (divRincian)
    divRincian.style.display = pilihan === "mal" ? "block" : "none";
  if (divFitrah) divFitrah.style.display = "none";

  if (distribusiContainer) distribusiContainer.style.display = "none";
  globalTotalZakatRp = 0;
  globalTotalBerasKg = 0;
}

function hitungZakatFitrah() {
  let jiwa = parseFloat(document.getElementById("jumlahJiwa").value) || 0;
  let jenis = document.getElementById("jenisFitrah").value;
  let hasilElemen = document.getElementById("totalZakatFitrah");

  globalTotalBerasKg = 0;
  globalTotalZakatRp = 0;
  let teksHasil = "";

  if (jiwa <= 0) {
    hasilElemen.innerHTML = "Jumlah jiwa harus diisi (minimal 1).";
    hasilElemen.style.display = "block";
    document.getElementById("distribusiContainer").style.display = "none";
    return;
  }

  switch (jenis) {
    case "beras_2_5":
      globalTotalBerasKg = jiwa * 2.5;
      teksHasil = `Total Zakat: <strong>${globalTotalBerasKg.toFixed(
        1
      )} kg Beras</strong> (untuk ${jiwa} jiwa)`;
      break;
    case "beras_3_0":
      globalTotalBerasKg = jiwa * 3.0;
      teksHasil = `Total Zakat: <strong>${globalTotalBerasKg.toFixed(
        1
      )} kg Beras</strong> (untuk ${jiwa} jiwa)`;
      break;
    case "uang_2_5":
      globalTotalZakatRp = jiwa * 2.5 * HARGA_BERAS_KG;
      teksHasil = `Total Zakat: <strong>${formatter.format(
        globalTotalZakatRp
      )}</strong> (untuk ${jiwa} jiwa)`;
      break;
    case "uang_3_0":
      globalTotalZakatRp = jiwa * 3.0 * HARGA_BERAS_KG;
      teksHasil = `Total Zakat: <strong>${formatter.format(
        globalTotalZakatRp
      )}</strong> (untuk ${jiwa} jiwa)`;
      break;
    default:
      teksHasil = "Pilihan tidak dikenal.";
  }

  hasilElemen.innerHTML = teksHasil;
  hasilElemen.style.display = "block";

  document.getElementById("distribusiContainer").style.display = "block";
  updateTampilanMustahik();
}

function toggleForm(jenis) {
  let checkbox = document.getElementById("check" + jenis);
  let form = document.getElementById("form" + jenis);

  if (checkbox && form) {
    form.style.display = checkbox.checked ? "block" : "none";
  }
}

function hitungTotalZakat() {
  let totalZakat = 0;
  let rincianHTML = "";

  // Emas
  if (document.getElementById("checkEmas").checked) {
    let emas = parseFloat(document.getElementById("jumlahEmas").value) || 0;
    let haul = parseFloat(document.getElementById("lamaHaulEmas").value) || 0;

    if (emas >= NISAB_EMAS_GRAM && haul >= 1) {
      let zakatGram = emas * 0.025;
      let zakatRp = zakatGram * USER_HARGA_EMAS_GRAM;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Emas: ${formatter.format(
        zakatRp
      )}</strong> (dari ${zakatGram.toFixed(2)} gram)</li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Emas: Tidak wajib (Nisab 85gram / Haul 1 tahun tidak termasuk).</li>`;
    }
  }

  // Perak
  if (document.getElementById("checkPerak").checked) {
    let perak = parseFloat(document.getElementById("jumlahPerak").value) || 0;
    let haul = parseFloat(document.getElementById("lamaHaulPerak").value) || 0;

    if (perak >= NISAB_PERAK_GRAM && haul >= 1) {
      let zakatGram = perak * 0.025;
      let zakatRp = zakatGram * USER_HARGA_PERAK_GRAM;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Perak: ${formatter.format(
        zakatRp
      )}</strong> (dari ${zakatGram.toFixed(2)} gram)</li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Perak: Tidak wajib (Nisab 595gram / Haul 1thn tidak termasuk).</li>`;
    }
  }

  // Tabungan
  if (document.getElementById("checkTabungan").checked) {
    let tabungan =
      parseFloat(document.getElementById("jumlahTabungan").value) || 0;
    let haul =
      parseFloat(document.getElementById("lamaHaulTabungan").value) || 0;

    if (tabungan >= NISAB_MAAL_RUPIAH && haul >= 1) {
      let zakatRp = tabungan * 0.025;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Tabungan: ${formatter.format(
        zakatRp
      )}</strong></li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Tabungan: Tidak wajib (Nisab ${formatter.format(
        NISAB_MAAL_RUPIAH
      )} / Haul 1thn tidak termasuk).</li>`;
    }
  }

  // Perniagaan
  if (document.getElementById("checkPerniagaan").checked) {
    let niaga =
      parseFloat(document.getElementById("nilaiPerniagaan").value) || 0;
    let haul =
      parseFloat(document.getElementById("lamaHaulPerniagaan").value) || 0;

    if (niaga >= NISAB_MAAL_RUPIAH && haul >= 1) {
      let zakatRp = niaga * 0.025;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Perniagaan: ${formatter.format(
        zakatRp
      )}</strong></li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Perniagaan: Tidak wajib (Nisab ${formatter.format(
        NISAB_MAAL_RUPIAH
      )} / Haul 1thn tidak termasuk).</li>`;
    }
  }

  // Pertanian
  if (document.getElementById("checkPertanian").checked) {
    let panen = parseFloat(document.getElementById("jumlahPanen").value) || 0;
    let irigasi = document.getElementById("jenisIrigasi").value;

    if (panen >= NISAB_PERTANIAN_KG) {
      let kadar = irigasi === "hujan" ? 0.1 : 0.05;
      let zakatKg = panen * kadar;
      let zakatRp = zakatKg * USER_HARGA_GABAH_KG;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Pertanian: ${formatter.format(
        zakatRp
      )}</strong> (dari ${zakatKg.toFixed(1)} kg gabah)</li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Pertanian: Tidak wajib (Nisab 653 kilogram tidak termasuk).</li>`;
    }
  }

  // Penghasilan
  if (document.getElementById("checkPenghasilan").checked) {
    let gaji =
      parseFloat(document.getElementById("jumlahPenghasilan").value) || 0;
    let bonus =
      parseFloat(document.getElementById("penghasilanTambahan").value) || 0;
    let totalPenghasilan = gaji + bonus;

    if (totalPenghasilan >= NISAB_PENGHASILAN_BULANAN) {
      let zakatRp = totalPenghasilan * 0.025;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Penghasilan: ${formatter.format(
        zakatRp
      )}</strong> (dari total ${formatter.format(totalPenghasilan)})</li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Penghasilan: Tidak wajib (Nisab ${formatter.format(
        NISAB_PENGHASILAN_BULANAN
      )}/bln tidak termasuk).</li>`;
    }
  }

  // Peternakan
  if (document.getElementById("checkPeternakan").checked) {
    let ternak =
      parseFloat(document.getElementById("nilaiPeternakan").value) || 0;
    let haul =
      parseFloat(document.getElementById("lamaHaulPeternakan").value) || 0;

    if (ternak >= NISAB_MAAL_RUPIAH && haul >= 1) {
      let zakatRp = ternak * 0.025;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Peternakan: ${formatter.format(
        zakatRp
      )}</strong></li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Peternakan: Tidak wajib (Nisab ${formatter.format(
        NISAB_MAAL_RUPIAH
      )} / Haul 1thn tidak termasuk).</li>`;
    }
  }

  // Pertambangan
  if (document.getElementById("checkPertambangan").checked) {
    let tambang =
      parseFloat(document.getElementById("nilaiPertambangan").value) || 0;

    if (tambang >= NISAB_MAAL_RUPIAH) {
      let zakatRp = tambang * 0.025;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Pertambangan: ${formatter.format(
        zakatRp
      )}</strong></li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Pertambangan: Tidak wajib (Nisab ${formatter.format(
        NISAB_MAAL_RUPIAH
      )} tidak termasuk).</li>`;
    }
  }

  // Rikaz
  if (document.getElementById("checkRikaz").checked) {
    let rikaz = parseFloat(document.getElementById("nilaiRikaz").value) || 0;

    if (rikaz > 0) {
      let zakatRp = rikaz * 0.2;
      totalZakat += zakatRp;
      rincianHTML += `<li><strong>Zakat Rikaz: ${formatter.format(
        zakatRp
      )}</strong> (Kadar 20%)</li>`;
    } else {
      rincianHTML += `<li class="tidak-wajib">Zakat Rikaz: Tidak ada harta temuan yang diinput.</li>`;
    }
  }

  document.getElementById(
    "totalZakatRupiah"
  ).innerHTML = `Total Zakat Anda: <strong>${formatter.format(
    totalZakat
  )}</strong>`;

  if (rincianHTML === "") {
    rincianHTML = `<li class="tidak-wajib">Anda belum memilih jenis zakat/tidak ada zakat yang wajib dibayarkan.</li>`;
  }
  document.getElementById("rincianList").innerHTML = rincianHTML;

  document.getElementById("totalZakatRupiah").style.display = "block";
  document.getElementById("rincianZakat").style.display = "block";

  globalTotalZakatRp = totalZakat;
  globalTotalBerasKg = 0;
  document.getElementById("distribusiContainer").style.display = "block";
  updateTampilanMustahik();
}

function updateTampilanMustahik() {
  const mustahikGolongan = [
    "Fakir",
    "Miskin",
    "Amil",
    "Muallaf",
    "Riqab",
    "Gharim",
    "Fisabilillah",
    "IbnuSabil",
  ];

  mustahikGolongan.forEach(function (golongan) {
    let checkbox = document.getElementById("check" + golongan);
    let dalilEl = document.getElementById("dalil" + golongan);

    if (checkbox && dalilEl) {
      if (checkbox.checked) {
        dalilEl.textContent = dalilData[golongan] || "";
        dalilEl.style.display = "block";
      } else {
        dalilEl.style.display = "none";
      }
    }
  });

  hitungDistribusi();
}

function hitungDistribusi() {
  let cek = {
    fakir: document.getElementById("checkFakir").checked,
    miskin: document.getElementById("checkMiskin").checked,
    amil: document.getElementById("checkAmil").checked,
    muallaf: document.getElementById("checkMuallaf").checked,
    riqab: document.getElementById("checkRiqab").checked,
    gharim: document.getElementById("checkGharim").checked,
    fisabilillah: document.getElementById("checkFisabilillah").checked,
    ibnuSabil: document.getElementById("checkIbnuSabil").checked,
  };

  let checkedBoxes = document.querySelectorAll(".mustahik-check:checked");
  let jumlahTerpilih = checkedBoxes.length;

  let introElemen = document.getElementById("hasilDistribusiIntro");
  let listElemen = document.getElementById("hasilDistribusiList");
  let errorElemen = document.getElementById("distribusiError");
  let listHTML = "";

  errorElemen.style.display = "none";
  errorElemen.textContent = "";
  listElemen.style.display = "none";

  if (jumlahTerpilih === 0) {
    introElemen.textContent =
      "Silakan pilih minimal satu golongan mustahik untuk dibagikan.";
    listElemen.style.display = "none";
    return;
  }

  if (cek.amil && jumlahTerpilih === 1) {
    errorElemen.textContent =
      "Distribusi tidak sesuai syariah: membagikan hasil zakat ke Amilin saja hukumnya tidak diperbolehkan.";
    errorElemen.style.display = "block";
    introElemen.textContent = "";
    return;
  }

  if (!cek.fakir && cek.fisabilillah) {
    errorElemen.textContent =
      "Distribusi tidak sesuai syariah: tidak boleh tidak memilih golongan Fakir sementara memilih Fi Sabilillah (prioritaskan fakir).";
    errorElemen.style.display = "block";
    introElemen.textContent = "";
    return;
  }

  let totalDistribusiRp = globalTotalZakatRp;
  let totalDistribusiBeras = globalTotalBerasKg;
  let porsiAmilRp = 0;
  let porsiAmilBeras = 0;
  let porsiSisaRp = 0;
  let porsiSisaBeras = 0;
  let penerimaLainCount = jumlahTerpilih;

  if (cek.amil) {
    porsiAmilRp = totalDistribusiRp * 0.125;
    porsiAmilBeras = totalDistribusiBeras * 0.125;

    totalDistribusiRp -= porsiAmilRp;
    totalDistribusiBeras -= porsiAmilBeras;
    penerimaLainCount--;
  }

  if (penerimaLainCount > 0) {
    porsiSisaRp = totalDistribusiRp / penerimaLainCount;
    porsiSisaBeras = totalDistribusiBeras / penerimaLainCount;
  }

  let unit = "";
  let introText = "";
  if (globalTotalZakatRp > 0) {
    unit = "Rp";
    introText = `Total <strong>${formatter.format(
      globalTotalZakatRp
    )}</strong> didistribusikan untuk <strong>${jumlahTerpilih}</strong> golongan:`;
  } else if (globalTotalBerasKg > 0) {
    unit = "Beras";
    introText = `Total <strong>${globalTotalBerasKg.toFixed(
      1
    )} kg Beras</strong> didistribusikan untuk <strong>${jumlahTerpilih}</strong> golongan:`;
  } else {
    introElemen.textContent =
      "Total zakat Anda Rp 0. Silakan hitung zakat terlebih dahulu.";
    listElemen.style.display = "none";
    return;
  }

  introElemen.innerHTML = introText;

  if (cek.amil) {
    let teks =
      unit === "Rp"
        ? formatter.format(porsiAmilRp)
        : `${porsiAmilBeras.toFixed(2)} kg`;
    listHTML += `<li><strong>Amil:</strong> ${teks} (Porsi 1/8)</li>`;
  }
  if (cek.fakir) {
    let teks =
      unit === "Rp"
        ? formatter.format(porsiSisaRp)
        : `${porsiSisaBeras.toFixed(2)} kg`;
    listHTML += `<li><strong>Fakir:</strong> ${teks}</li>`;
  }
  if (cek.miskin) {
    let teks =
      unit === "Rp"
        ? formatter.format(porsiSisaRp)
        : `${porsiSisaBeras.toFixed(2)} kg`;
    listHTML += `<li><strong>Miskin:</strong> ${teks}</li>`;
  }
  if (cek.muallaf) {
    let teks =
      unit === "Rp"
        ? formatter.format(porsiSisaRp)
        : `${porsiSisaBeras.toFixed(2)} kg`;
    listHTML += `<li><strong>Mu'allaf:</strong> ${teks}</li>`;
  }
  if (cek.riqab) {
    let teks =
      unit === "Rp"
        ? formatter.format(porsiSisaRp)
        : `${porsiSisaBeras.toFixed(2)} kg`;
    listHTML += `<li><strong>Riqab:</strong> ${teks}</li>`;
  }
  if (cek.gharim) {
    let teks =
      unit === "Rp"
        ? formatter.format(porsiSisaRp)
        : `${porsiSisaBeras.toFixed(2)} kg`;
    listHTML += `<li><strong>Gharim:</strong> ${teks}</li>`;
  }
  if (cek.fisabilillah) {
    let teks =
      unit === "Rp"
        ? formatter.format(porsiSisaRp)
        : `${porsiSisaBeras.toFixed(2)} kg`;
    listHTML += `<li><strong>Fi Sabilillah:</strong> ${teks}</li>`;
  }
  if (cek.ibnuSabil) {
    let teks =
      unit === "Rp"
        ? formatter.format(porsiSisaRp)
        : `${porsiSisaBeras.toFixed(2)} kg`;
    listHTML += `<li><strong>Ibnu Sabil:</strong> ${teks}</li>`;
  }

  listElemen.innerHTML = listHTML;
  listElemen.style.display = "block";
}

// Initial Call
window.addEventListener("DOMContentLoaded", () => {
  // Only call this if the calculator section is meant to be active or when it loads
  // But since defaults are checked in HTML, we can init
  gantiTampilanZakat();
});
