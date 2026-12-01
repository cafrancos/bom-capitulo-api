import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { execFile } from 'child_process';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { promisify } from 'util';

const run = promisify(execFile);

export interface ChatTurn {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Tamanho do contexto (tokens) em todas as chamadas. O padrão do Ollama (2048) truncaria instruções, perfil e
 * histórico. O valor é único porque a alteração do contexto força o recarregamento do modelo, operação custosa
 * em máquinas com pouca memória disponível.
 */
const CONTEXT_TOKENS = 4096;

/**
 * Integração com a IA generativa (RNF0044, item 1): Google Gemma executado localmente pelo Ollama.
 *
 * O modelo base (OLLAMA_BASE_MODEL, ex.: gemma3:1b) atende perguntas de fato e a classificação de pedidos;
 * as recomendações usam o modelo ajustado mais recente (bom-capitulo-chatbot-<n>).
 */
@Injectable()
export class OllamaService {

  private readonly logger = new Logger(OllamaService.name);
  private readonly url: string;
  private readonly cli: string;
  readonly baseModel: string;

  constructor(config: ConfigService) {
    this.url = (config.get<string>('OLLAMA_URL') ?? 'http://localhost:11434').replace(/\/$/, '');
    this.cli = config.get<string>('OLLAMA_CLI') ?? 'ollama';
    this.baseModel = config.get<string>('OLLAMA_BASE_MODEL') ?? 'gemma3:1b';
  }

  async chat(model: string, messages: ChatTurn[]): Promise<string> {
    const response = await this.request('/api/chat', {
      model,
      messages,
      stream: false,
      // Mantém o modelo em memória entre as requisições, evitando o custo de carga a cada pergunta
      keep_alive: '30m',
      options: { temperature: 0.4, num_ctx: CONTEXT_TOKENS, num_predict: 512 },
    });
    const text = (response as { message?: { content?: string } }).message?.content?.trim();
    if (!text) {
      throw new Error('O modelo não devolveu texto na resposta');
    }
    return text;
  }

  /** Guardrail, camada 2: extrai com o modelo base o objeto do pedido do cliente (ver guardrails.ts). */
  async extractRequest(prompt: string): Promise<string> {
    const response = await this.request('/api/chat', {
      model: this.baseModel,
      messages: [{ role: 'user', content: prompt }],
      stream: false,
      keep_alive: '30m',
      options: { temperature: 0, num_ctx: CONTEXT_TOKENS, num_predict: 12 },
    });
    return ((response as { message?: { content?: string } }).message?.content ?? '').trim().split('\n')[0];
  }

  /** Disponibilidade do Ollama e modelos instalados, para o painel administrativo. */
  async health(): Promise<{ running: boolean; baseModelInstalled: boolean; models: string[] }> {
    try {
      const response = await fetch(`${this.url}/api/tags`, { signal: AbortSignal.timeout(3000) });
      const { models = [] } = (await response.json()) as { models?: { name: string }[] };
      const names = models.map(model => model.name);
      const base = this.baseModel.includes(':') ? this.baseModel : `${this.baseModel}:latest`;
      return { running: true, baseModelInstalled: names.includes(base), models: names };
    } catch {
      return { running: false, baseModelInstalled: false, models: [] };
    }
  }

  /** Importa o modelo ajustado (GGUF) no Ollama, reutilizando o template e os parâmetros do modelo base. */
  async importTunedModel(name: string, folder: string, ggufFile: string): Promise<void> {
    const base = (await this.request('/api/show', { model: this.baseModel })) as { template?: string; parameters?: string };
    const parameters = (base.parameters ?? '')
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => `PARAMETER ${line}`);
    const modelfile = [
      // Caminho relativo ao Modelfile, criado na mesma pasta do GGUF
      `FROM ./${ggufFile}`,
      ...(base.template ? [`TEMPLATE """${base.template}"""`] : []),
      ...parameters,
    ].join('\n');

    const modelfilePath = join(folder, 'Modelfile');
    await writeFile(modelfilePath, modelfile, 'utf8');
    try {
      await run(this.cli, ['create', name, '-f', modelfilePath], { timeout: 15 * 60 * 1000, maxBuffer: 10 * 1024 * 1024 });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error('Comando "ollama" não encontrado: instale o Ollama (ollama.com) ou informe o caminho em OLLAMA_CLI');
      }
      throw new Error(`Falha ao importar o modelo no Ollama: ${(error as { stderr?: string }).stderr || (error as Error).message}`);
    }
    this.logger.log(`Modelo ajustado importado no Ollama: ${name}`);
  }

  private async request(path: string, body: object): Promise<unknown> {
    let response: Response;
    try {
      response = await fetch(`${this.url}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new Error(`Ollama não está rodando em ${this.url}: abra o Ollama e tente novamente`);
    }
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Ollama respondeu ${response.status}: ${detail}`);
    }
    return response.json();
  }

}
