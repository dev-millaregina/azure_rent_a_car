const express = require('express');
const cors = require('cors');
const { ServiceBusClient } = require('@azure/service-bus');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/locacao', async (req, res) => {
    const { nome, email, modelo, ano, tempoAluguel } = req.body;
    
    // 1. Busca a chave das variáveis de ambiente
    const connectionString = process.env.SERVICE_BUS_CONNECTION_STRING;
    const queueName = 'fila-locacao-auto-dio';

    // 2. Validação de segurança
    if (!connectionString) {
        console.error("ERRO: SERVICE_BUS_CONNECTION_STRING não configurada.");
        return res.status(500).json("Erro interno: Falha na configuração de conexão.");
    }

    const mensagemCorpo = {
        nome,
        email,
        modelo,
        ano,
        tempoAluguel,
        data: new Date().toISOString()
    };

    try {
        // 3. Conexão usando a string protegida
        const sbClient = new ServiceBusClient(connectionString);
        const sender = sbClient.createSender(queueName);

        await sender.sendMessages({
            body: mensagemCorpo,
            contentType: 'application/json',
            label: 'LocacaoAutomovel',
        });

        await sender.close();
        await sbClient.close();

        res.status(200).json('Locação processada e enviada para a fila com sucesso!');
        
    } catch (error) {
        console.error('Erro no Service Bus:', error);
        res.status(500).json('Erro ao processar a mensagem no barramento de serviço.');
    }
});

app.listen(3001, () => {
    console.log('Servidor rodando na porta 3001');
});