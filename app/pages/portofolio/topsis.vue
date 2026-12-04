<script setup lang="ts">
import type { Alternative, Criterion, CriterionImpact } from '~/types/topsis'
import { buildTopsisCsv } from '~/utils/csv'

useSeoMeta({
  title: 'Kalkulator Hybrid Veto-TOPSIS | Dian Adi Nugroho',
  description: 'Kalkulator pengambilan keputusan multikriteria menggunakan metode Hybrid Non-Compensatory Veto + TOPSIS.'
})

const { $swal } = useNuxtApp()
const { calculate } = useTopsis()

let nextId = 1
const generateId = (prefix: string) => `${prefix}-${nextId++}`

const isDirty = ref(false)

const criteria = ref<Criterion[]>([
  { id: generateId('crit'), name: 'Korelasi', weight: 0.25, impact: 'benefit', vetoThreshold: null },
  { id: generateId('crit'), name: 'R-Squared', weight: 0.25, impact: 'benefit', vetoThreshold: null },
  { id: generateId('crit'), name: 'RMSE', weight: 0.25, impact: 'cost', vetoThreshold: null },
  { id: generateId('crit'), name: 'Akurasi (%)', weight: 0.25, impact: 'benefit', vetoThreshold: null }
])

const alternatives = ref<Alternative[]>([
  { id: generateId('alt'), name: 'Model A', values: [0.79, 0.62, 1.25, 60.89] },
  { id: generateId('alt'), name: 'Model B', values: [0.66, 0.44, 2.89, 63.07] },
  { id: generateId('alt'), name: 'Model C', values: [0.56, 0.31, 1.57, 62.87] },
  { id: generateId('alt'), name: 'Model D', values: [0.82, 0.67, 2.68, 70.19] },
  { id: generateId('alt'), name: 'Model E', values: [0.75, 0.56, 1.30, 80.39] }
])

const notice = ref('')

const calculation = computed(() => calculate(criteria.value, alternatives.value))
const totalWeight = computed(() => calculation.value.totalWeight)
const results = computed(() => calculation.value.rankedAlternatives)
const best = computed(() => calculation.value.bestAlternative)
const summary = computed(() => calculation.value.summary)

const updateCriterionName = (index: number, name: string) => {
  const target = criteria.value[index]
  if (!target) return
  isDirty.value = true
  target.name = name
}

const updateCriterionWeight = (index: number, rawValue: number | string) => {
  const target = criteria.value[index]
  if (!target) return
  isDirty.value = true
  const strVal = String(rawValue ?? '').trim()
  target.weight = strVal === '' ? Number.NaN : Number(strVal)
}

const updateCriterionImpact = (index: number, impact: CriterionImpact) => {
  const target = criteria.value[index]
  if (!target) return
  isDirty.value = true
  target.impact = impact
}

const updateCriterionVeto = (index: number, rawValue: number | string) => {
  const target = criteria.value[index]
  if (!target) return
  isDirty.value = true
  const strVal = String(rawValue ?? '').trim()
  target.vetoThreshold = strVal === '' ? null : Number(strVal)
}

const updateAlternativeName = (rowIndex: number, name: string) => {
  const target = alternatives.value[rowIndex]
  if (!target) return
  isDirty.value = true
  target.name = name
}

const updateCellValue = (alternativeIndex: number, criterionIndex: number, rawValue: number | string) => {
  const targetAlternative = alternatives.value[alternativeIndex]
  if (!targetAlternative) return
  isDirty.value = true
  const strVal = String(rawValue ?? '').trim()
  targetAlternative.values[criterionIndex] = strVal === '' ? Number.NaN : Number(strVal)
}

const addCriterion = () => {
  isDirty.value = true
  criteria.value.push({
    id: generateId('crit'),
    name: `Kriteria ${criteria.value.length + 1}`,
    weight: 1,
    impact: 'benefit',
    vetoThreshold: null
  })
  alternatives.value.forEach((alternative) => alternative.values.push(0))
}

const confirmRemoveCriterion = async (index: number) => {
  if (criteria.value.length <= 1) return
  const target = criteria.value[index]
  if ($swal) {
    const res = await $swal.fire({
      title: 'Hapus Kriteria?',
      text: `Kriteria "${target?.name || `Kriteria ${index + 1}`}" beserta seluruh nilai kolomnya akan dihapus.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#023047',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal'
    })
    if (!res.isConfirmed) return
  }
  criteria.value.splice(index, 1)
  alternatives.value.forEach((alternative) => alternative.values.splice(index, 1))
  isDirty.value = true
}

const addAlternative = () => {
  isDirty.value = true
  alternatives.value.push({
    id: generateId('alt'),
    name: `Alternatif ${alternatives.value.length + 1}`,
    values: criteria.value.map(() => 0)
  })
}

const confirmRemoveAlternative = async (index: number) => {
  if (alternatives.value.length <= 2) return
  const target = alternatives.value[index]
  if ($swal) {
    const res = await $swal.fire({
      title: 'Hapus Alternatif?',
      text: `Alternatif "${target?.name || `Alternatif ${index + 1}`}" beserta seluruh nilainya akan dihapus.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#023047',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal'
    })
    if (!res.isConfirmed) return
  }
  alternatives.value.splice(index, 1)
  isDirty.value = true
}

if (import.meta.client) {
  useEventListener('beforeunload', (event: BeforeUnloadEvent) => {
    if (isDirty.value) {
      event.preventDefault()
      event.returnValue = ''
    }
  })
}

const { start: resetNoticeTimeout } = useTimeoutFn(
  () => {
    notice.value = ''
  },
  2500,
  { immediate: false }
)

const copySummary = async () => {
  try {
    await navigator.clipboard.writeText(summary.value)
    notice.value = 'Ringkasan disalin.'
  } catch {
    notice.value = 'Clipboard tidak tersedia. Pilih teks ringkasan lalu salin secara manual.'
  }
  resetNoticeTimeout()
}

const downloadFile = (content: string, filename: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

const downloadSummary = () => downloadFile(summary.value, 'ringkasan-topsis.txt', 'text/plain;charset=utf-8')
const downloadCsv = () => downloadFile(buildTopsisCsv(criteria.value, results.value), 'hasil-topsis.csv', 'text/csv;charset=utf-8')

const methodologySteps = [
  'Saring batas kelayakan mutlak (Non-Compensatory Veto Gate)',
  'Normalisasi vektor & kalikan dengan bobot kriteria',
  'Ukur jarak Euclidean ke solusi ideal positif & negatif'
]
</script>

<template>
  <main class="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
    <header class="relative overflow-hidden rounded-3xl bg-[#023047] px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10">
      <div class="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[36px] border-[#219EBC]/20" />
      <div class="relative max-w-3xl space-y-4">
        <NuxtLink to="/" class="inline-flex items-center gap-2 text-sm text-[#8ECAE6] hover:text-white">
          ← Kembali ke portofolio
        </NuxtLink>
        <div class="inline-flex items-center gap-2 rounded-full border border-[#8ECAE6]/30 bg-white/5 px-3 py-1 text-xs font-semibold text-[#8ECAE6]">
          <span class="h-2 w-2 rounded-full bg-[#FFB703]" /> DECISION SUPPORT · HYBRID VETO + TOPSIS
        </div>
        <h1 class="text-3xl font-extrabold tracking-tight sm:text-5xl">
          Kalkulator <span class="text-[#FFB703]">TOPSIS</span>
        </h1>
        <p class="max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">
          Bandingkan beberapa alternatif berdasarkan kriteria berbobot dengan dukungan <strong>Ambang Veto Non-Kompensatoris</strong> untuk mencegah opsi tidak layak menang karena kompensasi nilai.
        </p>
        <a
          href="https://github.com/dianadi021/topsis"
          target="_blank"
          rel="noreferrer"
          class="inline-flex items-center gap-2 rounded-lg bg-[#FB8500] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#e87500]"
        >
          Lihat proyek sumber <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>

    <section aria-labelledby="referensi-topsis" class="rounded-2xl border border-[#8ECAE6]/50 bg-white p-5 shadow-sm dark:border-[#219EBC]/30 dark:bg-[#034363] sm:p-6">
      <h2 id="referensi-topsis" class="text-lg font-bold text-[#023047] dark:text-white">Latar belakang dan referensi</h2>
      <p class="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
        Tools (Website) ini merupakan pengembangan lanjut dari tugas akhir (skripsi) jurusan S1 - Informatika di Universitas AMIKOM Yogyakarta yang terinspirasi dari
        <a href="https://decision-radar.com/Topsis.html" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#219EBC] underline decoration-[#219EBC]/40 underline-offset-2 hover:text-[#FB8500]">Decision Radar Ez-TOPSIS</a>
        dan referensi rumus pada
        <a href="https://payahtidur.com/project/topsis" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#219EBC] underline decoration-[#219EBC]/40 underline-offset-2 hover:text-[#FB8500]">Buku Informatika</a>,
        kini dilengkapi gerbang <i>Non-Compensatory Hard Veto</i> agar kasus yang gagal memenuhi batas minimum/maksimum mutlak tidak mendominasi hasil.
      </p>
    </section>

    <section class="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <div class="space-y-6">
        <TopsisCriteriaCard
          :criteria="criteria"
          :total-weight="totalWeight"
          @add="addCriterion"
          @remove="confirmRemoveCriterion"
          @update-name="updateCriterionName"
          @update-weight="updateCriterionWeight"
          @update-impact="updateCriterionImpact"
          @update-veto="updateCriterionVeto"
        />

        <TopsisDecisionMatrix
          :criteria="criteria"
          :alternatives="alternatives"
          @add="addAlternative"
          @remove="confirmRemoveAlternative"
          @update-name="updateAlternativeName"
          @update-cell="updateCellValue"
        />
      </div>

      <TopsisResultsSidebar
        :state="calculation.state"
        :best="best"
        :results="results"
        @download-csv="downloadCsv"
      />
    </section>

    <TopsisSummaryNotepad
      :summary="summary"
      :notice="notice"
      @copy="copySummary"
      @download-txt="downloadSummary"
    />

    <section class="grid gap-4 sm:grid-cols-3">
      <article
        v-for="(step, index) in methodologySteps"
        :key="step"
        class="rounded-xl border border-[#8ECAE6]/50 bg-white p-4 dark:border-[#219EBC]/30 dark:bg-[#034363]"
      >
        <span class="text-xs font-bold text-[#FB8500]">LANGKAH 0{{ index + 1 }}</span>
        <p class="mt-2 text-sm font-medium">{{ step }}</p>
      </article>
    </section>
  </main>
</template>
