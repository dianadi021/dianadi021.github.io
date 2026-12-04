<script setup lang="ts">
interface WorkExperienceItem {
  readonly id: string
  readonly role: string
  readonly company: string
  readonly location: string
  readonly employmentType: string
  readonly highlights: readonly string[]
}

const experiences: readonly WorkExperienceItem[] = [
  {
    id: 'exp-medika',
    role: 'Web Developer',
    company: 'PT Medika Digital Nusantara',
    location: 'Sleman, D.I. Yogyakarta',
    employmentType: 'Penuh Waktu',
    highlights: [
      'Menjalankan pemantauan server harian (server monitoring 24/7) secara konsisten dan tanggap menyelesaikan anomali teknis di bawah jadwal kerja shifting yang dinamis.',
      'Mendiagnosis dan melakukan perbaikan bug (rapid bug fixing) secara cepat dan terukur pada modul-modul sistem manajemen rumah sakit.',
      'Mengembangkan fitur-fitur aplikasi baru menggunakan framework Laravel dan PHP yang terintegrasi langsung dengan enterprise database Oracle.',
      'Mengelola isolasi lingkungan kerja menggunakan kontainer Docker pada server produksi Ubuntu Linux untuk memastikan keselarasan deployment.',
      'Mengoptimalkan kueri data medis guna menjamin kelancaran transaksi pasien dalam volume tinggi.'
    ]
  },
  {
    id: 'exp-zettabyte',
    role: 'Backend Developer (Trainee)',
    company: 'Zettabyte Pte Ltd',
    location: 'Yogyakarta',
    employmentType: 'Trainee / Magang',
    highlights: [
      'Merancang skema basis data relasional menggunakan PostgreSQL dan skema dokumen NoSQL menggunakan MongoDB yang terstruktur dan scalable.',
      'Mengimplementasikan protokol keamanan RESTful API menggunakan otentikasi JSON Web Token (JWT) dengan mekanisme validasi payload.',
      'Membangun endpoint API modular berbasis Express.js dan Node.js yang mematuhi konvensi RESTful baku.',
      'Menyusun koleksi pengujian otomatis menggunakan Postman untuk menjamin keandalan respons rute API.'
    ]
  }
]
</script>

<template>
  <section class="space-y-5 text-left">
    <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-1">
      Pengalaman Kerja
    </h2>

    <div
      v-for="(exp, index) in experiences"
      :key="exp.id"
      class="space-y-2"
      :class="index > 0 ? 'pt-2' : ''"
    >
      <div class="flex flex-col sm:flex-row sm:items-baseline justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-950">
            {{ exp.role }}
          </h3>
          <p class="text-xs sm:text-sm font-semibold text-[#023047]">
            {{ exp.company }}
          </p>
        </div>
        <div class="text-xs sm:text-sm text-slate-600 sm:text-right font-medium">
          <span>{{ exp.location }}</span> · <span>{{ exp.employmentType }}</span>
        </div>
      </div>
      <ul class="list-disc list-outside ml-4 text-xs sm:text-sm text-slate-800 space-y-1.5 text-justify">
        <li v-for="point in exp.highlights" :key="point">
          {{ point }}
        </li>
      </ul>
    </div>
  </section>
</template>
