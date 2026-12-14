# API da Lanchonete do Zé

API em Node.js para cadastrar clientes, manter o cardápio e acompanhar pedidos. O Express recebe as requisições HTTP e o Mongoose acessa as coleções `clientes`, `produtos` e `pedidos` no MongoDB.

## Execução local

Use Node.js 20.19.0 ou superior, npm e uma instância do MongoDB local ou no Atlas. Na pasta que contém `package.json`, instale as dependências com `npm ci`.

Crie um arquivo `.env` na mesma pasta. Para usar o MongoDB local, com o serviço em execução, configure assim:

```dotenv
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/lanchonete_ze
```

No Atlas, use a string de conexão do cluster com o banco `lanchonete_ze`. Mantenha `.env` e `node_modules/` fora do Git.

Inicie o servidor com `npm run dev` para reiniciar automaticamente após alterações ou com `node server.js` para executar sem o nodemon. Aguarde a mensagem **MongoDB conectado** e teste em outro terminal:

```bash
curl http://localhost:3000/produtos
```

Uma lista vazia (`[]`) indica que ainda não há produtos cadastrados.

## Demonstração com dados de exemplo

Em um banco de teste vazio, abra `lanchonete.mongodb.js` como MongoDB Playground no VS Code, usando a extensão MongoDB conectada à mesma instância da API. Execute uma única vez o trecho de `use('lanchonete_ze')` até o fim de `db.pedidos.insertMany(...)`, antes de `// READ`. Repetir as inserções pode duplicar registros.

> **Atenção:** executar o arquivo inteiro também altera o preço do X-Burger do Zé de R$ 18,00 para R$ 19,50 e exclui o cadastro de Carlos Eduardo. O pedido dele continua na coleção de pedidos.

Com os dados iniciais, consulte as bebidas e depois os pedidos em aberto:

```bash
curl 'http://localhost:3000/produtos?categoria=Bebida'
curl 'http://localhost:3000/pedidos?status=ABERTO'
```

A primeira consulta retorna o **Refrigerante Lata**, de 350 ml, por R$ 6,00. A segunda retorna o pedido de **Carlos Eduardo**, um pudim de R$ 10,00. O pedido de Ana Paula, com um X-Burger e dois refrigerantes, soma R$ 30,00 e fica fora do resultado porque está `FINALIZADO`.

## Referência das rotas

A função `crud` de `server.js` registra as mesmas seis operações para cada coleção. Substitua `:recurso` por `clientes`, `produtos` ou `pedidos` e `:id` pelo valor de `_id` retornado pela API. Envie os corpos em JSON com `Content-Type: application/json`.

| Método | Caminho | Ação | Resposta de sucesso |
| --- | --- | --- | --- |
| POST | `/:recurso` | Cria um registro | 201 · documento criado |
| GET | `/:recurso` | Lista registros com filtros opcionais | 200 · lista |
| GET | `/:recurso/:id` | Busca pelo identificador | 200 · documento |
| PUT | `/:recurso/:id` | Substitui o documento | 200 · documento substituído |
| PATCH | `/:recurso/:id` | Atualiza os campos enviados | 200 · documento atualizado |
| DELETE | `/:recurso/:id` | Exclui o documento | 200 · mensagem e identificador |

Os filtros da URL são enviados a `Model.find(req.query)`. Por exemplo, `GET /clientes?ativo=true` lista clientes ativos. Para mudar só o estoque, prefira PATCH. Com PUT, campos omitidos podem desaparecer ou voltar aos valores padrão.

### Campos dos documentos

| Coleção | Campos e regras |
| --- | --- |
| Clientes | `nome` obrigatório, `telefone` como texto, `ativo` inicialmente `true` e `criadoEm` com a data atual. |
| Produtos | `nome`, `preco` e `categoria` obrigatórios. Categorias aceitas na criação: `Lanche`, `Bebida` e `Sobremesa`. O estoque começa em zero. Também aceita `descricao`, `ingredientes` (lista de textos) e `volume_ml`. |
| Pedidos | `cliente` com `nome` e `id` opcional do tipo ObjectId, `dataPedido` com a data atual, `itens` e `valorTotal`. O status começa em `ABERTO` e também aceita `FINALIZADO` ou `CANCELADO`. |

### Cadastrar um produto e ajustar o estoque

```bash
curl -X POST http://localhost:3000/produtos \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Suco de caju","categoria":"Bebida","volume_ml":300,"preco":7,"estoque":12}'
```

Copie o `_id` da resposta e substitua `ID_DO_PRODUTO` no comando abaixo.

```bash
curl -X PATCH http://localhost:3000/produtos/ID_DO_PRODUTO \
  -H 'Content-Type: application/json' \
  -d '{"estoque":10}'
```

### Registrar um pedido

```bash
curl -X POST http://localhost:3000/pedidos \
  -H 'Content-Type: application/json' \
  -d '{
    "cliente": {"nome": "Ana Paula"},
    "itens": [
      {"produto": "Refrigerante Lata", "quantidade": 2, "precoUnitario": 6, "subtotal": 12}
    ],
    "valorTotal": 12
  }'
```

O novo pedido aparece em `GET /pedidos?status=ABERTO` porque o corpo omitiu o status. **Quem envia o pedido deve calcular os subtotais e o total.** A API salva os valores recebidos sem conferir a soma e sem descontar o estoque. Os dados do cliente e dos itens ficam no próprio pedido.

### Erros

| Código | Quando ocorre | Exemplo de resposta |
| --- | --- | --- |
| 400 | Identificador inválido em uma busca por ID ou falha de validação na criação | `{"erro":"ID inválido"}` para uma busca com ID malformado |
| 404 | Identificador válido sem documento correspondente | `{"erro":"Não encontrado"}` |

Na versão atual, as rotas não exigem autenticação e o PATCH não ativa os validadores de atualização do Mongoose. Use um ambiente de teste com dados fictícios.
