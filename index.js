const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

// Membro 1 - rota de alunos
const alunosRouter = require('./routes/alunos')
app.use('/alunos', alunosRouter)

// TODO: Membro 2 - professores
const professoresRouter = require('./routes/professores')
app.use('/professores', professoresRouter)

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000')
})
