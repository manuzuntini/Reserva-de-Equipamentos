import api from './http'

export async function listEquipments () {
  const { data } = await api.get('/equipments')
  return data
}
export async function createEquipment (payload) {
  await api.post('/equipments', payload)
}
export async function updateEquipment (id, payload) {
  await api.put(`/equipments/${id}`, payload)
}
export async function deleteEquipment (id) {
  await api.delete(`/equipments/${id}`)
}
export async function toggleEquipmentStatus (id) {
  await api.post(`/equipments/${id}/toggle`)
}
