require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB conectado'))
  .catch(err => console.error('Erro ao conectar:', err));

const Cliente = mongoose.model('Cliente', new mongoose.Schema({
  nome: { type: String, required: true },
  telefone: String,
  ativo: { type: Boolean, default: true },
  criadoEm: { type: Date, default: Date.now }
}), 'clientes');

const Produto = mongoose.model('Produto', new mongoose.Schema({
  categoria: { type: String, enum: ['Lanche', 'Bebida', 'Sobremesa'], required: true },
  nome: { type: String, required: true },
  descricao: String,
  ingredientes: [String],
  volume_ml: Number,
  preco: { type: Number, required: true },
  estoque: { type: Number, default: 0 }
}), 'produtos');

const Pedido = mongoose.model('Pedido', new mongoose.Schema({
  cliente: { id: mongoose.Schema.Types.ObjectId, nome: String },
  dataPedido: { type: Date, default: Date.now },
  status: { type: String, enum: ['ABERTO', 'FINALIZADO', 'CANCELADO'], default: 'ABERTO' },
  itens: [{
    produto: String,
    quantidade: Number,
    precoUnitario: Number,
    subtotal: Number
  }],
  valorTotal: Number
}), 'pedidos');

function crud(rota, Model) {
  app.post(`/${rota}`, async (req, res) => {
    try { res.status(201).json(await Model.create(req.body)); }
    catch (e) { res.status(400).json({ erro: e.message }); }
  });

  app.get(`/${rota}`, async (req, res) => {
    try { res.json(await Model.find(req.query)); }
    catch (e) { res.status(400).json({ erro: e.message }); }
  });

  app.get(`/${rota}/:id`, async (req, res) => {
    try {
      const doc = await Model.findById(req.params.id);
      doc ? res.json(doc) : res.status(404).json({ erro: 'Não encontrado' });
    } catch (e) { res.status(400).json({ erro: 'ID inválido' }); }
  });

  app.put(`/${rota}/:id`, async (req, res) => {
    try {
      const doc = await Model.findOneAndReplace({ _id: req.params.id }, req.body, { new: true });
      doc ? res.json(doc) : res.status(404).json({ erro: 'Não encontrado' });
    } catch (e) { res.status(400).json({ erro: e.message }); }
  });

  app.patch(`/${rota}/:id`, async (req, res) => {
    try {
      const doc = await Model.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
      doc ? res.json(doc) : res.status(404).json({ erro: 'Não encontrado' });
    } catch (e) { res.status(400).json({ erro: e.message }); }
  });

  app.delete(`/${rota}/:id`, async (req, res) => {
    try {
      const doc = await Model.findByIdAndDelete(req.params.id);
      doc ? res.json({ mensagem: 'Removido', id: req.params.id })
          : res.status(404).json({ erro: 'Não encontrado' });
    } catch (e) { res.status(400).json({ erro: 'ID inválido' }); }
  });
}

crud('clientes', Cliente);
crud('produtos', Produto);
crud('pedidos', Pedido);

app.listen(process.env.PORT, () =>
  console.log(`API rodando em http://localhost:${process.env.PORT}`));