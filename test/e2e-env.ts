// Os testes e2e usam um banco próprio, recriado a cada execução (ver e2e-global-setup.ts).
// Variáveis de ambiente têm precedência sobre o .env no ConfigModule.
export const TEST_DB_NAME = 'bomcapitulo_test';

process.env.DB_NAME = TEST_DB_NAME;

// RN0037 - nos testes e2e do backend a validação do pagamento é disparada pelo próprio teste
process.env.PAYMENT_VALIDATION_AUTO = 'false';

// RNF0044 - nos testes e2e o ajuste fino do chatbot não é verificado em segundo plano
process.env.CHATBOT_TRAINING_AUTO = 'false';

// RF0013 - a inativação automática de livros não roda em segundo plano nos testes
process.env.BOOK_AUTO_INACTIVATION = 'false';
