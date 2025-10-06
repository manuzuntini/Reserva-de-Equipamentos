import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { pool } from './db.js'
dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

// LOG SIMPLES DE REQUISIÇÕES
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const ms = Date.now() - start
    const payload = req.method !== 'GET' ? { body: req.body } : {}
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${ms}ms`,
      payload
    )
  })
  next()
})

// Health
app.get('/api/health', (_, res) => res.json({ ok: true }))

// ---- Equipamentos ----

// LISTAR
app.get('/api/equipments', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, nome AS name, categoria AS type, numero_serie AS serial, status, observacoes AS notes
     FROM equipamento ORDER BY criado_em DESC`
  )
  res.json(rows)
})

// CRIAR
app.post('/api/equipments', async (req, res) => {
  const { id, name, type, serial, status = 'disponível', notes } = req.body || {}
  if (!id || !name || !type) return res.status(400).json({ error: 'Campos obrigatórios: id, name, type' })
  await pool.query(
    `INSERT INTO equipamento (id, nome, categoria, numero_serie, status, observacoes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, name, type, serial, status, notes]
  )
  res.status(201).json({ ok: true })
})

// ATUALIZAR
app.put('/api/equipments/:id', async (req, res) => {
  const { id } = req.params
  const { name, type, serial, status, notes } = req.body || {}
  if (!id) return res.status(400).json({ error: 'ID ausente na rota' })
  await pool.query(
    `UPDATE equipamento SET nome=?, categoria=?, numero_serie=?, status=?, observacoes=? WHERE id=?`,
    [name, type, serial, status, notes, id]
  )
  res.json({ ok: true })
})

// TOGGLE STATUS
app.post('/api/equipments/:id/toggle', async (req, res) => {
  const { id } = req.params
  if (!id) return res.status(400).json({ error: 'ID ausente na rota' })
  const [[row]] = await pool.query(`SELECT status FROM equipamento WHERE id=?`, [id])
  if (!row) return res.status(404).json({ error: 'Equipamento não encontrado' })
  const next = row.status === 'disponível' ? 'reservado' : 'disponível'
  await pool.query(`UPDATE equipamento SET status=? WHERE id=?`, [next, id])
  res.json({ ok: true, status: next })
})

// REMOVER
app.delete('/api/equipments/:id', async (req, res) => {
  const { id } = req.params
  if (!id || id === 'undefined' || id === 'null') {
    return res.status(400).json({ error: 'ID inválido para remoção' })
  }
  const [result] = await pool.query(`DELETE FROM equipamento WHERE id=?`, [id])
  res.json({ ok: true, affected: result.affectedRows })
})

// ---- Reservas (básico, opcional) ----

app.get('/api/reservations', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT r.id, r.equipamento_id, e.nome AS equipamento_nome, r.usuario_id, u.nome AS usuario_nome, u.email,
            r.inicio, r.fim, r.status
     FROM reserva r
     JOIN equipamento e ON e.id = r.equipamento_id
     JOIN usuario u ON u.id = r.usuario_id
     ORDER BY r.inicio DESC`
  )
  res.json(rows)
})

app.post('/api/reservations', async (req, res) => {
  const { equipamento_id, usuario_id, inicio, fim } = req.body || {}
  if (!equipamento_id || !usuario_id || !inicio || !fim) {
    return res.status(400).json({ error: 'Campos obrigatórios ausentes' })
  }
  const [conflicts] = await pool.query(
    `SELECT 1 FROM reserva WHERE equipamento_id=? AND status='ativa' AND NOT (fim <= ? OR inicio >= ?)`,
    [equipamento_id, inicio, fim]
  )
  if (conflicts.length) return res.status(409).json({ error: 'Equipamento já reservado no período' })
  await pool.query(
    `INSERT INTO reserva (equipamento_id, usuario_id, inicio, fim, status) VALUES (?, ?, ?, ?, 'ativa')`,
    [equipamento_id, usuario_id, inicio, fim]
  )
  await pool.query(`UPDATE equipamento SET status='reservado' WHERE id=?`, [equipamento_id])
  res.status(201).json({ ok: true })
})

app.post('/api/reservations/:id/close', async (req, res) => {
  const { id } = req.params
  const { status = 'concluída' } = req.body || {}
  if (!id) return res.status(400).json({ error: 'ID ausente na rota' })
  const [[row]] = await pool.query(`SELECT equipamento_id FROM reserva WHERE id=?`, [id])
  if (!row) return res.status(404).json({ error: 'Reserva não encontrada' })
  await pool.query(`UPDATE reserva SET status=? WHERE id=?`, [status, id])
  if (status !== 'ativa') await pool.query(`UPDATE equipamento SET status='disponível' WHERE id=?`, [row.equipamento_id])
  res.json({ ok: true })
})

const port = process.env.PORT || 5174
app.listen(port, () => console.log(`API rodando em http://localhost:${port}`))
