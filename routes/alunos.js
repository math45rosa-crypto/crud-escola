const express = require('express')
const router = express.Router()

// Array em memória com 2 exemplos
let nextId = 3
const alunos = [
  {
    id: 1,
    nome: "Ana Silva",
    email: "ana.silva@example.com",
    cpf: "11122233344",
    telefone: "11999990001",
    dataNascimento: "2000-05-10"
  },
  {
    id: 2,
    nome: "Bruno Costa",
    email: "bruno.costa@example.com",
    cpf: "22233344455",
    telefone: "11999990002",
    dataNascimento: "1999-11-23"
  }
]

// Helper para validação
function validarAluno(body) {
  const obrigatorios = ['nome','email','cpf','telefone','dataNascimento']
  for (const campo of obrigatorios) {
    if (!body[campo] || String(body[campo]).trim() === '') {
      return { ok: false, message: `Campo obrigatório: ${campo}` }
    }
  }
  return { ok: true }
}

// Evita duplicação de email/cpf
function existeDuplicado(campo, valor, ignoreId = null) {
  return alunos.some(a => a[campo] === valor && a.id !== ignoreId)
}

// --- ENDPOINTS --- //

// Listar todos
router.get('/', (req, res) => {
  res.json(alunos)
})

// Buscar por ID
router.get('/:id', (req, res) => {
  const id = Number(req.params.id)
  const aluno = alunos.find(a => a.id === id)
  if (!aluno) return res.status(404).json({ error: 'Aluno não encontrado' })
  res.json(aluno)
})

// Criar novo
router.post('/', (req, res) => {
  const body = req.body
  const v = validarAluno(body)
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
    dataNascimento: body.dataNascimento.trim()
  }
  alunos.push(novo)
  res.status(201).json(novo)
})

// Atualizar
router.put('/:id', (req, res) => {
  const id = Number(req.params.id)
  const idx = alunos.findIndex(a => a.id === id)
  if (idx === -1) return res.status(404).json({ error: 'Aluno não encontrado' })

  const body = req.body
  const v = validarAluno(body)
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
    dataNascimento: body.dataNascimento.trim()
  }
  alunos[idx] = atualizado
  res.json(atualizado)
})

// Deletar
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id)
  const idx = alunos.findIndex(a => a.id === id)
  if (idx === -1) return res.status(404).json({ error: 'Aluno não encontrado' })

  const removido = alunos.splice(idx, 1)[0]
  res.json({ message: 'Aluno removido', aluno: removido })
})

module.exports = router