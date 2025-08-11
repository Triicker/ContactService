require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Habilita o CORS para permitir requisições de qualquer origem.
// Para produção, você pode restringir para o domínio do seu app.
app.use(cors());
app.use(express.json());

// Endpoint que o seu app Flutter vai chamar
app.get('/api/contacts', async (req, res) => {
  const { ZAPI_INSTANCE_ID, ZAPI_INSTANCE_TOKEN, ZAPI_CLIENT_TOKEN } = process.env;

  if (!ZAPI_INSTANCE_ID || !ZAPI_INSTANCE_TOKEN || !ZAPI_CLIENT_TOKEN) {
    return res.status(500).json({ error: 'Credenciais da API não configuradas no servidor.' });
  }

  // Permite que o cliente (app Flutter) defina a paginação via query params
  // Ex: /api/contacts?page=2&pageSize=50
  const page = req.query.page || 1;
  const pageSize = req.query.pageSize || 200;

  const zapiUrl = `https://api.z-api.io/instances/${ZAPI_INSTANCE_ID}/token/${ZAPI_INSTANCE_TOKEN}/contacts`;

  try {
    console.log(`Buscando contatos na Z-API... (Página: ${page}, Tamanho: ${pageSize})`);
    const response = await axios.get(zapiUrl, {
      params: {
        page,
        pageSize,
      },
      headers: {
        'client-token': ZAPI_CLIENT_TOKEN,
      },
    });
    console.log('Contatos recebidos com sucesso.');
    res.status(200).json(response.data);
  } catch (error) {
    console.error('Erro ao buscar contatos na Z-API:', error.response ? error.response.data : error.message);
    res.status(error.response?.status || 500).json({ 
        error: 'Falha ao comunicar com a API do WhatsApp.',
        details: error.response?.data 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor proxy rodando na porta ${PORT}`);
});
