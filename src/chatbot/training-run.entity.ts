import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import type { TrainingMetrics } from './kaggle.service';

export type TrainingRunStatus = 'RUNNING' | 'SUCCEEDED' | 'FAILED';
export type TrainingTrigger = 'MANUAL' | 'AUTO';

/** Registro de cada execução de ajuste fino com dados de vendas e feedback (RNF0044, item 3). */
@Entity('chatbot_training_runs')
export class TrainingRun {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  status: TrainingRunStatus;

  /** MANUAL: disparado pelo administrador; AUTO: disparado pelo volume de dados novos. */
  @Column({ type: 'varchar' })
  trigger: TrainingTrigger;

  /** Modelo base submetido ao ajuste fino (ex.: unsloth/gemma-3-1b-it). */
  @Column({ type: 'varchar' })
  baseModel: string;

  /** Notebook do Kaggle que executou o treinamento (usuario/notebook); `jobUrl` aponta para o log. */
  @Column({ type: 'varchar', nullable: true })
  jobName: string | null;

  @Column({ type: 'varchar', nullable: true })
  jobUrl: string | null;

  /** Pasta local com o dataset, o script submetido e o modelo ajustado baixado. */
  @Column({ type: 'varchar', nullable: true })
  datasetPath: string | null;

  /** Nome do modelo ajustado no Ollama, adotado pelo chatbot após a conclusão. */
  @Column({ type: 'varchar', nullable: true })
  tunedModel: string | null;

  /** Métricas do treinamento, incluindo a perda (loss) de treino e de validação. */
  @Column({ type: 'jsonb', nullable: true })
  metrics: TrainingMetrics | null;

  /** Data de corte: vendas e feedback registrados até este instante compõem o dataset. */
  @Column({ type: 'timestamptz' })
  dataCutoff: Date;

  @Column({ type: 'int' })
  ordersUsed: number;

  @Column({ type: 'int' })
  feedbackUsed: number;

  // Quantidade de exemplos por origem
  @Column({ type: 'int' })
  trainingExamples: number;

  @Column({ type: 'int' })
  validationExamples: number;

  @Column({ type: 'int' })
  salesExamples: number;

  @Column({ type: 'int' })
  feedbackExamples: number;

  @Column({ type: 'int' })
  catalogExamples: number;

  @Column({ type: 'int', default: 0 })
  guardrailExamples: number;

  /** Versão do formato de prompt usada no treinamento (ver PROMPT_VERSION em prompts.ts). */
  @Column({ type: 'int', default: 1 })
  promptVersion: number;

  @Column({ type: 'text', nullable: true })
  error: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

}
