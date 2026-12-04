<script setup lang="ts">
import type { RankedAlternative, TopsisState } from '~/types/topsis'

const props = defineProps<{
  state: TopsisState
  best: RankedAlternative | null
  results: RankedAlternative[]
}>()

const emit = defineEmits<{
  downloadCsv: []
}>()

const formatScore = (score: number) => score.toFixed(4)
</script>

<template>
  <aside class="space-y-6">
    <section class="rounded-2xl border border-[#219EBC]/30 bg-gradient-to-br from-[#023047] to-[#034363] p-6 text-white shadow-sm">
      <div class="flex items-center gap-2 text-sm font-semibold text-[#8ECAE6]">
        <span class="text-[#FFB703]">✦</span> REKOMENDASI TERBAIK
      </div>

      <template v-if="props.best">
        <p class="mt-5 text-3xl font-extrabold">{{ props.best.name }}</p>
        <p class="mt-1 text-sm text-slate-300">Skor preferensi TOPSIS (Layak)</p>
        <p class="mt-4 text-5xl font-black text-[#FFB703]">{{ formatScore(props.best.score) }}</p>
      </template>

      <p
        v-else-if="props.state === 'READY_AND_RANKED' && props.results.length > 0"
        class="mt-5 text-sm font-semibold text-amber-300 leading-relaxed"
      >
        Tidak ada alternatif yang lolos ambang batas Veto. Skor matematis tetap ditampilkan di bawah sebagai bahan evaluasi kompromi.
      </p>

      <p v-else class="mt-5 text-sm text-slate-300">
        Periksa nilai matriks dan total bobot untuk menampilkan hasil.
      </p>

      <div class="mt-6 border-t border-white/10 pt-4 text-xs leading-5 text-slate-300">
        Alternatif yang melanggar ambang batas Veto otomatis dieliminasi dari rekomendasi utama meskipun skor mentahnya tinggi.
      </div>
    </section>

    <section class="rounded-2xl border border-[#8ECAE6]/50 bg-white p-5 shadow-sm dark:border-[#219EBC]/30 dark:bg-[#034363]">
      <div class="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 class="font-bold">Peringkat alternatif</h2>
          <p class="text-xs text-slate-500 dark:text-slate-300">Kandidat layak diutamakan di atas Veto</p>
        </div>
        <UiBaseButton
          variant="secondary"
          size="sm"
          :disabled="props.results.length === 0"
          @click="emit('downloadCsv')"
        >
          Unduh CSV
        </UiBaseButton>
      </div>

      <ol v-if="props.results.length" class="space-y-3">
        <li
          v-for="(item, idx) in props.results"
          :key="item.id || `${item.name}-${idx}`"
          class="space-y-1 rounded-xl p-2 transition"
          :class="item.isVetoed ? 'bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-800/40' : ''"
        >
          <div class="flex items-center gap-3">
            <span
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold"
              :class="
                item.isVetoed
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-200'
                  : props.best?.id === item.id && item.rank === 1
                    ? 'bg-[#FFB703] text-[#023047]'
                    : 'bg-[#8ECAE6]/30 text-[#023047] dark:text-white'
              "
            >
              {{ item.rank }}
            </span>
            <span class="min-w-0 flex-1 truncate text-sm font-semibold" :class="item.isVetoed ? 'line-through opacity-75' : ''">
              {{ item.name }}
            </span>
            <span
              v-if="item.isVetoed"
              class="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
            >
              Veto
            </span>
            <span class="font-mono text-sm tabular-nums">{{ formatScore(item.score) }}</span>
          </div>

          <p v-if="item.isVetoed && item.vetoReasons?.length" class="pl-11 text-[11px] text-rose-700 dark:text-rose-300">
            Gagal syarat: {{ item.vetoReasons.join(', ') }}
          </p>
        </li>
      </ol>

      <p v-else class="text-sm text-amber-700 dark:text-amber-300">
        Pastikan nilai berupa angka, tiap kolom memiliki nilai bukan nol, dan total bobot lebih dari nol.
      </p>
    </section>
  </aside>
</template>
