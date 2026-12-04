<script setup lang="ts">
useSeoMeta({
  title: 'Curriculum Vitae (ATS) | Dian Adi Nugroho - Web & Backend Developer',
  description: 'Curriculum Vitae standar ATS Dian Adi Nugroho, Web Developer & Backend Developer. Berpengalaman di Laravel, Express.js, PostgreSQL, Oracle Database, Docker, dan REST API security.',
  ogTitle: 'Curriculum Vitae (ATS) | Dian Adi Nugroho',
  ogDescription: 'Curriculum Vitae format ramah ATS Dian Adi Nugroho. Lengkap dengan riwayat kerja industri, keahlian teknis, dan portofolio.',
  ogType: 'profile',
  ogUrl: 'https://dianadi021.github.io/mycv',
  robots: 'index, follow'
})

const printResume = () => {
  if (typeof window !== 'undefined') {
    window.print()
  }
}
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 print:p-0 print:m-0 print:max-w-full">
    <CvActionToolbar @print="printResume" />

    <article class="bg-white text-slate-900 dark:bg-white dark:text-slate-900 border border-slate-300 rounded-2xl p-8 sm:p-12 shadow-md print:shadow-none print:border-none print:p-0 print:rounded-none space-y-8 font-sans leading-relaxed">
      <CvIdentityHeader />
      <CvSummarySkills />
      <CvExperience />
      <CvProjectsEducation />
    </article>
  </main>
</template>
