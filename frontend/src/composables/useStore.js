import { ref, watch, computed } from 'vue'
import {
  listEquipments,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  toggleEquipmentStatus
} from '../api/equipments'

const KEY = 'equipments_v1'

// util: mantém só itens válidos (com id)
function sanitizeList(list) {
  if (!Array.isArray(list)) return []
  return list.filter(x => x && typeof x.id === 'string' && x.id.length > 0)
}

export function useStore () {
  const equipamentos = ref([])
  const loaded = ref(false)

  function loadFromLocal () {
    try {
      const raw = localStorage.getItem(KEY)
      const parsed = raw ? JSON.parse(raw) : []
      equipamentos.value = sanitizeList(parsed)
    } catch (e) {
      console.warn('[store] falha ao ler localStorage', e)
      equipamentos.value = []
    }
  }

  async function load () {
    loadFromLocal()
    try {
      const server = await listEquipments()
      console.log('[store] GET /equipments →', server)
      equipamentos.value = sanitizeList(server)
      localStorage.setItem(KEY, JSON.stringify(equipamentos.value))
    } catch (e) {
      console.warn('[store] API indisponível, usando cache localStorage.')
    } finally {
      loaded.value = true
    }
  }

  async function create (item) {
    const id = crypto.randomUUID()
    const payload = { id, ...item }
    try {
      console.log('[store] POST /equipments', payload)
      await createEquipment(payload)
      await load()
    } catch (e) {
      console.error('[store] falha POST, salvando local', e)
      equipamentos.value = sanitizeList([...equipamentos.value, payload])
      localStorage.setItem(KEY, JSON.stringify(equipamentos.value))
    }
  }

  async function update (id, patch) {
    if (!id) throw new Error('update: id ausente')
    const cur = equipamentos.value.find(e => e.id === id) || {}
    const next = { ...cur, ...patch, id }
    try {
      console.log('[store] PUT /equipments/:id', id, next)
      await updateEquipment(id, next)
      await load()
    } catch (e) {
      console.error('[store] falha PUT, aplicando local', e)
      const idx = equipamentos.value.findIndex(e => e.id === id)
      if (idx >= 0) equipamentos.value[idx] = next
      equipamentos.value = sanitizeList(equipamentos.value)
      localStorage.setItem(KEY, JSON.stringify(equipamentos.value))
    }
  }

  async function removeById (id) {
    if (!id) {
      console.error('[store] removeById: id ausente')
      throw new Error('removeById: id ausente')
    }
    try {
      console.log('[store] DELETE /equipments/:id', id)
      await deleteEquipment(id)
      await load()
    } catch (e) {
      console.error('[store] falha DELETE, removendo local', e)
      equipamentos.value = sanitizeList(equipamentos.value.filter(e => e.id !== id))
      localStorage.setItem(KEY, JSON.stringify(equipamentos.value))
    }
  }

  async function toggle (id) {
    if (!id) {
      console.error('[store] toggle: id ausente')
      return
    }
    try {
      console.log('[store] POST /equipments/:id/toggle', id)
      await toggleEquipmentStatus(id)
      await load()
    } catch (e) {
      console.error('[store] falha TOGGLE, alternando local', e)
      const idx = equipamentos.value.findIndex(e => e.id === id)
      if (idx >= 0) {
        const next = equipamentos.value[idx].status === 'disponível' ? 'reservado' : 'disponível'
        equipamentos.value[idx] = { ...equipamentos.value[idx], status: next }
        localStorage.setItem(KEY, JSON.stringify(equipamentos.value))
      }
    }
  }

  watch(equipamentos, (v) => localStorage.setItem(KEY, JSON.stringify(v)), { deep: true })
  const count = computed(() => equipamentos.value.length)
  return { equipamentos, loaded, load, create, update, removeById, toggle, count }
}
