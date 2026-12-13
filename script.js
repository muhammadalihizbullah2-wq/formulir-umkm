// ==========================================================================
// 1. POLA REGULAR EXPRESSION & DATA HARGA MENU
// ==========================================================================
const POLA_NAMA = /^[a-zA-Z\s'.-]{3,60}$/;
const POLA_ANGKA = /\d/;
const POLA_TELEPON = /^(\+62|62|0)[0-9]{8,13}$/;
const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const HARGA_MENU = {
  "Kopi Susu Senja (1 Liter)": 75000,
  "Roti Sobek Cokelat Keju": 45000,
  "Bolu Kukus Pandan Klasik": 55000,
  "Paket Jamuan Pagi": 110000,
  "Pesanan Khusus / Pertanyaan": 0,
};

// ==========================================================================
// 2. REFERENSI ELEMEN DOM
// ==========================================================================
const rootHtml = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");

const formPemesanan = document.getElementById("order-form");
const alertBanner = document.getElementById("form-alert");
const summarySection = document.getElementById("order-summary");
const summaryContent = document.getElementById("summary-content");
const summaryOrderId = document.getElementById("summary-order-id");
const btnReset = document.getElementById("btn-reset");

const inputNama = document.getElementById("nama");
const inputTelepon = document.getElementById("telepon");
const inputEmail = document.getElementById("email");
const selectProduk = document.getElementById("produk");
const inputJumlah = document.getElementById("jumlah");
const inputPesan = document.getElementById("pesan");

const pesanCounter = document.getElementById("pesan-counter");
const estimatorTotal = document.getElementById("estimator-total");
const estimatorDetail = document.getElementById("estimator-detail");

const filterButtons = document.querySelectorAll(".tab-btn");
const catalogItems = document.querySelectorAll(".catalog-item");

// ==========================================================================
// 3. FUNGSI BANTU REUSABLE
// ==========================================================================
function cekTidakKosong(nilai) {
  return nilai.trim().length > 0;
}

function cekPola(nilai, regex) {
  return regex.test(nilai.trim());
}

function formatRupiah(nominal) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}

/**
 * Memperbarui tampilan status valid/tidak valid pada kolom input dan elemen error.
 */
function setStatusKolom(elemenInput, idError, pesanError) {
  const elemenError = document.getElementById(idError);

  if (pesanError) {
    elemenInput.classList.add("is-invalid");
    elemenInput.classList.remove("is-valid");
    elemenInput.setAttribute("aria-invalid", "true");
    elemenError.textContent = pesanError;
    return false;
  }

  elemenInput.classList.remove("is-invalid");
  elemenInput.classList.add("is-valid");
  elemenInput.setAttribute("aria-invalid", "false");
  elemenError.textContent = "";
  return true;
}

function tampilkanBanner(tipe, pesan) {
  alertBanner.hidden = false;
  alertBanner.textContent = pesan;
  alertBanner.className = "form-alert";

  if (tipe === "error") {
    alertBanner.classList.add("is-error");
  } else {
    alertBanner.classList.add("is-success");
  }
}

function sembunyikanBanner() {
  alertBanner.hidden = true;
  alertBanner.textContent = "";
  alertBanner.className = "form-alert";
}

// ==========================================================================
// 4. FUNGSI VALIDASI PER KOLOM
// ==========================================================================
function validasiNama() {
  const nilai = inputNama.value.trim();

  if (!cekTidakKosong(nilai)) {
    return setStatusKolom(
      inputNama,
      "error-nama",
      "Nama lengkap wajib diisi. [Fungsi: validasiNama() → cekTidakKosong()]"
    );
  }
  if (cekPola(nilai, POLA_ANGKA)) {
    return setStatusKolom(
      inputNama,
      "error-nama",
      "Nama tidak boleh mengandung angka. [Fungsi: validasiNama() → cekPola(nilai, POLA_ANGKA)]"
    );
  }
  if (nilai.length < 3) {
    return setStatusKolom(
      inputNama,
      "error-nama",
      "Nama minimal terdiri dari 3 karakter. [Fungsi: validasiNama() → kondisi panjang < 3]"
    );
  }
  if (!cekPola(nilai, POLA_NAMA)) {
    return setStatusKolom(
      inputNama,
      "error-nama",
      "Nama hanya boleh memuat huruf, spasi, titik, apostrof, atau tanda hubung. [Fungsi: validasiNama() → cekPola(nilai, POLA_NAMA)]"
    );
  }
  return setStatusKolom(inputNama, "error-nama", "");
}

function validasiTelepon() {
  const nilaiAsli = inputTelepon.value.trim();
  const nilaiBersih = nilaiAsli.replace(/[\s-]/g, "");

  if (!cekTidakKosong(nilaiAsli)) {
    return setStatusKolom(
      inputTelepon,
      "error-telepon",
      "Nomor telepon atau WhatsApp wajib diisi. [Fungsi: validasiTelepon() → cekTidakKosong()]"
    );
  }
  if (!cekPola(nilaiBersih, POLA_TELEPON)) {
    return setStatusKolom(
      inputTelepon,
      "error-telepon",
      "Gunakan nomor Indonesia yang valid (awalan 0, 62, atau +62, total 9–15 digit). [Fungsi: validasiTelepon() → cekPola(nilai, POLA_TELEPON)]"
    );
  }
  return setStatusKolom(inputTelepon, "error-telepon", "");
}

function validasiEmail() {
  const nilai = inputEmail.value.trim();

  if (!cekTidakKosong(nilai)) {
    return setStatusKolom(
      inputEmail,
      "error-email",
      "Alamat email wajib diisi. [Fungsi: validasiEmail() → cekTidakKosong()]"
    );
  }
  if (!cekPola(nilai, POLA_EMAIL)) {
    return setStatusKolom(
      inputEmail,
      "error-email",
      "Format email belum sesuai (contoh: nama@domain.com). [Fungsi: validasiEmail() → cekPola(nilai, POLA_EMAIL)]"
    );
  }
  return setStatusKolom(inputEmail, "error-email", "");
}

function validasiProduk() {
  const nilai = selectProduk.value;

  if (!cekTidakKosong(nilai)) {
    return setStatusKolom(
      selectProduk,
      "error-produk",
      "Silakan pilih menu atau keperluan. [Fungsi: validasiProduk() → cekTidakKosong()]"
    );
  }
  return setStatusKolom(selectProduk, "error-produk", "");
}

function validasiJumlah() {
  const nilaiTeks = inputJumlah.value.trim();
  const angka = Number(nilaiTeks);

  if (!cekTidakKosong(nilaiTeks)) {
    return setStatusKolom(
      inputJumlah,
      "error-jumlah",
      "Jumlah pesanan wajib diisi. [Fungsi: validasiJumlah() → cekTidakKosong()]"
    );
  }
  if (!Number.isInteger(angka) || angka < 1 || angka > 100) {
    return setStatusKolom(
      inputJumlah,
      "error-jumlah",
      "Masukkan bilangan bulat antara 1 hingga 100. [Fungsi: validasiJumlah() → Number.isInteger()]"
    );
  }
  return setStatusKolom(inputJumlah, "error-jumlah", "");
}

function validasiPesan() {
  const nilai = inputPesan.value.trim();

  if (!cekTidakKosong(nilai)) {
    return setStatusKolom(
      inputPesan,
      "error-pesan",
      "Alamat pengiriman atau catatan wajib diisi. [Fungsi: validasiPesan() → cekTidakKosong()]"
    );
  }
  if (nilai.length < 10) {
    return setStatusKolom(
      inputPesan,
      "error-pesan",
      "Tuliskan alamat atau catatan minimal 10 karakter. [Fungsi: validasiPesan() → panjang < 10]"
    );
  }
  return setStatusKolom(inputPesan, "error-pesan", "");
}

function validasiSemuaKolom() {
  const hasil = [
    { elemen: inputNama, valid: validasiNama() },
    { elemen: inputTelepon, valid: validasiTelepon() },
    { elemen: inputEmail, valid: validasiEmail() },
    { elemen: selectProduk, valid: validasiProduk() },
    { elemen: inputJumlah, valid: validasiJumlah() },
    { elemen: inputPesan, valid: validasiPesan() },
  ];

  const kolomGagal = hasil.find((item) => !item.valid);
  if (kolomGagal) {
    kolomGagal.elemen.focus();
    return false;
  }
  return true;
}

// ==========================================================================
// 5. KALKULATOR SUBTOTAL, SINKRONISASI KATALOG & RINGKASAN
// ==========================================================================
function perbaruiEstimator() {
  const produkDipilih = selectProduk.value;
  const hargaSatuan = HARGA_MENU[produkDipilih] !== undefined ? HARGA_MENU[produkDipilih] : 0;
  const jumlah = Number(inputJumlah.value);
  const jumlahValid = Number.isInteger(jumlah) && jumlah >= 1 && jumlah <= 100;

  if (!produkDipilih) {
    estimatorTotal.textContent = "Rp0";
    estimatorDetail.textContent = "Pilih menu untuk menghitung subtotal";
    return;
  }

  if (hargaSatuan === 0) {
    estimatorTotal.textContent = "Menyesuaikan";
    estimatorDetail.textContent = "Tim kami akan mengonfirmasi estimasi biaya pesanan khusus";
    return;
  }

  if (!jumlahValid) {
    estimatorTotal.textContent = "Rp0";
    estimatorDetail.textContent = "Masukkan jumlah valid (1–100)";
    return;
  }

  estimatorTotal.textContent = formatRupiah(hargaSatuan * jumlah);
  estimatorDetail.textContent = `${jumlah} × ${formatRupiah(hargaSatuan)}`;
}

function perbaruiCounterPesan() {
  pesanCounter.textContent = `${inputPesan.value.trim().length} / min. 10 karakter`;
}

function sinkronkanKatalog() {
  const produkAktif = selectProduk.value;
  catalogItems.forEach((item) => {
    const cocok = item.dataset.product === produkAktif;
    item.classList.toggle("is-selected", cocok);
    const btn = item.querySelector(".btn-pick");
    btn.textContent = cocok ? "Dipilih" : "Pilih";
  });
}

function tampilkanRingkasan(data) {
  summaryContent.textContent = "";
  summaryOrderId.textContent = `Pesanan #${String(Date.now()).slice(-5)}`;

  const hargaSatuan = HARGA_MENU[data.produk] !== undefined ? HARGA_MENU[data.produk] : 0;
  const totalTeks =
    hargaSatuan > 0
      ? formatRupiah(hargaSatuan * Number(data.jumlah))
      : "Menyesuaikan konfirmasi";

  const daftar = document.createElement("ul");
  daftar.className = "receipt-list";

  const baris = [
    ["Nama Pemesan", data.nama],
    ["Telepon / WA", data.telepon],
    ["Email", data.email],
    ["Menu", data.produk],
    ["Jumlah", `${data.jumlah} item`],
    ["Estimasi Subtotal", totalTeks],
    ["Alamat / Catatan", data.pesan],
  ];

  baris.forEach(([label, nilai]) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    const strong = document.createElement("strong");
    span.textContent = label;
    strong.textContent = nilai;
    li.appendChild(span);
    li.appendChild(strong);
    daftar.appendChild(li);
  });

  summaryContent.appendChild(daftar);
  summarySection.hidden = false;
}

function bersihkanStatusFormulir() {
  const semuaInput = [inputNama, inputTelepon, inputEmail, selectProduk, inputJumlah, inputPesan];
  const semuaError = document.querySelectorAll(".error-text");

  semuaInput.forEach((el) => {
    el.classList.remove("is-invalid", "is-valid");
    el.removeAttribute("aria-invalid");
  });

  semuaError.forEach((el) => {
    el.textContent = "";
  });

  sembunyikanBanner();
  summarySection.hidden = true;
  summaryContent.textContent = "";
  perbaruiCounterPesan();
  perbaruiEstimator();
  sinkronkanKatalog();
}

// ==========================================================================
// 6. EVENT LISTENERS
// ==========================================================================
themeToggle.addEventListener("click", () => {
  const modeGelap = rootHtml.getAttribute("data-theme") === "dark";
  const temaBaru = modeGelap ? "light" : "dark";
  rootHtml.setAttribute("data-theme", temaBaru);
  themeLabel.textContent = temaBaru === "dark" ? "Krem Terang" : "Hangat Gelap";

  themeIcon.innerHTML =
    temaBaru === "dark"
      ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>'
      : '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"></path>';
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const kategori = btn.dataset.filter;

    catalogItems.forEach((item) => {
      item.hidden = kategori !== "all" && item.dataset.category !== kategori;
    });
  });
});

catalogItems.forEach((item) => {
  item.querySelector(".btn-pick").addEventListener("click", () => {
    selectProduk.value = item.dataset.product;
    validasiProduk();
    perbaruiEstimator();
    sinkronkanKatalog();
    if (window.innerWidth <= 920) {
      document.getElementById("order-section").scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      selectProduk.focus();
    }
  });
});

const pasanganKolom = [
  [inputNama, validasiNama],
  [inputTelepon, validasiTelepon],
  [inputEmail, validasiEmail],
  [selectProduk, validasiProduk],
  [inputJumlah, validasiJumlah],
  [inputPesan, validasiPesan],
];

pasanganKolom.forEach(([elemen, fungsiValidasi]) => {
  const eventKetik = elemen.tagName === "SELECT" ? "change" : "input";
  elemen.addEventListener("blur", fungsiValidasi);
  elemen.addEventListener(eventKetik, () => {
    if (elemen === selectProduk) {
      sinkronkanKatalog();
      perbaruiEstimator();
    }
    if (elemen === inputJumlah) {
      perbaruiEstimator();
    }
    if (elemen === inputPesan) {
      perbaruiCounterPesan();
    }
    if (elemen.classList.contains("is-invalid") || elemen.classList.contains("is-valid")) {
      fungsiValidasi();
    }
  });
});

formPemesanan.addEventListener("submit", (event) => {
  event.preventDefault();
  summarySection.hidden = true;

  if (!validasiSemuaKolom()) {
    tampilkanBanner(
      "error",
      "Pesanan belum dapat dikirim. Mohon lengkapi atau perbaiki kolom yang ditandai merah."
    );
    return;
  }

  const dataPesanan = {
    nama: inputNama.value.trim(),
    telepon: inputTelepon.value.trim(),
    email: inputEmail.value.trim(),
    produk: selectProduk.value,
    jumlah: inputJumlah.value.trim(),
    pesan: inputPesan.value.trim(),
  };

  tampilkanBanner(
    "success",
    `Terima kasih, ${dataPesanan.nama}. Pesanan Anda telah divalidasi dan dicatat.`
  );
  tampilkanRingkasan(dataPesanan);
});

btnReset.addEventListener("click", () => {
  setTimeout(bersihkanStatusFormulir, 0);
});

perbaruiCounterPesan();
perbaruiEstimator();
