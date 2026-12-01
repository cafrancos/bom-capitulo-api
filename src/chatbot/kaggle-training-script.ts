/**
 * Gerador do script Python executado no Kaggle (GPU T4) para o ajuste fino do Gemma com Unsloth (LoRA).
 *
 * Os dados de treinamento são embutidos no script. Ao final, a execução grava o modelo ajustado em GGUF
 * (formato importado pelo Ollama) e o metrics.json, que identifica o treinamento e registra as perdas.
 */

export const TUNED_GGUF_FILE = 'bom-capitulo-chatbot.gguf';
export const METRICS_FILE = 'metrics.json';

export interface TrainingScriptInput {
  runId: number;
  baseModel: string;
  epochs: number;
  systemInstruction: string;
  /** Pares [mensagem do usuário, resposta esperada]. */
  training: [string, string][];
  validation: [string, string][];
}

export function buildTrainingScript(input: TrainingScriptInput): string {
  const data = Buffer.from(JSON.stringify({
    system: input.systemInstruction,
    train: input.training,
    validation: input.validation,
  }), 'utf8').toString('base64');

  return `# Ajuste fino do chatbot da Bom Capítulo (RNF0044) - treinamento #${input.runId}
# Gerado automaticamente pela API com os dados de vendas e o feedback registrado no chat.
import subprocess, sys
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "unsloth"], check=True)

import base64, glob, json, os, shutil
# A conversão para GGUF compila o llama.cpp na pasta atual: fica fora da pasta de saída do Kaggle
os.chdir("/tmp")

from unsloth import FastModel
from unsloth.chat_templates import get_chat_template, train_on_responses_only
from datasets import Dataset
from trl import SFTTrainer, SFTConfig

RUN_ID = ${input.runId}
BASE_MODEL = ${JSON.stringify(input.baseModel)}
EPOCHS = ${input.epochs}
OUTPUT = "/kaggle/working"
DATA = json.loads(base64.b64decode("${data}").decode("utf-8"))

model, tokenizer = FastModel.from_pretrained(
    model_name=BASE_MODEL, max_seq_length=4096, load_in_4bit=False, full_finetuning=False,
)
model = FastModel.get_peft_model(
    model, finetune_vision_layers=False, finetune_language_layers=True,
    finetune_attention_modules=True, finetune_mlp_modules=True,
    r=16, lora_alpha=16, lora_dropout=0, bias="none", random_state=3407,
)
tokenizer = get_chat_template(tokenizer, chat_template="gemma3")

# As instruções do assistente vão no início da mensagem do usuário, como o chat faz nas conversas
def to_dataset(pairs):
    texts = []
    for user, assistant in pairs:
        messages = [
            {"role": "user", "content": DATA["system"] + "\\n\\n" + user},
            {"role": "assistant", "content": assistant},
        ]
        text = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=False)
        texts.append(text.removeprefix("<bos>"))
    return Dataset.from_dict({"text": texts})

train_dataset = to_dataset(DATA["train"])
eval_dataset = to_dataset(DATA["validation"]) if DATA["validation"] else None

trainer = SFTTrainer(
    model=model, tokenizer=tokenizer, train_dataset=train_dataset, eval_dataset=eval_dataset,
    args=SFTConfig(
        dataset_text_field="text", per_device_train_batch_size=2, gradient_accumulation_steps=4,
        warmup_steps=5, num_train_epochs=EPOCHS, learning_rate=2e-4, logging_steps=5,
        optim="adamw_8bit", weight_decay=0.01, lr_scheduler_type="linear", seed=3407,
        output_dir="/tmp/checkpoints", save_strategy="no", report_to="none",
        eval_strategy="epoch" if eval_dataset is not None else "no",
    ),
)
# O modelo aprende somente as respostas do assistente
trainer = train_on_responses_only(trainer, instruction_part="<start_of_turn>user\\n", response_part="<start_of_turn>model\\n")
result = trainer.train()

metrics = {
    "runId": RUN_ID, "baseModel": BASE_MODEL, "epochs": EPOCHS,
    "trainExamples": len(DATA["train"]), "validationExamples": len(DATA["validation"]),
    "trainLoss": result.training_loss,
}
if eval_dataset is not None:
    metrics["validationLoss"] = trainer.evaluate().get("eval_loss")

model.save_pretrained_gguf("/tmp/gguf", tokenizer, quantization_method="q4_k_m")
candidates = [
    path for path in glob.glob("/tmp/gguf*/**/*.gguf", recursive=True) + glob.glob("/tmp/*.gguf")
    if "mmproj" not in path.lower()
]
if not candidates:
    raise RuntimeError("O arquivo GGUF do modelo ajustado não foi gerado")
shutil.copy(max(candidates, key=os.path.getsize), os.path.join(OUTPUT, ${JSON.stringify(TUNED_GGUF_FILE)}))

# Gravado por último: indica que o treinamento terminou e qual treinamento gerou o modelo
with open(os.path.join(OUTPUT, ${JSON.stringify(METRICS_FILE)}), "w") as file:
    json.dump(metrics, file)
print(json.dumps(metrics))
`;
}
