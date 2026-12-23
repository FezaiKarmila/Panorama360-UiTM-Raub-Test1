"use strict";
window.initCampusHunt = function initCampusHunt({ entries, currentScene, revealMissionArea, closeDrawer }) {
  const $ = id => document.getElementById(id);
  const stages = ["Perpustakaan", "Pentadbiran", "Kemudahan pelajar", "Dewan & kediaman"];
  const missions = [
    { stage: 0, area: "ptar", name: "Buku pertama",
      clue: "Buku rujukan dah di tangan. Cari kaunter untuk meminjamnya sebelum keluar.",
      hints: ["Cari bangunan yang menyimpan koleksi buku.", "Perhatikan pintu masuk dan kaunter penerimaan."] },
    { stage: 0, area: "ptar", target: "library-locker-area", name: "Beg berat",
      clue: "Kawan dah tunggu di ruang bacaan. Cari tempat menyimpan beg yang ada banyak pintu kecil.",
      hints: ["Kekal di bangunan yang sama dengan kaunter pinjaman.", "Ikut anak panah dari kaunter ke ruang loker."] },
    { stage: 1, area: "bahagian-pengurusan", target: "hep-office", name: "Bantu rakan",
      clue: "Rakan sebilik perlukan bantuan kebajikan pelajar. Cari pejabat yang menguruskan hal ini.",
      hints: ["Mulakan di bangunan pentadbiran.", "Buka Lokasi dan cari singkatan Hal Ehwal Pelajar."] },
    { stage: 2, area: "medan-selera", name: "Rehat tengah hari",
      clue: "Kelas tamat dan semua orang lapar. Cari tempat kumpulan awak boleh beli makanan dan makan bersama.",
      hints: ["Cari kemudahan makan di kampus.", "Perhatikan ikon sudu dan garpu pada peta."] },
    { stage: 2, area: "unit-kesihatan", name: "Teman sekelas",
      clue: "Kawan awak kurang sihat. Cari tempat di kampus yang menyediakan khidmat kesihatan.",
      hints: ["Pilih kategori Kemudahan pada peta.", "Cari simbol tambah berwarna merah."] },
    { stage: 2, area: "pusat-islam", name: "Sebelum kelas petang",
      clue: "Masih ada masa sebelum kuliah. Cari tempat pelajar berkumpul untuk solat berjemaah.",
      hints: ["Cari kemudahan ibadah.", "Perhatikan pin hijau dengan ikon kubah."] },
    { stage: 3, area: "kolej-mat-kilau-1", name: "Kunci bilik",
      clue: "Pada sampul kunci tertulis nama seorang pahlawan Pahang. Cari kolej kediaman itu.",
      hints: ["Tapis peta mengikut Kolej.", "Nama pahlawan itu bermula dengan Mat."] },
    { stage: 3, area: "dewan-titiwangsa", name: "Janji temu terakhir",
      clue: "Kumpulan orientasi menunggu di dewan yang berkongsi nama dengan banjaran utama Semenanjung Malaysia.",
      hints: ["Cari ruang perhimpunan di kampus.", "Cari pin kuning di sebelah kanan peta."] }
  ];
  const target = m => m.target || entries[m.area];
  const key = "uitm-raub-hunt-v1";
  const dialog = $("hunt-dialog");
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Session only. */ }
  const done = new Set(missions.filter(m => Array.isArray(saved?.done) && saved.done.includes(target(m))));
  const hints = new Map(missions.map(m => [m, [1, 2].includes(saved?.hints?.[target(m)]) ? saved.hints[target(m)] : 0]));
  const stage = () => missions.find(m => !done.has(m))?.stage;
  const available = m => !done.has(m) && m.stage === stage();
  let active = missions.find(m => available(m) && target(m) === saved?.active) || missions.find(available);
  const badges = [
    ["First Step", "Selesaikan satu misi", () => done.size >= 1, "M6 21V3L19 7L6 12"],
    ["Campus Explorer", "Selesaikan empat misi", () => done.size >= 4, "M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21ZM9 3V18M15 6V21"],
    ["Sharp Eyes", "Tiga misi tanpa petunjuk", () => [...done].filter(m => !hints.get(m)).length >= 3, "M2 12Q12 -2 22 12Q12 26 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"],
    ["Raub Navigator", "Selesaikan semua misi", () => !active, "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M17 7L14 14L7 17L10 10Z"]
  ];
  const score = () => done.size * 100 + " mata";
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({
        done: [...done].map(target), active: active && target(active),
        hints: Object.fromEntries(missions.map(m => [target(m), hints.get(m)]))
      }));
    } catch { $("hunt-feedback").textContent = "Kemajuan hanya disimpan untuk sesi ini."; }
  }

  function expand(open) {
    $("hunt-panel").hidden = !open;
    $("hunt-toggle").setAttribute("aria-expanded", String(open));
  }
  function render() {
    const count = done.size + "/" + missions.length;
    const title = active ? count + " misi selesai" : "Semua misi selesai";
    $("hunt-title").textContent = title + " · " + score();
    $("mission-count").textContent = count + " selesai · " + score();
    $("hunt-progress").max = missions.length;
    $("hunt-progress").value = done.size;
    $("hunt-name").textContent = active?.name || "Raub Navigator";
    $("mission-clue").textContent = $("hunt-clue").textContent = active?.clue || "Tahniah! Awak dah terokai semua lokasi cabaran.";
    $("hunt-feedback").textContent = "";
    $("hunt-help").hidden = $("hunt-check").hidden = !active;
    const level = hints.get(active) || 0;
    $("hunt-hint").textContent = level ? active.hints[level - 1] : "";
    $("hunt-help").textContent = level === 2 ? "Tunjuk peta" : "Petunjuk " + (level + 1);
  }

  function showBook(result) {
    $("hunt-heading").textContent = result ? (active ? "Misi berjaya!" : "Cabaran selesai!") : "Misi & lencana";
    $("hunt-summary").textContent = done.size + " daripada " + missions.length + " selesai · " + score();
    $("hunt-stages").replaceChildren();
    if (result) {
      const reward = document.createElement("strong");
      reward.textContent = result + " · +100 mata";
      const next = document.createElement("p");
      next.textContent = active ? "Seterusnya di " + stages[stage()] + " — " + active.clue : "Tahniah! Awak dah terokai keempat-empat kawasan.";
      $("hunt-stages").append(reward, next);
    } else {
      stages.forEach((name, index) => {
        const heading = document.createElement("h3");
        const locked = index > stage();
        heading.textContent = (index + 1) + ". " + name + (locked ? " · Terkunci" : "");
        $("hunt-stages").append(heading);
        if (locked) return;
        missions.filter(m => m.stage === index).forEach(m => {
          const row = document.createElement(done.has(m) ? "p" : "button");
          row.textContent = m.name + (done.has(m) ? " · Selesai" : m === active ? " · Aktif" : "");
          if (available(m)) {
            row.type = "button";
            row.onclick = () => { active = m; render(); save(); resume(); };
          }
          $("hunt-stages").append(row);
        });
      });
    }
    $("hunt-badges").replaceChildren();
    for (const [name, rule, earned, path] of badges) {
      if (result && !earned()) continue;
      const badge = document.createElement("div");
      badge.className = earned() ? "earned" : "";
      const label = document.createElement("strong");
      label.textContent = name;
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("aria-hidden", "true");
      const mark = document.createElementNS(icon.namespaceURI, "path");
      mark.setAttribute("d", path);
      icon.append(mark);
      badge.append(icon, label, document.createTextNode(earned() ? "Diperoleh" : rule));
      $("hunt-badges").append(badge);
    }
    $("hunt-resume").textContent = !active ? "Kembali ke panorama" : result ? "Misi seterusnya" : "Sambung misi";
    $("hunt-free").hidden = !active;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function resume() {
    dialog.close();
    closeDrawer();
    document.querySelector(".hunt").hidden = false;
    expand(Boolean(active));
    $("hunt-toggle").focus();
  }
  $("hunt-free").onclick = () => {
    dialog.close();
    closeDrawer();
    document.querySelector(".hunt").hidden = true;
    $("focus-search").focus();
  };
  $("hunt-resume").onclick = resume;
  $("hunt-book").onclick = $("drawer-missions").onclick = () => showBook();
  $("hunt-toggle").onclick = () => expand($("hunt-panel").hidden);
  $("hunt-help").onclick = () => {
    if (hints.get(active) === 2) return revealMissionArea(active.area);
    hints.set(active, hints.get(active) + 1);
    render();
    save();
  };
  $("hunt-check").onclick = () => {
    if (!active || !$("loading-note").hidden) return;
    if (target(active) !== currentScene()) {
      $("hunt-feedback").textContent = "Belum tepat. Cuba anak panah atau buka Lokasi untuk mencari ruang lain.";
      return;
    }
    const name = active.name;
    done.add(active);
    active = missions.find(available);
    render();
    save();
    showBook(name);
  };
  render();
};
