<script setup lang="ts">
import type { Alternative, Criterion } from '~/types/topsis'

const props = defineProps<{
  criteria: Criterion[]
  alternatives: Alternative[]
}>()

const emit = defineEmits<{
  add: []
  remove: [index: number]
  updateName: [rowIndex: number, name: string]
  updateCell: [rowIndex: number, columnIndex: number, rawValue: number | string]
}>()
</script>

<template>
  <section class="rounded-2xl border border-[#8ECAE6]/50 bg-white p-5 shadow-sm dark:border-[#219EBC]/30 dark:bg-[#034363] sm:p-6">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-bold">Matriks keputusan</h2>
        <p class="text-sm text-slate-500 dark:text-slate-300">Masukkan nama alternatif dan nilai numerik setiap kriteria.</p>
      </div>
      <UiBaseButton variant="secondary" size="sm" @click="emit('add')">
        + Tambah alternatif
      </UiBaseButton>
    </div>

    <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-600">
      <table class="w-full min-w-max text-left text-sm">
        <thead class="bg-[#023047] text-xs uppercase tracking-wide text-white">
          <tr>
            <th class="px-3 py-3">Alternatif</th>
            <th v-for="criterion in props.criteria" :key="criterion.id" class="px-3 py-3">
              {{ criterion.name }}
            </th>
            <th class="px-2 py-3"><span class="sr-only">Aksi</span></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-600">
          <tr v-for="(alternative, rowIndex) in props.alternatives" :key="alternative.id || rowIndex">
            <td class="p-2">
              <UiBaseInput
                :id="`alt-name-${alternative.id || rowIndex}`"
                :model-value="alternative.name"
                :aria-label="`Nama alternatif ${rowIndex + 1}`"
                input-class="w-36 min-h-[40px] rounded-md px-2.5 py-1.5"
                @update:model-value="emit('updateName', rowIndex, $event)"
              />
            </td>
            <td v-for="(criterion, columnIndex) in props.criteria" :key="criterion.id" class="p-2">
              <UiBaseNumericInput
                :id="`alt-val-${alternative.id || rowIndex}-${criterion.id || columnIndex}`"
                :model-value="Number.isNaN(alternative.values[columnIndex]) ? '' : (alternative.values[columnIndex] ?? 0)"
                :aria-label="`${alternative.name}, ${criterion.name}`"
                input-class="w-28 min-h-[40px] rounded-md px-2.5 py-1.5"
                @update:model-value="emit('updateCell', rowIndex, columnIndex, $event)"
              />
            </td>
            <td class="p-2">
              <button
                type="button"
                :disabled="props.alternatives.length <= 2"
                class="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 disabled:opacity-30 transition"
                :aria-label="`Hapus ${alternative.name}`"
                @click="emit('remove', rowIndex)"
              >
                ×
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="mt-3 text-xs text-slate-500 dark:text-slate-300">
      Contoh awal berisi penilaian model. Ganti dengan data keputusanmu sendiri.
    </p>
  </section>
</template>
