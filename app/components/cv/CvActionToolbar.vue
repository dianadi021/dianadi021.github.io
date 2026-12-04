<script setup lang="ts">
const emit = defineEmits<{
  print: []
}>()
</script>

<template>
  <header class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#8ECAE6]/40 dark:border-[#219EBC]/30 pb-4 print:hidden">
    <div class="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
      <NuxtLink to="/" class="hover:text-[#219EBC] flex items-center gap-1 font-semibold transition">
        <Icon name="heroicons:arrow-left-20-solid" class="w-4 h-4" />
        <span>Kembali ke Beranda</span>
      </NuxtLink>
      <span>/</span>
      <span class="text-[#023047] dark:text-[#8ECAE6] font-bold">Curriculum Vitae (Format ATS)</span>
    </div>

    <div class="flex items-center gap-2.5">
      <button
        type="button"
        class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#FB8500] hover:bg-[#FB8500]/90 text-white transition flex items-center gap-1.5 shadow-sm"
        title="Cetak langsung atau simpan sebagai file PDF"
        @click="emit('print')"
      >
        <Icon name="heroicons:printer-20-solid" class="w-4 h-4" />
        <span>Cetak / Unduh PDF</span>
      </button>

      <a
        href="mailto:contactmedianadi021@gmail.com"
        class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-[#034363] border border-[#219EBC]/40 text-[#023047] dark:text-[#8ECAE6] hover:bg-[#8ECAE6]/20 transition flex items-center gap-1.5 shadow-xs"
      >
        <Icon name="heroicons:envelope-20-solid" class="w-4 h-4 text-[#219EBC]" />
        <span>Hubungi</span>
      </a>
    </div>
  </header>
</template>
