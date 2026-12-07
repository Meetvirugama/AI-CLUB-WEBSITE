import { Course } from "../lib/types";

const course: Course = {
  "id": "dl-core",
  "label": "DL & LLMs — Core",
  "icon": "🔥",
  "color": "oklch(0.50 0.17 290)",
  "colorDark": "oklch(0.37 0.14 290)",
  "colorLight": "oklch(0.93 0.05 290)",
  "totalDays": 32,
  "phases": [
    {
      "id": "dlc-p1",
      "title": "Week 1 — Math, tensors and first neural network (12–15 hours)",
      "days": [
        {
          "id": "dlc1",
          "day": 1,
          "title": "Readiness and tensors",
          "topics": [
            "Python",
            "NumPy",
            "linear algebra",
            "devices"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://docs.pytorch.org/tutorials/beginner/basics/intro.html",
              "description": "PyTorch Learn the Basics: tensors and setup."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create a Git repo and environment; record versions, seed and device.\n• Implement dot product and matrix multiplication; compare NumPy and torch; inspect shapes and broadcasting.\n• Save labs/tensors.py and assert results; CPU."
            }
          ]
        },
        {
          "id": "dlc2",
          "day": 2,
          "title": "Calculus and gradient checking",
          "topics": [
            "Chain rule",
            "partial derivatives",
            "finite differences"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://www.3blue1brown.com/topics/calculus",
              "description": "3Blue1Brown: derivatives and chain rule."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Differentiate a scalar loss by hand and finite differences; compare autograd.\n• Plot gradient descent for three learning rates, without assuming divergence.\n• Save labs/gradients.py with tolerance checks; CPU."
            }
          ]
        },
        {
          "id": "dlc3",
          "day": 3,
          "title": "Data and training loop",
          "topics": [
            "Dataset",
            "DataLoader",
            "train/eval",
            "inference"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html",
              "description": "PyTorch: optimization loop and evaluation."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Split a small labelled dataset into train/validation/test; create DataLoaders.\n• Implement training and evaluation with appropriate modes and no gradients at inference.\n• Log seed, loss and validation metric; save train.py; CPU."
            }
          ]
        },
        {
          "id": "dlc4",
          "day": 4,
          "title": "First neural network",
          "topics": [
            "MLP",
            "logits",
            "cross entropy",
            "baseline"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://www.3blue1brown.com/topics/neural-networks",
              "description": "3Blue1Brown neural networks: first two lessons."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Build a tiny MLP on digits or synthetic classification data; compare a dummy baseline.\n• Check tensor shapes; use raw logits for cross entropy and plot train/validation loss.\n• Save models/mlp.py; leave test untouched; CPU."
            }
          ]
        }
      ]
    },
    {
      "id": "dlc-p2",
      "title": "Week 2 — Backpropagation, optimization and Micrograd (12–15 hours)",
      "days": [
        {
          "id": "dlc5",
          "day": 5,
          "title": "Manual backpropagation",
          "topics": [
            "Forward pass",
            "chain rule",
            "gradient checks"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://karpathy.ai/zero-to-hero.html",
              "description": "Micrograd: first backpropagation explanation."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Derive gradients for a tiny two-layer network and implement in NumPy.\n• Compare each gradient against autograd or finite differences; train on toy blobs.\n• Save labs/backprop.py and gradient checks; CPU."
            }
          ]
        },
        {
          "id": "dlc6",
          "day": 6,
          "title": "Activations and optimization",
          "topics": [
            "ReLU",
            "tanh",
            "sigmoid",
            "SGD",
            "AdamW",
            "schedules"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://d2l.ai/chapter_optimization/index.html",
              "description": "D2L: SGD and Adam sections."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Compare activations and SGD/AdamW on a small MLP with the same split and budget.\n• Log gradient norms and validation curves; try a learning-rate schedule.\n• Save eval/optimizers.csv; CPU."
            }
          ]
        },
        {
          "id": "dlc7",
          "day": 7,
          "title": "Regularization and debugging",
          "topics": [
            "Dropout",
            "batch norm",
            "initialization",
            "checkpointing"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html",
              "description": "PyTorch: general checkpoints and saving/loading."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Overfit a small subset; compare dropout and weight decay; inspect initialization.\n• Test train/eval behavior, detect nonfinite loss, save and resume optimizer/model state.\n• Save eval/regularization.csv and checkpoint; CPU."
            }
          ]
        },
        {
          "id": "dlc8",
          "day": 8,
          "title": "Micrograd mini-engine",
          "topics": [
            "Autodiff",
            "topological order",
            "accumulation"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://karpathy.ai/zero-to-hero.html",
              "description": "Micrograd: Value class and backward pass."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement scalar add/multiply/power and reverse topological backward.\n• Check repeated-variable gradients against torch; explain accumulation.\n• Save labs/micrograd.py and tests; CPU."
            }
          ]
        }
      ]
    },
    {
      "id": "dlc-p3",
      "title": "Week 3 — CNNs and transfer learning (12–15 hours)",
      "days": [
        {
          "id": "dlc9",
          "day": 9,
          "title": "Convolution from scratch",
          "topics": [
            "Kernels",
            "padding",
            "stride",
            "pooling"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://d2l.ai/chapter_convolutional-neural-networks/index.html",
              "description": "D2L: convolution and padding/stride."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement small 2D cross-correlation in NumPy; compare torch Conv2d.\n• Visualize filters; calculate output shapes and parameter counts.\n• Save labs/convolution.py; CPU."
            }
          ]
        },
        {
          "id": "dlc10",
          "day": 10,
          "title": "CNN training",
          "topics": [
            "CNN",
            "augmentation",
            "validation"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://docs.pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html",
              "description": "PyTorch CIFAR-10 tutorial; use a subset or Fashion-MNIST."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Train a small CNN with augmentation only on training inputs.\n• Compare to MLP on same splits; log compute budget and validation curves.\n• Save models/cnn.py; no fixed accuracy target, optional GPU."
            }
          ]
        },
        {
          "id": "dlc11",
          "day": 11,
          "title": "Transfer learning and vision concepts",
          "topics": [
            "ResNet",
            "residuals",
            "freezing",
            "detection",
            "segmentation"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html",
              "description": "PyTorch transfer learning: feature extractor versus fine-tuning."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Load pretrained ResNet using weights API; train a small head; optionally unfreeze a block.\n• Compare quality/time; inspect errors; explain IoU, mAP, U-Net and detection conceptually.\n• Save eval/vision.csv; CPU subset or GPU."
            }
          ]
        },
        {
          "id": "dlc12",
          "day": 12,
          "title": "Vision milestone",
          "topics": [
            "Model cards",
            "robustness",
            "reproducibility"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://docs.pytorch.org/tutorials/beginner/basics/saveloadrun_tutorial.html",
              "description": "PyTorch: save/load and inference."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Evaluate selected CNN once on held-out test data; include confusion matrix and class counts.\n• Test corrupted inputs and shape errors; document data license and limitations.\n• Save vision/README.md; reload must reproduce predictions."
            }
          ]
        }
      ]
    },
    {
      "id": "dlc-p4",
      "title": "Week 4 — NLP and recurrent sequence models (12–15 hours)",
      "days": [
        {
          "id": "dlc13",
          "day": 13,
          "title": "Classical NLP and embeddings",
          "topics": [
            "TF-IDF",
            "Word2Vec",
            "GloVe",
            "FastText"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://jalammar.github.io/illustrated-word2vec/",
              "description": "Jay Alammar: Word2Vec intuition."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Build TF-IDF baseline and tiny embedding lookup; compare cosine similarity.\n• Use pretrained vectors for analogy tests if available; do not require analogies from tiny corpora.\n• Save labs/embeddings.py; CPU."
            }
          ]
        },
        {
          "id": "dlc14",
          "day": 14,
          "title": "Language modelling",
          "topics": [
            "Bigram",
            "MLP",
            "next-token loss",
            "perplexity"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://karpathy.ai/zero-to-hero.html",
              "description": "Makemore: selected bigram and MLP lessons."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Train character bigram and small MLP on public-domain corpus split by document.\n• Report validation cross-entropy/perplexity; generate samples and compare baseline.\n• Save labs/language_model.py; CPU."
            }
          ]
        },
        {
          "id": "dlc15",
          "day": 15,
          "title": "RNN, LSTM and GRU",
          "topics": [
            "Recurrent state",
            "gates",
            "BPTT"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://d2l.ai/chapter_recurrent-neural-networks/index.html",
              "description": "D2L: recurrent networks and gated model overview."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement tiny recurrent cell; train small LSTM on character sequences.\n• Compare validation loss with bigram/MLP; inspect gradient behavior and explain GRU.\n• Save models/rnn.py; CPU or GPU."
            }
          ]
        },
        {
          "id": "dlc16",
          "day": 16,
          "title": "Seq2Seq and attention intuition",
          "topics": [
            "Encoder-decoder",
            "teacher forcing",
            "Bahdanau",
            "Luong"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://d2l.ai/chapter_attention-mechanisms-and-transformers/index.html",
              "description": "D2L: attention queries/keys/values and encoder-decoder attention."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Sketch seq2seq; calculate attention weights for a tiny example or build toy reversal task.\n• Compare fixed bottleneck to weighted context; explain teacher forcing and inference mismatch.\n• Save notes/seq2seq.md and labs/attention_toy.py; CPU."
            }
          ]
        }
      ]
    },
    {
      "id": "dlc-p5",
      "title": "Week 5 — Attention and Transformers (12–15 hours)",
      "days": [
        {
          "id": "dlc17",
          "day": 17,
          "title": "Self-attention",
          "topics": [
            "Q/K/V",
            "scaled dot product",
            "masks"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://jalammar.github.io/illustrated-transformer/",
              "description": "Illustrated Transformer: self-attention sections."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement scaled dot-product attention with tiny tensors; verify normalization and causal mask.\n• Test future token changes cannot affect earlier masked outputs.\n• Save labs/self_attention.py and mask tests; CPU."
            }
          ]
        },
        {
          "id": "dlc18",
          "day": 18,
          "title": "Transformer blocks",
          "topics": [
            "MHA",
            "positions",
            "residuals",
            "FFN",
            "LayerNorm"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://arxiv.org/abs/1706.03762",
              "description": "Attention Is All You Need: architecture figure and attention section."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement multi-head attention and positions, residuals and normalization.\n• Verify shapes/parameter counts; explain RoPE, RMSNorm, SwiGLU, MQA/GQA conceptually.\n• Save models/block.py; CPU."
            }
          ]
        },
        {
          "id": "dlc19",
          "day": 19,
          "title": "Encoder-decoder Transformer",
          "topics": [
            "Cross-attention",
            "padding masks",
            "decoding"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://d2l.ai/chapter_attention-mechanisms-and-transformers/transformer.html",
              "description": "D2L: encoder and decoder sections."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Build tiny encoder-decoder using torch or earlier blocks; train on toy sequence task.\n• Compare greedy and optional beam decoding; check masks.\n• Save labs/seq2seq_transformer.py; CPU."
            }
          ]
        },
        {
          "id": "dlc20",
          "day": 20,
          "title": "Decoder-only GPT",
          "topics": [
            "Causal LM",
            "next token",
            "sampling"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://karpathy.ai/zero-to-hero.html",
              "description": "Karpathy Build GPT: core blocks and generation."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Build tiny decoder-only model; train on bounded character data.\n• Compare validation perplexity to earlier models; try temperature/top-k.\n• Save models/tiny_gpt.py; CPU subset or optional GPU, not GPT-2 pretraining."
            }
          ]
        }
      ]
    },
    {
      "id": "dlc-p6",
      "title": "Week 6 — GPT, BERT and efficient inference (12–15 hours)",
      "days": [
        {
          "id": "dlc21",
          "day": 21,
          "title": "Tokenization and model families",
          "topics": [
            "BPE",
            "BERT",
            "GPT",
            "T5",
            "RoBERTa"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://huggingface.co/learn/llm-course/chapter2/1",
              "description": "HF LLM Course: using Transformers and tokenizers."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Train tiny BPE tokenizer or inspect pretrained output including Unicode cases.\n• Compare encoder, decoder and encoder-decoder inference examples.\n• Save notes/model_families.md; CPU."
            }
          ]
        },
        {
          "id": "dlc22",
          "day": 22,
          "title": "HF datasets and inference",
          "topics": [
            "Datasets",
            "pipelines",
            "tokenization",
            "SBERT"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://huggingface.co/learn/llm-course/chapter3/1",
              "description": "HF LLM Course: fine-tuning introduction."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Load small public text dataset; freeze splits; tokenize with padding/truncation.\n• Run pretrained inference; compare sentence similarity against TF-IDF.\n• Save labs/hf_baseline.py; CPU with compact model."
            }
          ]
        },
        {
          "id": "dlc23",
          "day": 23,
          "title": "Fine-tune text classifier",
          "topics": [
            "Trainer",
            "metrics",
            "checkpoints",
            "model cards"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://huggingface.co/docs/transformers/training",
              "description": "Transformers training: Trainer and evaluation."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Fine-tune compact encoder on small subset; compare frozen feature baseline with fixed budget.\n• Select on validation; evaluate held-out test once; report macro-F1 and confusion matrix.\n• Save text/model_card.md; CPU subset or GPU."
            }
          ]
        },
        {
          "id": "dlc24",
          "day": 24,
          "title": "LLM efficiency and scaling",
          "topics": [
            "KV cache",
            "prefill/decode",
            "batching",
            "quantization",
            "MoE"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://huggingface.co/docs/transformers/kv_cache",
              "description": "Transformers: cache explanation; scaling and distillation overview."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Estimate parameter and cache memory; compare cached/uncached generation if supported.\n• Record TTFT and tokens/sec separately; explain Chinchilla, MoE, INT8/INT4 and trade-offs.\n• Save eval/inference.csv; tiny CPU model or GPU."
            }
          ]
        }
      ]
    },
    {
      "id": "dlc-p7",
      "title": "Week 7 — Adaptation, generation and multimodal AI (12–15 hours)",
      "days": [
        {
          "id": "dlc25",
          "day": 25,
          "title": "Instruction tuning and LoRA",
          "topics": [
            "SFT",
            "RLHF",
            "PPO",
            "DPO",
            "PEFT",
            "QLoRA"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://huggingface.co/docs/peft/index",
              "description": "PEFT overview and LoRA quickstart; preference optimization concept."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Create licensed synthetic instruction examples and held-out test; run LoRA on tiny compatible model if feasible.\n• Measure trainable parameters and held-out behavior; QLoRA only on supported hardware in full depth.\n• Save notes/adaptation.md and metrics; label untrained demos honestly."
            }
          ]
        },
        {
          "id": "dlc26",
          "day": 26,
          "title": "Generative model families",
          "topics": [
            "GAN",
            "VAE",
            "diffusion",
            "latent space"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://d2l.ai/chapter_generative-adversarial-networks/index.html",
              "description": "D2L GAN introduction; read DDPM abstract and VAE intuition."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Implement tiny VAE or GAN on bounded MNIST subset; visualize samples and failures.\n• Simulate forward diffusion; explain ELBO, adversarial and denoising objectives.\n• Save labs/generative.py; CPU subset or optional GPU."
            }
          ]
        },
        {
          "id": "dlc27",
          "day": 27,
          "title": "ViT and CLIP",
          "topics": [
            "Patches",
            "joint embeddings",
            "zero-shot vision"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://huggingface.co/docs/transformers/model_doc/clip",
              "description": "CLIP overview and usage example."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Run pretrained CLIP on licensed images/text labels; inspect zero-shot errors.\n• Explain patch embeddings and CNN inductive bias.\n• Save labs/clip_search.py; CPU with bounded image count."
            }
          ]
        },
        {
          "id": "dlc28",
          "day": 28,
          "title": "Training and serving trade-offs",
          "topics": [
            "AMP",
            "accumulation",
            "DDP/FSDP",
            "audio overview"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://docs.pytorch.org/docs/stable/amp.html",
              "description": "PyTorch AMP compatibility and autocast."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Measure small-model runtime/memory under supported settings; retain FP32 fallback.\n• Explain accumulation, data/model sharding, spectrograms and speech recognition; no multi-GPU required.\n• Save notes/compute.md; CPU accepted."
            }
          ]
        }
      ]
    },
    {
      "id": "dlc-p8",
      "title": "Week 8 — Evaluation, deployment and capstone (12–15 hours)",
      "days": [
        {
          "id": "dlc29",
          "day": 29,
          "title": "Multimodal search capstone",
          "topics": [
            "CLIP retrieval",
            "index",
            "ranking metrics"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html",
              "description": "Sentence Transformers: semantic search and cosine similarity."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Index small licensed image collection using CLIP; retrieve top-k from text.\n• Create labelled development and held-out queries; report development Recall@K and inspect failures.\n• Save search/index.py and eval/search.csv; CPU."
            }
          ]
        },
        {
          "id": "dlc30",
          "day": 30,
          "title": "Experiment tracking and export",
          "topics": [
            "MLflow/W&B",
            "artifacts",
            "ONNX"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://mlflow.org/docs/latest/ml/tracking/",
              "description": "MLflow local tracking and artifact logging."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Log model/version, seed, dataset split, budget and evaluation for prior labs.\n• Save/reload trusted checkpoint and compare outputs; optional ONNX export and parity check.\n• Save eval/experiments.md; CPU."
            }
          ]
        },
        {
          "id": "dlc31",
          "day": 31,
          "title": "Reliability and responsible AI",
          "topics": [
            "Continual learning",
            "test-time compute",
            "contamination",
            "licensing"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://huggingface.co/docs/hub/model-cards",
              "description": "HF model cards: intended use, evaluation, limitations."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Compare a simple verifier against single-sample output on held-out toy tasks; report cost/failures.\n• Explain forgetting and benchmark contamination; document dataset licenses, privacy and memorization risk.\n• Save eval/reliability.md; EWC and extended reasoning in full depth."
            }
          ]
        },
        {
          "id": "dlc32",
          "day": 32,
          "title": "Deployment and final demo",
          "topics": [
            "Gradio",
            "API",
            "testing",
            "architecture",
            "interview prep"
          ],
          "tasks": [
            {
              "id": "learn",
              "type": "paper",
              "label": "Core lesson",
              "url": "https://www.gradio.app/guides/quickstart",
              "description": "Gradio quickstart: simple interface; optional FastAPI."
            },
            {
              "id": "build",
              "type": "hands_on",
              "label": "Build & verify",
              "description": "• Expose search through local UI with validation and bounded input; add smoke tests and measure latency.\n• Evaluate frozen search system once on held-out queries; document metrics and resource use.\n• Demo vision, language and search labs; explain backprop, attention and adaptation; save README.md. Local CPU demo accepted; original three portfolio projects remain full-depth goals."
            }
          ]
        }
      ]
    }
  ],
  "resources": {
    "sourceGuide": [
      {
        "label": "Readiness and tensors",
        "url": "https://docs.pytorch.org/tutorials/beginner/basics/intro.html",
        "description": "PyTorch Learn the Basics: tensors and setup."
      },
      {
        "label": "Calculus and gradient checking",
        "url": "https://www.3blue1brown.com/topics/calculus",
        "description": "3Blue1Brown: derivatives and chain rule."
      },
      {
        "label": "Data and training loop",
        "url": "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html",
        "description": "PyTorch: optimization loop and evaluation."
      },
      {
        "label": "First neural network",
        "url": "https://www.3blue1brown.com/topics/neural-networks",
        "description": "3Blue1Brown neural networks: first two lessons."
      },
      {
        "label": "Manual backpropagation",
        "url": "https://karpathy.ai/zero-to-hero.html",
        "description": "Micrograd: first backpropagation explanation."
      },
      {
        "label": "Activations and optimization",
        "url": "https://d2l.ai/chapter_optimization/index.html",
        "description": "D2L: SGD and Adam sections."
      },
      {
        "label": "Regularization and debugging",
        "url": "https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html",
        "description": "PyTorch: general checkpoints and saving/loading."
      },
      {
        "label": "Micrograd mini-engine",
        "url": "https://karpathy.ai/zero-to-hero.html",
        "description": "Micrograd: Value class and backward pass."
      },
      {
        "label": "Convolution from scratch",
        "url": "https://d2l.ai/chapter_convolutional-neural-networks/index.html",
        "description": "D2L: convolution and padding/stride."
      },
      {
        "label": "CNN training",
        "url": "https://docs.pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html",
        "description": "PyTorch CIFAR-10 tutorial; use a subset or Fashion-MNIST."
      },
      {
        "label": "Transfer learning and vision concepts",
        "url": "https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html",
        "description": "PyTorch transfer learning: feature extractor versus fine-tuning."
      },
      {
        "label": "Vision milestone",
        "url": "https://docs.pytorch.org/tutorials/beginner/basics/saveloadrun_tutorial.html",
        "description": "PyTorch: save/load and inference."
      },
      {
        "label": "Classical NLP and embeddings",
        "url": "https://jalammar.github.io/illustrated-word2vec/",
        "description": "Jay Alammar: Word2Vec intuition."
      },
      {
        "label": "Language modelling",
        "url": "https://karpathy.ai/zero-to-hero.html",
        "description": "Makemore: selected bigram and MLP lessons."
      },
      {
        "label": "RNN, LSTM and GRU",
        "url": "https://d2l.ai/chapter_recurrent-neural-networks/index.html",
        "description": "D2L: recurrent networks and gated model overview."
      },
      {
        "label": "Seq2Seq and attention intuition",
        "url": "https://d2l.ai/chapter_attention-mechanisms-and-transformers/index.html",
        "description": "D2L: attention queries/keys/values and encoder-decoder attention."
      },
      {
        "label": "Self-attention",
        "url": "https://jalammar.github.io/illustrated-transformer/",
        "description": "Illustrated Transformer: self-attention sections."
      },
      {
        "label": "Transformer blocks",
        "url": "https://arxiv.org/abs/1706.03762",
        "description": "Attention Is All You Need: architecture figure and attention section."
      },
      {
        "label": "Encoder-decoder Transformer",
        "url": "https://d2l.ai/chapter_attention-mechanisms-and-transformers/transformer.html",
        "description": "D2L: encoder and decoder sections."
      },
      {
        "label": "Decoder-only GPT",
        "url": "https://karpathy.ai/zero-to-hero.html",
        "description": "Karpathy Build GPT: core blocks and generation."
      },
      {
        "label": "Tokenization and model families",
        "url": "https://huggingface.co/learn/llm-course/chapter2/1",
        "description": "HF LLM Course: using Transformers and tokenizers."
      },
      {
        "label": "HF datasets and inference",
        "url": "https://huggingface.co/learn/llm-course/chapter3/1",
        "description": "HF LLM Course: fine-tuning introduction."
      },
      {
        "label": "Fine-tune text classifier",
        "url": "https://huggingface.co/docs/transformers/training",
        "description": "Transformers training: Trainer and evaluation."
      },
      {
        "label": "LLM efficiency and scaling",
        "url": "https://huggingface.co/docs/transformers/kv_cache",
        "description": "Transformers: cache explanation; scaling and distillation overview."
      },
      {
        "label": "Instruction tuning and LoRA",
        "url": "https://huggingface.co/docs/peft/index",
        "description": "PEFT overview and LoRA quickstart; preference optimization concept."
      },
      {
        "label": "Generative model families",
        "url": "https://d2l.ai/chapter_generative-adversarial-networks/index.html",
        "description": "D2L GAN introduction; read DDPM abstract and VAE intuition."
      },
      {
        "label": "ViT and CLIP",
        "url": "https://huggingface.co/docs/transformers/model_doc/clip",
        "description": "CLIP overview and usage example."
      },
      {
        "label": "Training and serving trade-offs",
        "url": "https://docs.pytorch.org/docs/stable/amp.html",
        "description": "PyTorch AMP compatibility and autocast."
      },
      {
        "label": "Multimodal search capstone",
        "url": "https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html",
        "description": "Sentence Transformers: semantic search and cosine similarity."
      },
      {
        "label": "Experiment tracking and export",
        "url": "https://mlflow.org/docs/latest/ml/tracking/",
        "description": "MLflow local tracking and artifact logging."
      },
      {
        "label": "Reliability and responsible AI",
        "url": "https://huggingface.co/docs/hub/model-cards",
        "description": "HF model cards: intended use, evaluation, limitations."
      },
      {
        "label": "Deployment and final demo",
        "url": "https://www.gradio.app/guides/quickstart",
        "description": "Gradio quickstart: simple interface; optional FastAPI."
      }
    ],
    "jdCoverage": [
      {
        "requirement": "Original Day 1: Linear Algebra for Deep Learning — Vectors, Matrix Multiplication, Eigenvalues/Eigenvectors, SVD",
        "coveredOn": "Core bridge S1; Full Depth D1"
      },
      {
        "requirement": "Original Day 2: Calculus for Deep Learning — Derivatives, Chain Rule, Gradient",
        "coveredOn": "Core bridge S2; Full Depth D2"
      },
      {
        "requirement": "Original Day 3: PyTorch Fundamentals — Tensors, autograd, Training Loop",
        "coveredOn": "Core bridge S3; Full Depth D3"
      },
      {
        "requirement": "Original Day 4: What Is a Neural Network? — Perceptron, Layers, Forward Pass, Softmax",
        "coveredOn": "Core bridge S4; Full Depth D4"
      },
      {
        "requirement": "Original Day 5: Loss Functions and Gradient Descent — MSE, Cross-Entropy, Learning Rate",
        "coveredOn": "Core bridge S4; Full Depth D5"
      },
      {
        "requirement": "Original Day 6: Backpropagation — Chain Rule in Backprop, Gradient Flow",
        "coveredOn": "Core bridge S5; Full Depth D6"
      },
      {
        "requirement": "Original Day 7: Activation Functions — Sigmoid, ReLU, GELU, Dying ReLU",
        "coveredOn": "Core bridge S6; Full Depth D7"
      },
      {
        "requirement": "Original Day 8: Optimizers — SGD + Momentum, Adam, AdamW, LR Schedulers",
        "coveredOn": "Core bridge S6; Full Depth D8"
      },
      {
        "requirement": "Original Day 9: Regularization, Batch Norm, and Weight Initialisation — L1/L2, Dropout, Batch Norm, Xavier/He Init",
        "coveredOn": "Core bridge S7; Full Depth D9"
      },
      {
        "requirement": "Original Day 10: Micrograd Part 1: Value Object and Chain Rule — Value Class, Backward Lambdas, Computation Graph",
        "coveredOn": "Core bridge S8; Full Depth D10"
      },
      {
        "requirement": "Original Day 11: Micrograd Part 2: Full Engine and Neural Net — Topological Sort, MLP on Value, Moons Dataset",
        "coveredOn": "Core bridge S8; Full Depth D11"
      },
      {
        "requirement": "Original Day 12: From Micrograd to PyTorch — nn.Module, nn.Linear, Custom Layers",
        "coveredOn": "Core bridge S8; Full Depth D12"
      },
      {
        "requirement": "Original Day 13: Classic NLP: TF-IDF and Bag-of-Words Era — Tokenization, Stemming vs Lemmatization, TF-IDF from Scratch",
        "coveredOn": "Core bridge S13; Full Depth D13"
      },
      {
        "requirement": "Original Day 14: Word Embeddings: Word2Vec, GloVe, FastText — Skip-gram Word2Vec, king-man+woman≈queen, GloVe",
        "coveredOn": "Core bridge S13; Full Depth D14"
      },
      {
        "requirement": "Original Day 15: Makemore Part 1: Bigram Language Model — Bigram Counts, NLL, Sampling",
        "coveredOn": "Core bridge S14; Full Depth D15"
      },
      {
        "requirement": "Original Day 16: Makemore Part 2: MLP Language Model — Embedding Table, Context Window, Tanh Hidden Layer",
        "coveredOn": "Core bridge S14; Full Depth D16"
      },
      {
        "requirement": "Original Day 17: Makemore Part 3: Activations, Gradients, Batch Norm — Activation Statistics, Dead Neurons",
        "coveredOn": "Core bridge S14; Full Depth D17"
      },
      {
        "requirement": "Original Day 18: Makemore Part 4: Backprop Ninja — Manual Backprop, Cross-Entropy Backward",
        "coveredOn": "Core bridge S14; Full Depth D18"
      },
      {
        "requirement": "Original Day 19: Makemore Part 5: WaveNet-Style Model — Hierarchical Architecture, Deeper Context Fusion",
        "coveredOn": "Core bridge S14; Full Depth D19"
      },
      {
        "requirement": "Original Day 20: Makemore Consolidation — Bigram → MLP → WaveNet Progression",
        "coveredOn": "Core bridge S14; Full Depth D20"
      },
      {
        "requirement": "Original Day 21: Convolution Operation from Scratch — 2D Convolution, Filters, Weight Sharing",
        "coveredOn": "Core bridge S9; Full Depth D21"
      },
      {
        "requirement": "Original Day 22: CNN Architecture: Padding, Strides, Pooling, LeNet — Padding, Strides, Max/Avg Pooling, LeNet-5",
        "coveredOn": "Core bridge S10; Full Depth D22"
      },
      {
        "requirement": "Original Day 23: CNN Backpropagation — Conv Layer Backward, Max-Pool Gradient",
        "coveredOn": "Core bridge S10; Full Depth D23"
      },
      {
        "requirement": "Original Day 24: CNN Project: CIFAR-10 Classification — 4-Conv-Block CNN, Data Augmentation",
        "coveredOn": "Core bridge S10; Full Depth D24"
      },
      {
        "requirement": "Original Day 25: Transfer Learning and Pretrained Models — Feature Extraction, Fine-Tuning, ResNet18",
        "coveredOn": "Core bridge S11; Full Depth D25"
      },
      {
        "requirement": "Original Day 26: CNN Visualisation: What Filters Learn — Filter Visualisation, GradCAM",
        "coveredOn": "Core bridge S12; Full Depth D26"
      },
      {
        "requirement": "Original Day 27: Why RNNs? Architecture and Forward Pass — RNN Cell, Hidden State, Recurrence",
        "coveredOn": "Core bridge S15; Full Depth D27"
      },
      {
        "requirement": "Original Day 28: RNN Types and BPTT — BPTT, Vanishing/Exploding Gradient, Gradient Clipping",
        "coveredOn": "Core bridge S15; Full Depth D28"
      },
      {
        "requirement": "Original Day 29: LSTM: Architecture and Gates — Forget/Input/Output Gate, Cell State",
        "coveredOn": "Core bridge S15; Full Depth D29"
      },
      {
        "requirement": "Original Day 30: LSTM Project: Text Generation — Character-Level LM, Temperature/Nucleus Sampling",
        "coveredOn": "Core bridge S15; Full Depth D30"
      },
      {
        "requirement": "Original Day 31: GRU, Deep RNNs, Bidirectional LSTMs — GRU Gates, BiLSTM, Sentiment Analysis",
        "coveredOn": "Core bridge S15; Full Depth D31"
      },
      {
        "requirement": "Original Day 32: Encoder-Decoder and Seq2Seq — Seq2Seq, Teacher Forcing, Bottleneck Problem",
        "coveredOn": "Core bridge S16; Full Depth D32"
      },
      {
        "requirement": "Original Day 33: RNN Family Consolidation — RNN → LSTM → GRU → Seq2Seq → Attention",
        "coveredOn": "Core bridge S15; Full Depth D33"
      },
      {
        "requirement": "Original Day 34: Attention: Bahdanau and Luong — Bahdanau Attention, Attention Heatmap",
        "coveredOn": "Core bridge S16; Full Depth D34"
      },
      {
        "requirement": "Original Day 35: Introduction to Transformers and Self-Attention Concept — Self-Attention Intuition, Q/K/V Concept",
        "coveredOn": "Core bridge S17; Full Depth D35"
      },
      {
        "requirement": "Original Day 36: Self-Attention with Code — Scaled Dot-Product Attention, √d_k Scaling",
        "coveredOn": "Core bridge S17; Full Depth D36"
      },
      {
        "requirement": "Original Day 37: Multi-Head Attention and Positional Encoding — Multi-Head Splitting, Sinusoidal PE",
        "coveredOn": "Core bridge S18; Full Depth D37"
      },
      {
        "requirement": "Original Day 38: Transformer Encoder: LayerNorm, FFN, Residuals — LayerNorm vs BatchNorm, Feed-Forward Block",
        "coveredOn": "Core bridge S18; Full Depth D38"
      },
      {
        "requirement": "Original Day 39: Transformer Decoder: Masked Attention and Cross-Attention — Causal Mask, Cross-Attention",
        "coveredOn": "Core bridge S19; Full Depth D39"
      },
      {
        "requirement": "Original Day 40: Full Encoder-Decoder Transformer — Complete Transformer Class, Beam Search",
        "coveredOn": "Core bridge S19; Full Depth D40"
      },
      {
        "requirement": "Original Day 41: How LLMs Store Facts + Full Paper Reading — Factual Storage in Weights, Attention Is All You Need",
        "coveredOn": "Core bridge S18; Full Depth D41"
      },
      {
        "requirement": "Original Day 42: Karpathy: Build GPT Part 1 — Head, MultiHeadAttention, Block",
        "coveredOn": "Core bridge S20; Full Depth D42"
      },
      {
        "requirement": "Original Day 43: Karpathy: Build GPT Part 2 — GPTLanguageModel, val loss < 1.5",
        "coveredOn": "Core bridge S20; Full Depth D43"
      },
      {
        "requirement": "Original Day 44: BERT: Architecture, Pre-training, and Fine-tuning — Bidirectional Attention, MLM, NSP, BERT vs GPT",
        "coveredOn": "Core bridge S23; Full Depth D44"
      },
      {
        "requirement": "Original Day 45: RoBERTa, T5, and the Encoder-Decoder Family — RoBERTa, T5 Text-to-Text",
        "coveredOn": "Core bridge S21; Full Depth D45"
      },
      {
        "requirement": "Original Day 46: Sentence Transformers (SBERT) and Semantic Similarity — SBERT Siamese Network, STS-B, Semantic Search",
        "coveredOn": "Core bridge S22; Full Depth D46"
      },
      {
        "requirement": "Original Day 47: Hugging Face: Transformers, Datasets, Tokenizers, Evaluate — pipeline() 8 tasks, Tokenizer Internals",
        "coveredOn": "Core bridge S22; Full Depth D47"
      },
      {
        "requirement": "Original Day 48: Hugging Face Trainer and GLUE Benchmarks — Trainer API, GLUE, Model Hub Push",
        "coveredOn": "Core bridge S23; Full Depth D48"
      },
      {
        "requirement": "Original Day 49: Karpathy: GPT-2 Reproduction Setup — GPT-2 124M Architecture, Weight Tying",
        "coveredOn": "Core bridge S20; Full Depth D49"
      },
      {
        "requirement": "Original Day 50: Karpathy: GPT-2 Training Loop and DataLoader — Gradient Accumulation, Cosine LR Warmup",
        "coveredOn": "Core bridge S28; Full Depth D50"
      },
      {
        "requirement": "Original Day 51: Karpathy: GPT-2 Optimisation and Sampling — Flash Attention, torch.compile(), HellaSwag",
        "coveredOn": "Core bridge S28; Full Depth D51"
      },
      {
        "requirement": "Original Day 52: Karpathy GPT-2 Consolidation — Architecture Comparison, Pre-training Costs",
        "coveredOn": "Core bridge S24; Full Depth D52"
      },
      {
        "requirement": "Original Day 53: Instruction Tuning and RLHF — SFT, Reward Model, PPO",
        "coveredOn": "Core bridge S25; Full Depth D53"
      },
      {
        "requirement": "Original Day 54: LoRA Fine-tuning for LLMs — LoRA, PEFT, QLoRA",
        "coveredOn": "Core bridge S25; Full Depth D54"
      },
      {
        "requirement": "Original Day 55: Tokenization Deep Dive: BPE — BPE Algorithm, Tiktoken",
        "coveredOn": "Core bridge S21; Full Depth D55"
      },
      {
        "requirement": "Original Day 56: Scaling Laws: Chinchilla — Compute-Optimal Training, 20 tokens/param",
        "coveredOn": "Core bridge S24; Full Depth D56"
      },
      {
        "requirement": "Original Day 57: Mixture of Experts (MoE) — Sparse MoE, Router/Gating, Mixtral",
        "coveredOn": "Core bridge S24; Full Depth D57"
      },
      {
        "requirement": "Original Day 58: Knowledge Distillation — Teacher-Student, Soft Targets, DistilBERT",
        "coveredOn": "Core bridge S24; Full Depth D58"
      },
      {
        "requirement": "Original Day 59: GANs and VAEs: Generative Model Families — GAN Adversarial Training, VAE ELBO Loss",
        "coveredOn": "Core bridge S26; Full Depth D59"
      },
      {
        "requirement": "Original Day 60: Diffusion Models: DDPM and Stable Diffusion Architecture — Forward Diffusion, DDPM Reverse Process, Stable Diffusion",
        "coveredOn": "Core bridge S26; Full Depth D60"
      },
      {
        "requirement": "Original Day 61: ViT, CLIP, and Vision-Language Models — Patch Embedding, CLIP Contrastive Pretraining",
        "coveredOn": "Core bridge S27; Full Depth D61"
      },
      {
        "requirement": "Original Day 62: Experiment Tracking: W&B and MLflow — wandb.init(), Hyperparameter Sweeps",
        "coveredOn": "Core bridge S30; Full Depth D62"
      },
      {
        "requirement": "Original Day 63: Model Deployment: Gradio, Streamlit, ONNX — Gradio, HF Spaces, ONNX Export",
        "coveredOn": "Core bridge S32; Full Depth D63"
      },
      {
        "requirement": "Original Day 64: Catastrophic Forgetting and Continual Learning — EWC, Fisher Information Matrix",
        "coveredOn": "Core bridge S31; Full Depth D64"
      },
      {
        "requirement": "Original Day 65: Test-Time Compute and Reasoning Models — Test-Time Compute, PRM/ORM, DeepSeek-R1/GRPO",
        "coveredOn": "Core bridge S31; Full Depth D65"
      },
      {
        "requirement": "Original Day 66: Portfolio Project 1: Text Classification API with a Fine-Tuned Transformer — Fine-Tuned BERT/DistilBERT, FastAPI Serving, Docker Deployment",
        "coveredOn": "Core bridge S23; Full Depth D66"
      },
      {
        "requirement": "Original Day 67: Portfolio Project 2: Multimodal Search Engine with CLIP — CLIP Embeddings, Vector Search, Text-to-Image Retrieval",
        "coveredOn": "Core bridge S29; Full Depth D67"
      },
      {
        "requirement": "Original Day 68: Portfolio Project 3: LoRA-Tuned Domain Assistant — LoRA Fine-Tuning, Domain-Specific Dataset, Before/After Comparison",
        "coveredOn": "Core bridge S25; Full Depth D68"
      },
      {
        "requirement": "Original Day 69: Final Synthesis: Repo Polish and Self-Assessment — README, Architecture Diagrams, 10 Final Questions",
        "coveredOn": "Core bridge S32; Full Depth D69"
      }
    ],
    "portfolioTitle": "Neural Networks to Multimodal Search",
    "portfolioIntro": "Eight weeks, four sessions/week, 96–120 estimated active study hours plus prerequisites. Basic Python and ML evaluation (ML Core or equivalent) recommended. CPU-friendly bounded labs; optional GPU for larger models. December-only learners can target Weeks 1–4. Complete the original 69-day Full Depth track for every original learning objective; core bridges are preparation, not equivalent implementation.",
    "portfolioBuildMap": [
      {
        "phase": "Week 1 — Math, tensors and first neural network (12–15 hours)",
        "days": "Sessions 1–4",
        "whatGetsAdded": "First neural network: Save models/mlp.py; leave test untouched; CPU."
      },
      {
        "phase": "Week 2 — Backpropagation, optimization and Micrograd (12–15 hours)",
        "days": "Sessions 5–8",
        "whatGetsAdded": "Micrograd mini-engine: Save labs/micrograd.py and tests; CPU."
      },
      {
        "phase": "Week 3 — CNNs and transfer learning (12–15 hours)",
        "days": "Sessions 9–12",
        "whatGetsAdded": "Vision milestone: Save vision/README.md; reload must reproduce predictions."
      },
      {
        "phase": "Week 4 — NLP and recurrent sequence models (12–15 hours)",
        "days": "Sessions 13–16",
        "whatGetsAdded": "Seq2Seq and attention intuition: Save notes/seq2seq.md and labs/attention_toy.py; CPU."
      },
      {
        "phase": "Week 5 — Attention and Transformers (12–15 hours)",
        "days": "Sessions 17–20",
        "whatGetsAdded": "Decoder-only GPT: Save models/tiny_gpt.py; CPU subset or optional GPU, not GPT-2 pretraining."
      },
      {
        "phase": "Week 6 — GPT, BERT and efficient inference (12–15 hours)",
        "days": "Sessions 21–24",
        "whatGetsAdded": "LLM efficiency and scaling: Save eval/inference.csv; tiny CPU model or GPU."
      },
      {
        "phase": "Week 7 — Adaptation, generation and multimodal AI (12–15 hours)",
        "days": "Sessions 25–28",
        "whatGetsAdded": "Training and serving trade-offs: Save notes/compute.md; CPU accepted."
      },
      {
        "phase": "Week 8 — Evaluation, deployment and capstone (12–15 hours)",
        "days": "Sessions 29–32",
        "whatGetsAdded": "Deployment and final demo: Demo vision, language and search labs; explain backprop, attention and adaptation; save README.md. Local CPU demo accepted; original three portfolio projects remain full-depth goals."
      }
    ],
    "portfolioSummary": [
      "One main search capstone plus focused from-scratch architecture labs. Use public/licensed datasets, reproducible splits, CPU-friendly subsets and explicit training budgets.",
      "Reuse earlier code only if original acceptance criteria are met. Original IDs and progress remain unchanged.",
      "Full Depth preserves all three original portfolio projects, research papers and advanced training. Hardware-specific outcomes require compatible hardware; document scaled runs and limitations."
    ],
    "referenceMaterial": [
      {
        "label": "3Blue1Brown Neural Networks",
        "url": "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi",
        "description": "Visual intuition."
      },
      {
        "label": "CampusX 100 Days of DL",
        "url": "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn",
        "description": "Select matching ANN, CNN, RNN and Transformer lessons."
      },
      {
        "label": "Karpathy Zero to Hero",
        "url": "https://karpathy.ai/zero-to-hero.html",
        "description": "Selected Micrograd, Makemore and GPT lessons."
      },
      {
        "label": "BERT",
        "url": "https://arxiv.org/abs/1810.04805",
        "description": "Read abstract, architecture and pretraining objectives."
      },
      {
        "label": "LoRA",
        "url": "https://arxiv.org/abs/2106.09685",
        "description": "Read method and parameter comparison."
      },
      {
        "label": "DDPM",
        "url": "https://arxiv.org/abs/2006.11239",
        "description": "Read forward/reverse process overview."
      },
      {
        "label": "CLIP",
        "url": "https://arxiv.org/abs/2103.00020",
        "description": "Read architecture and training objective."
      },
      {
        "label": "Raschka LLMs from scratch",
        "url": "https://github.com/rasbt/LLMs-from-scratch",
        "description": "Full-depth implementation companion."
      }
    ],
    "mentalModel": "S = core session; D = original full-depth day. Bridges indicate preparation, not mastery. Complete original labs in order or demonstrate equivalent results."
  }
};

export default course;
