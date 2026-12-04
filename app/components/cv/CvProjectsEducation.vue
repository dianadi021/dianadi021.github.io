<script setup lang="ts">
interface EngineeringProjectItem {
  readonly id: string
  readonly title: string
  readonly subtitle?: string
  readonly stack: string
  readonly highlights: readonly string[]
}

const projects: readonly EngineeringProjectItem[] = [
  {
    id: 'proj-portfolio',
    title: 'Modern Fullstack SSR & Jamstack Platform',
    subtitle: 'dianadi021.github.io',
    stack: 'Nuxt 4, Vue 3, Tailwind CSS, TypeScript',
    highlights: [
      'Membangun portofolio web hibrida (SSR/SSG) dengan arsitektur bebas siklus impor (zero import cycle) yang diverifikasi oleh analisis dependency Graphify.',
      'Mengimplementasikan otomasi CI/CD menggunakan GitHub Actions untuk build dan prerender static assets ke GitHub Pages.'
    ]
  },
  {
    id: 'proj-monitoring',
    title: 'Automated Server Monitoring & Maintenance Scripts',
    stack: 'Lua, Bash Shell, Linux Systemd, Cron',
    highlights: [
      'Menulis skrip otomasi untuk memantau ambang batas beban CPU/memori server Ubuntu, rotasi berkas log, dan pencadangan database periodik.'
    ]
  }
]
</script>

<template>
  <div class="space-y-8">
    <!-- 5. INDEPENDENT PROJECTS & ENGINEERING PORTFOLIO -->
    <section class="space-y-4 text-left">
      <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-1">
        Proyek & Portofolio Rekayasa
      </h2>

      <div
        v-for="(proj, index) in projects"
        :key="proj.id"
        class="space-y-1"
        :class="index > 0 ? 'pt-1' : ''"
      >
        <div class="flex flex-col sm:flex-row sm:items-baseline justify-between">
          <h3 class="text-sm font-bold text-slate-950">
            {{ proj.title }}
            <template v-if="proj.subtitle">
              — <span class="font-normal text-xs text-slate-600">{{ proj.subtitle }}</span>
            </template>
          </h3>
          <span class="text-xs text-slate-600">{{ proj.stack }}</span>
        </div>
        <ul class="list-disc list-outside ml-4 text-xs sm:text-sm text-slate-800 space-y-1">
          <li v-for="point in proj.highlights" :key="point">
            {{ point }}
          </li>
        </ul>
      </div>
    </section>

    <!-- 6. EDUCATION & CERTIFICATION -->
    <section class="space-y-3 text-left">
      <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-1">
        Pendidikan & Lokasi
      </h2>
      <div class="flex flex-col sm:flex-row sm:items-baseline justify-between text-xs sm:text-sm">
        <div>
          <h3 class="font-bold text-slate-950">Pendidikan Bidang Rekayasa Perangkat Lunak / Web Development</h3>
          <p class="text-slate-700">Fokus Pengembangan Backend, Arsitektur Basis Data, & Infrastruktur Web</p>
        </div>
        <div class="text-slate-600 font-medium sm:text-right">
          D.I. Yogyakarta, Indonesia
        </div>
      </div>
    </section>

    <!-- Footer Note -->
    <footer class="pt-4 border-t border-slate-300 text-[11px] text-slate-500 text-center">
      Curriculum Vitae ini disusun untuk keterbacaan optimal oleh Applicant Tracking System (ATS) dan tim rekruter.
    </footer>
  </div>
</template>
