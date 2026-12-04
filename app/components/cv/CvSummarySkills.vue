<script setup lang="ts">
interface SkillCategory {
  readonly label: string
  readonly items: string
}

const skillCategories: readonly SkillCategory[] = [
  {
    label: 'Bahasa Pemrograman',
    items: 'PHP, JavaScript, TypeScript, Lua, HTML5, CSS3'
  },
  {
    label: 'Framework & Runtime',
    items: 'Laravel, Express.js, Node.js, CodeIgniter, Vue.js 3, Nuxt 4'
  },
  {
    label: 'Basis Data (Databases)',
    items: 'PostgreSQL, Oracle Database, MySQL, MongoDB'
  },
  {
    label: 'DevOps & Tools',
    items: 'Docker, Ubuntu Linux, Git, GitHub, GitLab, Postman, REST API Security, JWT Authentication'
  },
  {
    label: 'Styling & UI Library',
    items: 'Tailwind CSS, Bootstrap 5, Headless UI'
  }
]
</script>

<template>
  <div class="space-y-8">
    <!-- 2. PROFESSIONAL SUMMARY -->
    <section class="space-y-2 text-left">
      <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-1">
        Ringkasan Profesional
      </h2>
      <p class="text-xs sm:text-sm text-slate-800 leading-relaxed text-justify">
        Web Developer dan Backend Developer dengan pengalaman dalam merancang arsitektur RESTful API yang aman, memelihara keandalan server 24/7 di bawah jadwal kerja shifting, serta mengoptimalkan skema basis data relasional (PostgreSQL, Oracle DB, MySQL) dan non-relasional (MongoDB). Terbiasa mengelola kontainerisasi aplikasi menggunakan Docker di lingkungan server Ubuntu Linux, menerapkan penanganan bug secara cepat, dan membangun antarmuka web modern berbasis Vue.js dan Nuxt.
      </p>
    </section>

    <!-- 3. TECHNICAL SKILLS (GROUPED FOR ATS PARSING) -->
    <section class="space-y-3 text-left">
      <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-1">
        Keahlian Teknis
      </h2>
      <div class="text-xs sm:text-sm space-y-1.5 text-slate-800">
        <div v-for="category in skillCategories" :key="category.label">
          <strong class="font-bold text-slate-950">{{ category.label }}:</strong>
          <span> {{ category.items }}</span>
        </div>
      </div>
    </section>
  </div>
</template>
