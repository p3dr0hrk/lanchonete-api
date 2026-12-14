use('lanchonete_ze');

db.createCollection('clientes');
db.createCollection('produtos');
db.createCollection('pedidos');

db.clientes.insertMany([
  { nome: 'Ana Paula', telefone: '83999991111', ativo: true, criadoEm: new Date() },
  { nome: 'Carlos Eduardo', telefone: '83999992222', ativo: true, criadoEm: new Date() }
]);

db.produtos.insertMany([
  { categoria: 'Lanche', nome: 'X-Burger do Zé', descricao: 'Pão, hambúrguer artesanal 150g, queijo e maionese da casa', ingredientes: ['pão', 'hambúrguer', 'queijo', 'maionese'], preco: 18.00, estoque: 23 },
  { categoria: 'Bebida', nome: 'Refrigerante Lata', volume_ml: 350, preco: 6.00, estoque: 58 },
  { categoria: 'Sobremesa', nome: 'Pudim de Leite Condensado', preco: 10.00, estoque: 11 }
]);

db.pedidos.insertMany([
  { cliente: { nome: 'Ana Paula' }, status: 'FINALIZADO', dataPedido: new Date(),
    itens: [
      { produto: 'X-Burger do Zé', quantidade: 1, precoUnitario: 18, subtotal: 18 },
      { produto: 'Refrigerante Lata', quantidade: 2, precoUnitario: 6, subtotal: 12 }
    ], valorTotal: 30 },
  { cliente: { nome: 'Carlos Eduardo' }, status: 'ABERTO', dataPedido: new Date(),
    itens: [{ produto: 'Pudim de Leite Condensado', quantidade: 1, precoUnitario: 10, subtotal: 10 }],
    valorTotal: 10 }
]);

// READ
db.pedidos.find({ status: 'ABERTO' });
db.produtos.find({ categoria: 'Bebida' });

// UPDATE
db.produtos.updateOne({ nome: 'X-Burger do Zé' }, { $set: { preco: 19.5 } });

// DELETE
db.clientes.deleteOne({ nome: 'Carlos Eduardo' });
