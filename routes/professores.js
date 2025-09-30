const express = require('express')
const router = express.Router()

// Array em memória com 2 exemplos
let nextId = 3
const professores = [
  {
    id: 1,
    nome: "Carlos Almeida",
    email: "carlos.almeida@example.com",
    cpf: "12345678901",
    telefone: "11988880001",
    materia: "Matemática"
  },
  {
    id: 2,
    nome: "Fernanda Souza",
    email: "fernanda.souza@example.com",
    cpf: "98765432100",
    telefone: "11988880002",
    materia: "Português"
  }
]

// Helper para validação
function validarProfessor(body) {
  const obrigatorios = ['nome','email','cpf','telefone','materia']
  for (const campo of obrigatorios) {
    if (!body[campo] || String(body[campo]).trim() === '') {
      return { ok: false, message: `Campo obrigatório: ${campo}` }
    }
  }
  return { ok: true }
}

// Evita duplicação de email/cpf
function existeDuplicado(campo, valor, ignoreId = null) {
  return professores.some(p => p[campo] === valor && p.id !== ignoreId)
}

// --- ENDPOINTS --- //

// Listar todos
router.get('/', (req, res) => {
  res.json(professores)
})

// Buscar por ID
router.get('/:id', (req, res) => {
  const id = Number(req.params.id)
  const professor = professores.find(p => p.id === id)
  if (!professor) return res.status(404).json({ error: 'Professor não encontrado' })
  res.json(professor)
})

// Criar novo
router.post('/', (req, res) => {
  const body = req.body
  const v = validarProfessor(body)
  if (!v.ok) return res.status(400).json({ error: v.message })

  if (existeDuplicado('cpf', body.cpf)) {
    return res.status(409).json({ error: 'CPF já cadastrado' })
  }
  if (existeDuplicado('email', body.email)) {
    return res.status(409).json({ error: 'Email já cadastrado' })
  }

  const novo = {
    id: nextId++,
    nome: body.nome.trim(),
    email: body.email.trim(),
    cpf: body.cpf.trim(),
    telefone: body.telefone.trim(),
    materia: body.materia.trim()
  }
  professores.push(novo)
  res.status(201).json(novo)
})

// Atualizar
router.put('/:id', (req, res) => {
  const id = Number(req.params.id)
  const idx = professores.findIndex(p => p.id === id)
  if (idx === -1) return res.status(404).json({ error: 'Professor não encontrado' })

  const body = req.body
  const v = validarProfessor(body)
  if (!v.ok) return res.status(400).json({ error: v.message })

  if (existeDuplicado('cpf', body.cpf, id)) {
    return res.status(409).json({ error: 'CPF já cadastrado' })
  }
  if (existeDuplicado('email', body.email, id)) {
    return res.status(409).json({ error: 'Email já cadastrado' })
  }

  const atualizado = {
    id,
    nome: body.nome.trim(),
    email: body.email.trim(),
    cpf: body.cpf.trim(),
    telefone: body.telefone.trim(),
    materia: body.materia.trim()
  }
  professores[idx] = atualizado
  res.json(atualizado)
})

// Deletar
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id)
  const idx = professores.findIndex(p => p.id === id)
  if (idx === -1) return res.status(404).json({ error: 'Professor não encontrado' })

  const removido = professores.splice(idx, 1)[0]
  res.json({ message: 'Professor removido', professor: removido })
})

module.exports = router
