import { TelegramClient } from 'telegram';
import { StringSession } from 'telegram/sessions/index.js';
import { NewMessage } from 'telegram/events/index.js';
import dotenv from 'dotenv';
import input from 'input';

dotenv.config();

// Configurações
const API_ID = parseInt(process.env.API_ID);
const API_HASH = process.env.API_HASH;
const PHONE_NUMBER = process.env.PHONE_NUMBER;
const STRING_SESSION = process.env.STRING_SESSION || '';
const MAX_PRICE = parseFloat(process.env.MAX_PRICE) || 4000;

// Palavras-chave para buscar
const KEYWORDS = (process.env.KEYWORDS || 'g15,i7,3050,rtx 3050,dell g15,notebook gamer')
  .split(',')
  .map(k => k.trim().toLowerCase());

// Grupos para monitorar (se especificado)
const MONITOR_GROUPS = process.env.MONITOR_GROUPS 
  ? process.env.MONITOR_GROUPS.split(',').map(id => parseInt(id.trim()))
  : null;

class PromoBot {
  constructor() {
    this.client = null;
    this.session = new StringSession(STRING_SESSION);
    this.foundPromos = new Set(); // Para evitar notificar a mesma promo múltiplas vezes
  }

  async start() {
    console.log('🤖 Iniciando bot de promoções...');

    // Criar cliente do Telegram
    this.client = new TelegramClient(this.session, API_ID, API_HASH, {
      connectionRetries: 5,
    });

    // Conectar
    await this.client.start({
      phoneNumber: async () => PHONE_NUMBER,
      password: async () => await input.text('Digite sua senha 2FA (se tiver): '),
      phoneCode: async () => await input.text('Digite o código que você recebeu: '),
      onError: (err) => console.error('❌ Erro:', err),
    });

    console.log('✅ Conectado ao Telegram!');

    // Salvar session string para próximas execuções
    const sessionString = this.client.session.save();
    if (!STRING_SESSION) {
      console.log('\n📝 IMPORTANTE: Adicione esta linha no seu arquivo .env:');
      console.log(`STRING_SESSION=${sessionString}\n`);
    }

    // Buscar informações do usuário
    const me = await this.client.getMe();
    console.log(`👤 Logado como: ${me.firstName} ${me.lastName || ''} (@${me.username || 'sem username'})`);

    // Listar grupos/canais que o usuário participa
    await this.listGroups();

    // Adicionar handler para novas mensagens
    this.client.addEventHandler(this.handleNewMessage.bind(this), new NewMessage({}));

    console.log('👀 Monitorando mensagens...\n');
    console.log('⚙️  Configuração:');
    console.log(`   - Preço máximo: R$ ${MAX_PRICE}`);
    console.log(`   - Palavras-chave: ${KEYWORDS.join(', ')}`);
    if (MONITOR_GROUPS) {
      console.log(`   - Grupos específicos: ${MONITOR_GROUPS.join(', ')}`);
    } else {
      console.log(`   - Monitorando: TODOS os grupos e canais`);
    }
    console.log('\n🔍 Aguardando promoções...\n');
  }

  async listGroups() {
    try {
      const dialogs = await this.client.getDialogs({ limit: 100 });
      
      console.log('\n📋 Grupos/Canais disponíveis para monitorar:');
      console.log('=' .repeat(60));
      
      for (const dialog of dialogs) {
        if (dialog.isGroup || dialog.isChannel) {
          const chatId = dialog.id?.toString();
          const name = dialog.title || dialog.name || 'Sem nome';
          console.log(`   ID: ${chatId} | ${name}`);
        }
      }
      console.log('=' .repeat(60));
      console.log('💡 Para monitorar grupos específicos, adicione os IDs no .env\n');
    } catch (error) {
      console.error('Erro ao listar grupos:', error);
    }
  }

  async handleNewMessage(event) {
    try {
      const message = event.message;
      
      // Ignorar mensagens sem texto
      if (!message.text) return;

      const text = message.text.toLowerCase();
      const chatId = message.chatId?.toString();

      // Se grupos específicos foram configurados, filtrar
      if (MONITOR_GROUPS && !MONITOR_GROUPS.includes(parseInt(chatId))) {
        return;
      }

      // Verificar se a mensagem contém palavras-chave
      const hasKeyword = KEYWORDS.some(keyword => text.includes(keyword));
      if (!hasKeyword) return;

      // Buscar preços na mensagem (formatos: R$ 3500, R$3500, 3500,00, 3.500)
      const priceRegex = /R\$?\s*(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?)/gi;
      const prices = [];
      let match;

      while ((match = priceRegex.exec(message.text)) !== null) {
        const priceStr = match[1].replace(/\./g, '').replace(',', '.');
        const price = parseFloat(priceStr);
        if (!isNaN(price) && price > 500 && price < 20000) {
          prices.push(price);
        }
      }

      // Se não encontrou preço com R$, tentar apenas números
      if (prices.length === 0) {
        const simplePrice = /(\d{4,5})[,.]?\d{0,2}/g;
        while ((match = simplePrice.exec(message.text)) !== null) {
          const price = parseFloat(match[1]);
          if (price > 1500 && price < 15000) {
            prices.push(price);
          }
        }
      }

      // Se encontrou preço e está abaixo do máximo
      const minPrice = prices.length > 0 ? Math.min(...prices) : null;
      
      if (minPrice && minPrice <= MAX_PRICE) {
        // Criar ID único para evitar duplicatas
        const promoId = `${chatId}_${message.id}`;
        
        if (this.foundPromos.has(promoId)) return;
        this.foundPromos.add(promoId);

        // Limpar cache antigo (manter apenas últimas 100 promos)
        if (this.foundPromos.size > 100) {
          const toDelete = Array.from(this.foundPromos).slice(0, 20);
          toDelete.forEach(id => this.foundPromos.delete(id));
        }

        await this.notifyPromo(message, minPrice);
      }

    } catch (error) {
      console.error('Erro ao processar mensagem:', error);
    }
  }

  async notifyPromo(message, price) {
    try {
      // Pegar informações do chat
      const chat = await message.getChat();
      const chatName = chat.title || chat.firstName || 'Chat privado';
      
      // Pegar informações do sender
      const sender = await message.getSender();
      const senderName = sender ? 
        (sender.firstName + (sender.lastName ? ' ' + sender.lastName : '')) : 
        'Desconhecido';

      // Criar mensagem de notificação
      const notification = `
🎉 *PROMOÇÃO ENCONTRADA!* 🎉

💰 *Preço: R$ ${price.toFixed(2)}*
📱 Grupo: ${chatName}
👤 Enviado por: ${senderName}
🕒 ${new Date().toLocaleString('pt-BR')}

📝 *Mensagem:*
${message.text.substring(0, 500)}${message.text.length > 500 ? '...' : ''}

🔗 Link: https://t.me/c/${message.chatId?.toString().replace('-100', '')}/${message.id}
      `.trim();

      // Log no console
      console.log('\n' + '='.repeat(60));
      console.log(notification.replace(/\*/g, ''));
      console.log('='.repeat(60) + '\n');

      // Enviar notificação para "Mensagens Salvas" (Saved Messages)
      await this.client.sendMessage('me', {
        message: notification,
        parseMode: 'md',
      });

      // Tocar beep no terminal (opcional)
      process.stdout.write('\x07');

    } catch (error) {
      console.error('Erro ao enviar notificação:', error);
    }
  }
}

// Iniciar o bot
const bot = new PromoBot();
bot.start().catch(console.error);

// Manter o processo rodando
process.on('SIGINT', async () => {
  console.log('\n\n👋 Encerrando bot...');
  process.exit(0);
});
