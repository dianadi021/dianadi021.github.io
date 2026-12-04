<script setup lang="ts">
const props = defineProps<{
  summary: string
  notice: string
}>()

const emit = defineEmits<{
  copy: []
  downloadTxt: []
}>()
</script>

<template>
  <section class="overflow-hidden rounded-2xl border border-slate-300 bg-[#f4f1e8] shadow-md dark:border-slate-600">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300 bg-[#e9e5d9] px-5 py-3 dark:border-slate-600 dark:bg-[#023047]">
      <div class="flex items-center gap-2">
        <span class="text-lg">📝</span>
        <div>
          <h2 class="text-sm font-bold">Notepad · Ringkasan hasil</h2>
          <p class="text-xs text-slate-500 dark:text-slate-300">Ringkasan otomatis mengikuti hasil perhitungan.</p>
        </div>
      </div>
      <div class="flex gap-2">
        <UiBaseButton variant="secondary" size="sm" @click="emit('copy')">
          Salin teks
        </UiBaseButton>
        <UiBaseButton variant="primary" size="sm" @click="emit('downloadTxt')">
          Simpan .txt
        </UiBaseButton>
      </div>
    </div>
    <textarea
      :value="props.summary"
      readonly
      aria-label="Ringkasan hasil TOPSIS"
      class="min-h-64 w-full resize-y bg-[#fffdf6] p-5 font-mono text-sm leading-6 text-[#263238] outline-none dark:bg-[#01283c] dark:text-slate-100"
    />
    <p
      v-if="props.notice"
      role="status"
      class="border-t border-slate-300 px-5 py-2 text-xs text-emerald-700 dark:border-slate-600 dark:text-emerald-300"
    >
      {{ props.notice }}
    </p>
  </section>
</template>
