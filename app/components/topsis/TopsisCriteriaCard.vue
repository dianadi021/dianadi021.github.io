<script setup lang="ts">
import type { Criterion, CriterionImpact } from '~/types/topsis'

const props = defineProps<{
  criteria: Criterion[]
  totalWeight: number
}>()

const emit = defineEmits<{
  add: []
  remove: [index: number]
  updateName: [index: number, name: string]
  updateWeight: [index: number, rawValue: number | string]
  updateImpact: [index: number, impact: CriterionImpact]
  updateVeto: [index: number, rawValue: number | string]
}>()
</script>

<template>
  <section class="rounded-2xl border border-[#8ECAE6]/50 bg-white p-5 shadow-sm dark:border-[#219EBC]/30 dark:bg-[#034363] sm:p-6">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-bold">Kriteria, bobot, dan ambang veto</h2>
        <p class="text-sm text-slate-500 dark:text-slate-300">
          Bobot dinormalisasi otomatis. Isi kolom <strong>Veto</strong> (opsional) untuk mengeliminasi alternatif di luar batas layak.
        </p>
      </div>
      <UiBaseButton variant="secondary" size="sm" @click="emit('add')">
        + Tambah kriteria
      </UiBaseButton>
    </div>

    <div class="hidden sm:grid sm:grid-cols-[minmax(0,1fr)_5.25rem_7rem_6.25rem_2.75rem] gap-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
      <span>Nama Kriteria</span>
      <span>Bobot</span>
      <span>Sifat</span>
      <span>Veto (Opsional)</span>
      <span class="sr-only">Aksi</span>
    </div>

    <div class="space-y-2.5">
      <div
        v-for="(criterion, index) in props.criteria"
        :key="criterion.id || index"
        class="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_5.25rem_7rem_6.25rem_2.75rem] items-center gap-2 rounded-xl sm:rounded-none border sm:border-none border-slate-200/70 dark:border-slate-700 p-2.5 sm:p-0"
      >
        <UiBaseInput
          :id="`crit-name-${criterion.id || index}`"
          :model-value="criterion.name"
          :aria-label="`Nama kriteria ${index + 1}`"
          input-class="min-w-0 min-h-[40px] rounded-lg px-3 py-2"
          @update:model-value="emit('updateName', index, $event)"
        />

        <UiBaseNumericInput
          :id="`crit-weight-${criterion.id || index}`"
          :model-value="Number.isNaN(criterion.weight) ? '' : criterion.weight"
          :aria-label="`Bobot ${criterion.name}`"
          placeholder="Bobot"
          input-class="min-h-[40px] rounded-lg px-2.5 py-2"
          @update:model-value="emit('updateWeight', index, $event)"
        />

        <select
          :value="criterion.impact"
          :aria-label="`Tipe ${criterion.name}`"
          class="w-full min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-xs sm:text-sm dark:border-slate-700 dark:bg-[#023047]"
          @change="emit('updateImpact', index, ($event.target as HTMLSelectElement).value as CriterionImpact)"
        >
          <option value="benefit">Benefit ↑</option>
          <option value="cost">Cost ↓</option>
        </select>

        <UiBaseNumericInput
          :id="`crit-veto-${criterion.id || index}`"
          :model-value="criterion.vetoThreshold === undefined || criterion.vetoThreshold === null || Number.isNaN(criterion.vetoThreshold) ? '' : criterion.vetoThreshold"
          :aria-label="`Ambang veto ${criterion.name}`"
          :placeholder="criterion.impact === 'benefit' ? 'Min ≥' : 'Maks ≤'"
          input-class="min-h-[40px] rounded-lg px-2.5 py-2"
          @update:model-value="emit('updateVeto', index, $event)"
        />

        <button
          type="button"
          :disabled="props.criteria.length <= 1"
          class="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 disabled:opacity-30 transition justify-self-end sm:justify-self-center"
          :aria-label="`Hapus ${criterion.name}`"
          @click="emit('remove', index)"
        >
          ×
        </button>
      </div>
    </div>

    <p class="mt-3 text-xs text-slate-500 dark:text-slate-300">
      Total bobot saat ini: <strong>{{ Number.isFinite(props.totalWeight) ? props.totalWeight.toFixed(2) : '0.00' }}</strong>
    </p>
  </section>
</template>
