import { Course } from "../lib/types";

const course: Course = {
  id: "dl",
  label: "Deep Learning & LLMs",
  icon: "🔥",
  color: "oklch(0.58 0.14 75)",
  colorDark: "oklch(0.44 0.12 68)",
  colorLight: "oklch(0.93 0.05 85)",
  totalDays: 69,
  phases: [
    {
      id: "dl-p1", title: "Phase 1 — Math Foundations (Days 1–3)",
      days: [
        { id: "dl1", day: 1, title: "Linear Algebra for Deep Learning", topics: ["Vectors", "Matrix Multiplication", "Eigenvalues/Eigenvectors", "SVD"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "3Blue1Brown — Essence of Linear Algebra (Ch 1–4: vectors, linear combos, transformations, matrix multiply; Ch 8: nonsquare matrices; Ch 14: eigenvalues)", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement matrix_multiply() first in pure Python lists, then verify with np.dot\n• Visualise 3 different 2×2 matrix transformations applied to a unit square\n• Write linear_algebra_for_dl.md: what does a weight matrix actually do to input data, geometrically?" },
          ]
        },
        { id: "dl2", day: 2, title: "Calculus for Deep Learning", topics: ["Derivatives", "Chain Rule", "Gradient"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "3Blue1Brown — Essence of Calculus (Ch 1: derivatives, Ch 4: chain rule) + directional derivatives and gradient chapter", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement numerical_gradient(f, x, h=1e-5) and compare it to the analytic derivative of f(x)=x²+3x+2\n• Verify the chain rule numerically for a composed function f(g(h(x)))\n• Implement 1D gradient descent on f(x)=x⁴-3x²+x over 200 steps and plot the trajectory" },
          ]
        },
        { id: "dl3", day: 3, title: "PyTorch Fundamentals", topics: ["Tensors", "autograd", "Training Loop"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "freeCodeCamp — PyTorch for Deep Learning (first 2h: tensors, autograd, basic training loop)", url: "https://www.youtube.com/watch?v=V_xro1bcAuA" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Explore all tensor creation methods (zeros, randn, arange, from_numpy)\n• Build a minimal training loop with requires_grad=True + MSE loss + backward() + manual weight update + grad.zero_()\n• Time a bounded matmul on CPU and, if available, GPU; report unavailable hardware rather than requiring it" },
          ]
        },
      ]
    },
    {
      id: "dl-p2", title: "Phase 2 — ANN Fundamentals (Days 4–9)",
      days: [
        { id: "dl4", day: 4, title: "What Is a Neural Network?", topics: ["Perceptron", "Layers", "Forward Pass", "Softmax"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "3Blue1Brown — 'But what is a neural network?'", url: "https://www.youtube.com/watch?v=aircAruvnKk" },
            { id: "v2", type: "video", label: "Video 2", description: "CampusX Deep Learning Playlist — Intro, Perceptron, biological neuron", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Draw a 4→8→3 network by hand, labelling every weight, bias, and activation\n• Implement the forward pass in NumPy: Z = X@W + b, A = relu(Z) per layer\n• Verify output shape and confirm the softmax output row-sums to 1" },
          ]
        },
        { id: "dl5", day: 5, title: "Loss Functions and Gradient Descent", topics: ["MSE", "Cross-Entropy", "Learning Rate"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "3Blue1Brown — Gradient descent, how neural networks learn", url: "https://www.youtube.com/watch?v=IHZwWFHWa-w" },
            { id: "v2", type: "video", label: "Video 2", description: "CampusX Deep Learning — Loss functions, gradient descent variants", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement MSE and cross-entropy loss from scratch, verify against torch.nn equivalents\n• Run batch gradient descent on a toy network and plot the loss curve\n• Try 3 learning rates (0.001, 0.01, 0.1) — compare convergence behavior; divergence is not guaranteed" },
          ]
        },
        { id: "dl6", day: 6, title: "Backpropagation", topics: ["Chain Rule in Backprop", "Gradient Flow"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "3Blue1Brown — Backpropagation, intuitively / calculus", url: "https://www.youtube.com/watch?v=Ilg3gGewQ5U" },
            { id: "v2", type: "video", label: "Video 2", description: "CampusX Deep Learning — Backpropagation derivation", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Derive every gradient on paper before coding\n• Implement full backpropagation for a 3-layer NumPy network from scratch\n• Train on two Gaussian blobs, plot the decision boundary before and after training\n• Write backprop_chain_rule.md: what does δL/δW₁ physically represent?" },
          ]
        },
        { id: "dl7", day: 7, title: "Activation Functions", topics: ["Sigmoid", "ReLU", "GELU", "Dying ReLU"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Sigmoid, tanh, ReLU, Leaky ReLU, ELU, GELU, Swish", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Plot all 6 activation functions and their derivatives on the same graph\n• Build a 10-layer network with sigmoid activations and show the vanishing gradient problem vs an identical ReLU network\n• Write activation_functions.md explaining the dying ReLU problem and what GELU fixes" },
          ]
        },
        { id: "dl8", day: 8, title: "Optimizers", topics: ["SGD + Momentum", "Adam", "AdamW", "LR Schedulers"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — SGD+momentum, RMSProp, Adam, AdamW, LR schedulers", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement SGD with momentum and Adam (with bias correction) from scratch\n• Train the same network with 3 different optimizers and overlay the loss curves\n• Write optimizers.md: why does Adam combine momentum with per-parameter learning rates?" },
          ]
        },
        { id: "dl9", day: 9, title: "Regularization, Batch Norm, and Weight Initialisation", topics: ["L1/L2", "Dropout", "Batch Norm", "Xavier/He Init"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — L1/L2, dropout, batch norm, Xavier/He initialisation, early stopping", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement L2 regularization, a dropout mask, and a batch norm forward pass from scratch\n• Deliberately overfit a network on 100 samples, then reduce overfitting with dropout(0.3) + L2" },
          ]
        },
      ]
    },
    {
      id: "dl-p3", title: "Phase 3 — Karpathy Micrograd (Days 10–12)",
      days: [
        { id: "dl10", day: 10, title: "Micrograd Part 1: Value Object and Chain Rule", topics: ["Value Class", "Backward Lambdas", "Computation Graph"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'The spelled-out intro to neural networks and backpropagation: building micrograd' (first ~1h15m)", url: "https://www.youtube.com/watch?v=VMj-3S1tku0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement a Value class with __add__, __mul__, __pow__, __neg__ and backward lambdas for each op\n• Build the computation graph for f=(a+b)*c and call .backward()\n• Verify every gradient analytically by hand" },
          ]
        },
        { id: "dl11", day: 11, title: "Micrograd Part 2: Full Engine and Neural Net", topics: ["Topological Sort", "MLP on Value", "Moons Dataset"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'building micrograd' (remaining ~1h10m)", url: "https://www.youtube.com/watch?v=VMj-3S1tku0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement topological sort for correct backward-pass ordering\n• Add tanh, exp, log operations to your Value engine\n• Build a 2-layer MLP entirely on top of Value, train it on the moons dataset to >90% accuracy with zero PyTorch" },
          ]
        },
        { id: "dl12", day: 12, title: "From Micrograd to PyTorch", topics: ["nn.Module", "nn.Linear", "Custom Layers"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — nn.Module, nn.Linear, custom layers", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Rewrite your Day 11 MLP using nn.Module and verify it reaches the same accuracy\n• Implement a custom layer with a learnable temperature-scaling parameter\n• Write autograd_vs_pytorch.md comparing your Value engine to PyTorch's autograd" },
          ]
        },
      ]
    },
    {
      id: "dl-p4", title: "Phase 4 — Classic NLP & Word Embeddings (Days 13–14) 🆕",
      days: [
        { id: "dl13", day: 13, title: "Classic NLP: TF-IDF and Bag-of-Words Era", isNew: true, topics: ["Tokenization", "Stemming vs Lemmatization", "TF-IDF from Scratch"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "CampusX — Text Preprocessing | NLP Course Lecture 3 (~1h07m)", url: "https://www.youtube.com/watch?v=6C0sLtw5ctc" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — TF-IDF explained (~13m)", url: "https://www.youtube.com/watch?v=zLMEnNbdh4Q" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a full preprocessing pipeline: lowercase → remove punctuation → tokenize → remove stopwords → stem vs lemmatize\n• Implement TF-IDF from scratch using the tf × idf formula\n• Rank documents by cosine similarity to a query\n• Train a Bag-of-Words Naive Bayes classifier to >80% accuracy\n• Write classic_nlp.md" },
          ]
        },
        { id: "dl14", day: 14, title: "Word Embeddings: Word2Vec, GloVe, FastText", isNew: true, topics: ["Skip-gram Word2Vec", "king-man+woman≈queen", "GloVe"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Jay Alammar — The Illustrated Word2vec: A Gentle Intro to Word Embeddings (~9m)", url: "https://www.youtube.com/watch?v=ISPId9Lhc1g" },
            { id: "v2", type: "video", label: "Video 2", description: "StatQuest — Word Embedding and Word2Vec (~20m)", url: "https://www.youtube.com/watch?v=viZrOnJclY0" },
            { id: "p", type: "paper", label: "Read", description: "Jay Alammar — The Illustrated Word2Vec", url: "https://jalammar.github.io/illustrated-word2vec/" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement a skip-gram Word2Vec model in PyTorch with negative sampling\n• Train on a small corpus and inspect nearest neighbors; use pretrained embeddings for analogy tests, since tiny corpora may not learn them\n• Load pre-trained GloVe vectors and run a word analogy test" },
          ]
        },
      ]
    },
    {
      id: "dl-p5", title: "Phase 5 — Karpathy Makemore (Days 15–20)",
      days: [
        { id: "dl15", day: 15, title: "Makemore Part 1: Bigram Language Model", topics: ["Bigram Counts", "NLL", "Sampling"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'The spelled-out intro to language modeling: building makemore' Part 1", url: "https://www.youtube.com/watch?v=PaCmpygFfXo" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a character-level bigram model on a names dataset using a count matrix\n• Compute the negative log-likelihood loss\n• Sample new names from the trained model" },
          ]
        },
        { id: "dl16", day: 16, title: "Makemore Part 2: MLP Language Model", topics: ["Embedding Table", "Context Window", "Tanh Hidden Layer"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — makemore Part 2 (MLP)", url: "https://www.youtube.com/watch?v=TCH_1BHY58I" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a 3-character context MLP: embedding lookup → concatenate → tanh hidden layer → linear output\n• Compute cross-entropy loss and compare NLL to the Day 15 bigram model" },
          ]
        },
        { id: "dl17", day: 17, title: "Makemore Part 3: Activations, Gradients, Batch Norm", topics: ["Activation Statistics", "Dead Neurons"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — makemore Part 3 (activations, gradients, BatchNorm)", url: "https://www.youtube.com/watch?v=P6sfmUTpUmc" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Plot activation and gradient histograms for every layer\n• Identify dead neurons in the network\n• Add batch normalization and show how it stabilises the activation distributions" },
          ]
        },
        { id: "dl18", day: 18, title: "Makemore Part 4: Backprop Ninja", topics: ["Manual Backprop", "Cross-Entropy Backward"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — makemore Part 4 (becoming a backprop ninja)", url: "https://www.youtube.com/watch?v=q8SA3rM6ckI" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Manually derive and implement the backward pass for cross-entropy loss, batch norm, and the embedding lookup\n• Verify every gradient matches PyTorch's autograd with torch.allclose" },
          ]
        },
        { id: "dl19", day: 19, title: "Makemore Part 5: WaveNet-Style Model", topics: ["Hierarchical Architecture", "Deeper Context Fusion"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — makemore Part 5 (WaveNet)", url: "https://www.youtube.com/watch?v=t3YJ5hKiMQ0" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement hierarchical fusion of character pairs into groups (WaveNet-style dilated structure)\n• Compare NLL to the flat MLP from Day 16" },
          ]
        },
        { id: "dl20", day: 20, title: "Makemore Consolidation", topics: ["Bigram → MLP → WaveNet Progression"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a side-by-side NLL comparison table across all 4 makemore models\n• Write lm_progression.md: the story from bigram to transformer in your own words, for interviews" },
          ]
        },
      ]
    },
    {
      id: "dl-p6", title: "Phase 6 — CNNs (Days 21–26)",
      days: [
        { id: "dl21", day: 21, title: "Convolution Operation from Scratch", topics: ["2D Convolution", "Filters", "Weight Sharing"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — What is a convolution, filters, feature maps", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement 2D convolution from scratch in NumPy (loop-based)\n• Apply edge-detection and blur kernels to a test image\n• Verify your output against torch.nn.functional.conv2d\n• Write convolution.md explaining what weight sharing means" },
          ]
        },
        { id: "dl22", day: 22, title: "CNN Architecture: Padding, Strides, Pooling, LeNet", topics: ["Padding", "Strides", "Max/Avg Pooling", "LeNet-5"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Padding, strides, pooling, LeNet-5", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Compute output dimensions by hand for a stack of conv+pool layers on 28×28 input\n• Implement LeNet-5 in nn.Module and train on MNIST — target ≥98% test accuracy" },
          ]
        },
        { id: "dl23", day: 23, title: "CNN Backpropagation", topics: ["Conv Layer Backward", "Max-Pool Gradient"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Backprop in CNNs Part 1 and 2", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement the backward pass for a single convolutional layer and max-pool layer from scratch\n• Verify with torch.allclose against PyTorch's autograd\n• Write cnn_backprop.md: why does max-pool only route gradient to the max position?" },
          ]
        },
        { id: "dl24", day: 24, title: "CNN Project: CIFAR-10 Classification", topics: ["4-Conv-Block CNN", "Data Augmentation"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Image classification project, data augmentation", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a 4-conv-block CNN with data augmentation and a cosine LR scheduler on CIFAR-10\n• Choose a validation baseline and training budget; report achieved accuracy without a universal target\n• Plot train vs validation accuracy; select using validation and evaluate the held-out test once" },
          ]
        },
        { id: "dl25", day: 25, title: "Transfer Learning and Pretrained Models", topics: ["Feature Extraction", "Fine-Tuning", "ResNet18"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Transfer learning, ImageNet", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Load resnet18(weights=ResNet18_Weights.DEFAULT), replace the classification head, fine-tune on a small 2-class dataset\n• Compare frozen-backbone vs full fine-tuning on accuracy and training time\n• Write transfer_learning.md: when to freeze vs fine-tune?" },
          ]
        },
        { id: "dl26", day: 26, title: "CNN Visualisation: What Filters Learn", topics: ["Filter Visualisation", "GradCAM"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — What does a CNN see?", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Visualise the first-layer filters of ResNet18 and confirm they resemble Gabor-like edge detectors\n• Run GradCAM on 5 CIFAR-10 images to see which pixels the network attends to\n• Write cnn_visualisation.md: why do shallow layers learn edges and deep layers learn abstract patterns?" },
          ]
        },
      ]
    },
    {
      id: "dl-p7", title: "Phase 7 — RNNs, LSTMs, GRUs (Days 27–33)",
      days: [
        { id: "dl27", day: 27, title: "Why RNNs? Architecture and Forward Pass", topics: ["RNN Cell", "Hidden State", "Recurrence"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Why RNNs vs ANNs, architecture, forward prop", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement the RNN cell recurrence formula from scratch\n• Run it on a 5-token toy sequence and inspect the hidden state at each step\n• Train nn.RNN on a simple sequential pattern task" },
          ]
        },
        { id: "dl28", day: 28, title: "RNN Types and BPTT", topics: ["BPTT", "Vanishing/Exploding Gradient", "Gradient Clipping"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — RNN types, BPTT, vanishing/exploding gradients", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement backpropagation through time (BPTT) for a 2-layer RNN\n• Plot gradient magnitude at each timestep for a 30-step sequence\n• Apply gradient clipping and observe the effect" },
          ]
        },
        { id: "dl29", day: 29, title: "LSTM: Architecture and Gates", topics: ["Forget/Input/Output Gate", "Cell State"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — LSTM Part 1 and Part 2 (all 4 gates)", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement an LSTM cell from scratch: forget gate, input gate, candidate cell state, output gate\n• Verify against torch.nn.LSTMCell\n• Write lstm.md explaining each gate's role" },
          ]
        },
        { id: "dl30", day: 30, title: "LSTM Project: Text Generation", topics: ["Character-Level LM", "Temperature/Nucleus Sampling"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — LSTM next-word predictor project", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Train a character-level LSTM on Tiny Shakespeare (same corpus you will reuse on Day 42 for direct comparison)\n• Sample generated text at 3 different temperatures\n• Implement nucleus (top-p=0.9) sampling\n• Compare output quality after 5 vs 20 training epochs" },
          ]
        },
        { id: "dl31", day: 31, title: "GRU, Deep RNNs, Bidirectional LSTMs", topics: ["GRU Gates", "BiLSTM", "Sentiment Analysis"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — GRU, stacked RNNs, BiLSTM", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement a GRU cell from scratch\n• Build a BiLSTM sentiment classifier on IMDB or SST-2\n• Compare single-direction vs bidirectional performance" },
          ]
        },
        { id: "dl32", day: 32, title: "Encoder-Decoder and Seq2Seq", topics: ["Seq2Seq", "Teacher Forcing", "Bottleneck Problem"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — History of LLMs, Encoder-Decoder / Seq2Seq", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build an LSTM encoder-decoder for a sequence reversal task\n• Add teacher forcing during training\n• Test on sequence lengths 5 vs 20 — observe how performance degrades on longer sequences (the bottleneck problem)" },
          ]
        },
        { id: "dl33", day: 33, title: "RNN Family Consolidation", topics: ["RNN → LSTM → GRU → Seq2Seq → Attention"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write rnn_family_summary.md as one coherent narrative: vanilla RNN → vanishing gradient problem → LSTM → GRU → Seq2Seq bottleneck → why attention became necessary" },
          ]
        },
      ]
    },
    {
      id: "dl-p8", title: "Phase 8 — Attention Mechanism (Days 34–37)",
      days: [
        { id: "dl34", day: 34, title: "Attention: Bahdanau and Luong", topics: ["Bahdanau Attention", "Attention Heatmap"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Attention mechanism, Bahdanau vs Luong", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "p", type: "paper", label: "Read", description: "Lilian Weng — Attention? Attention! (first half)", url: "https://lilianweng.github.io/posts/2018-06-24-attention/" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Add Bahdanau-style attention to your Day 32 Seq2Seq model\n• Visualise the attention weight matrix as a heatmap\n• Confirm the decoder attends to the correct encoder positions (sanity check: on sequence reversal, the attention heatmap should form a clean anti-diagonal)" },
          ]
        },
        { id: "dl35", day: 35, title: "Introduction to Transformers and Self-Attention Concept", topics: ["Self-Attention Intuition", "Q/K/V Concept"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "CampusX Deep Learning — Intro to Transformers, What is Self-Attention", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "v2", type: "video", label: "Video 2", description: "3Blue1Brown — 'But what is a GPT?' (27m)", url: "https://www.youtube.com/watch?v=wjZofJX0v4M" },
            { id: "p", type: "paper", label: "Read", description: "Jay Alammar — The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write transformer_intro.md summarising self-attention in your own words\n• Draw the Q/K/V computation on paper for a 4-token sequence" },
          ]
        },
        { id: "dl36", day: 36, title: "Self-Attention with Code", topics: ["Scaled Dot-Product Attention", "√d_k Scaling"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "CampusX Deep Learning — Self-attention with code, scaled dot-product", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "v2", type: "video", label: "Video 2", description: "3Blue1Brown — 'Attention in transformers, visually explained' (26m)", url: "https://www.youtube.com/watch?v=eMlx5fFNoYc" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement scores = (Q@K.T)/sqrt(d_k) → softmax → weights@V\n• Test with shape (batch=2, seq=6, d_model=64)\n• Visualise the resulting attention weight matrix" },
          ]
        },
        { id: "dl37", day: 37, title: "Multi-Head Attention and Positional Encoding", topics: ["Multi-Head Splitting", "Sinusoidal PE"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Multi-head attention, positional encoding", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Extend to multi-head attention: project Q/K/V into num_heads subspaces, attend in parallel, concatenate + project with W_o\n• Implement sinusoidal positional encoding from the original formula\n• Plot the PE heatmap for positions 0–50" },
          ]
        },
      ]
    },
    {
      id: "dl-p9", title: "Phase 9 — Full Transformer (Days 38–43)",
      days: [
        { id: "dl38", day: 38, title: "Transformer Encoder: LayerNorm, FFN, Residuals", topics: ["LayerNorm vs BatchNorm", "Feed-Forward Block"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Layer norm vs batch norm, encoder architecture", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement LayerNorm from scratch\n• Build a full encoder block: LN → Multi-Head Attention → Add&Norm → LN → Feed-Forward → Add&Norm\n• Stack 2 encoder blocks together" },
          ]
        },
        { id: "dl39", day: 39, title: "Transformer Decoder: Masked Attention and Cross-Attention", topics: ["Causal Mask", "Cross-Attention"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Masked self-attention, decoder, cross-attention", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement a causal mask (lower-triangular) for masked self-attention\n• Implement cross-attention where queries come from the decoder and keys/values from the encoder\n• Assemble the full decoder block" },
          ]
        },
        { id: "dl40", day: 40, title: "Full Encoder-Decoder Transformer", topics: ["Complete Transformer Class", "Beam Search"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CampusX Deep Learning — Full transformer inference", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Assemble the complete Transformer (embeddings + positional encoding + N encoder blocks + N decoder blocks + output linear)\n• Train on a number-reversal toy task\n• Implement both greedy decoding and beam search (width=3), compare outputs" },
          ]
        },
        { id: "dl41", day: 41, title: "How LLMs Store Facts + Full Paper Reading", topics: ["Factual Storage in Weights", "Attention Is All You Need"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "3Blue1Brown — 'How might LLMs store facts' (23m)", url: "https://www.youtube.com/watch?v=9-Jl0dxWQs8" },
            { id: "p", type: "paper", label: "Paper", description: "Attention Is All You Need — read the full paper, annotate every equation", url: "https://arxiv.org/abs/1706.03762" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write notes_attention_is_all_you_need.md summarising architecture and attention first; read remaining sections for full-depth understanding" },
          ]
        },
        { id: "dl42", day: 42, title: "Karpathy: Build GPT Part 1", topics: ["Head", "MultiHeadAttention", "Block"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'Let's build GPT: from scratch, in code, spelled out' (first ~1h)", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Code along building Head, MultiHeadAttention, FeedForward, and Block classes from scratch on the Shakespeare dataset\n• Commit after completing each class" },
          ]
        },
        { id: "dl43", day: 43, title: "Karpathy: Build GPT Part 2", topics: ["GPTLanguageModel", "val loss < 1.5"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'Let's build GPT' (remaining ~56m)", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Complete the GPTLanguageModel class and train it to validation loss < 1.5\n• Sample 500 characters from the trained model\n• Run an ablation removing positional encoding and observe the effect on generation quality\n• Write gpt_architecture.md" },
          ]
        },
      ]
    },
    {
      id: "dl-p10", title: "Phase 10 — BERT and Encoder-Only Models (Days 44–46) 🆕",
      days: [
        { id: "dl44", day: 44, title: "BERT: Architecture, Pre-training, and Fine-tuning", isNew: true, topics: ["Bidirectional Attention", "MLM", "NSP", "BERT vs GPT"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "StatQuest — Encoder-Only Transformers (like BERT) for RAG, Clearly Explained (~19m)", url: "https://www.youtube.com/watch?v=GDN649X_acE" },
            { id: "p", type: "paper", label: "Read", description: "Jay Alammar — The Illustrated BERT", url: "https://jalammar.github.io/illustrated-bert/" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement masked-language-model masking from scratch (mask 15% of tokens)\n• Fine-tune bert-base-uncased on SST-2, target ≥92% in 3 epochs\n• Fine-tune BertForTokenClassification for NER on CoNLL-2003\n• Compare DistilBERT vs BERT on accuracy, speed, and size\n• Write bert_vs_gpt.md as a comparison table" },
          ]
        },
        { id: "dl45", day: 45, title: "RoBERTa, T5, and the Encoder-Decoder Family", isNew: true, topics: ["RoBERTa", "T5 Text-to-Text"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "TechViz — T5: Exploring Limits of Transfer Learning with Text-to-Text Transformer (~13m)", url: "https://www.youtube.com/watch?v=91iLu6OOrwk" },
            { id: "p", type: "paper", label: "Paper", description: "T5 paper abstract", url: "https://arxiv.org/abs/1910.10683" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Fine-tune RoBERTa vs BERT on SST-2 and show the pretraining-quality gain\n• Run a T5-small pipeline across 3 different tasks (summarisation, translation, sentiment) using the same model\n• Fine-tune T5-small on a small CNN/DailyMail sample, measure ROUGE-L\n• Write transformer_families.md" },
          ]
        },
        { id: "dl46", day: 46, title: "Sentence Transformers (SBERT) and Semantic Similarity", isNew: true, topics: ["SBERT Siamese Network", "STS-B", "Semantic Search"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "James Briggs — Intro to Sentence Embeddings with Transformers (~31m)", url: "https://www.youtube.com/watch?v=WS1uVMGhlWQ" },
            { id: "p", type: "paper", label: "Paper", description: "Sentence-BERT paper abstract", url: "https://arxiv.org/abs/1908.10084" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Use all-MiniLM-L6-v2 to compute sentence embeddings\n• Measure Spearman correlation against human similarity scores on 20 STS-B pairs\n• Compare semantic search vs TF-IDF search on 500 sample sentences\n• Fine-tune SBERT with CosineSimilarityLoss\n• Write sbert_and_rag.md connecting SBERT to how retrieval works in RAG systems" },
          ]
        },
      ]
    },
    {
      id: "dl-p11", title: "Phase 11 — Hugging Face Ecosystem (Days 47–48) 🆕",
      days: [
        { id: "dl47", day: 47, title: "Hugging Face: Transformers, Datasets, Tokenizers, Evaluate", isNew: true, topics: ["pipeline() 8 tasks", "Tokenizer Internals"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Hugging Face NLP Course — Chapters 1–3 (~3h)", url: "https://huggingface.co/learn/nlp-course/chapter1/1" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Run all 8 pipeline() tasks: text-classification, NER, question-answering, summarization, translation, text-generation, zero-shot-classification, fill-mask\n• Do a tokenizer deep-dive: subword tokens, special tokens, truncation, padding\n• Load GLUE SST-2 with the datasets library" },
          ]
        },
        { id: "dl48", day: 48, title: "Hugging Face Trainer and GLUE Benchmarks", isNew: true, topics: ["Trainer API", "GLUE", "Model Hub Push"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Hugging Face NLP Course — Chapters 3–4", url: "https://huggingface.co/learn/nlp-course/chapter3/1" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Fine-tune BERT on 2 GLUE tasks (SST-2 + MRPC) using the Trainer API\n• Implement compute_metrics with the evaluate library\n• Push your fine-tuned model to the Hugging Face Hub with a model card" },
          ]
        },
      ]
    },
    {
      id: "dl-p12", title: "Phase 12 — GPT-2 Reproduction (Days 49–52)",
      days: [
        { id: "dl49", day: 49, title: "Karpathy: GPT-2 Reproduction Setup", topics: ["GPT-2 124M Architecture", "Weight Tying"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'Let's reproduce GPT-2 (124M)' Part 1", url: "https://www.youtube.com/watch?v=l8pRSuU81PU" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write model.py implementing the exact GPT-2 architecture with weight tying and causal self-attention\n• Verify parameter count against the stated GPT-2 small configuration; a meta-device or parameter-shape count is sufficient for constrained hardware" },
          ]
        },
        { id: "dl50", day: 50, title: "Karpathy: GPT-2 Training Loop and DataLoader", topics: ["Gradient Accumulation", "Cosine LR Warmup"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'Let's reproduce GPT-2' Part 2", url: "https://www.youtube.com/watch?v=l8pRSuU81PU" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a DataLoader using tiktoken for fast tokenisation\n• Implement gradient accumulation, a cosine LR schedule with warmup, and AdamW with weight decay" },
          ]
        },
        { id: "dl51", day: 51, title: "Karpathy: GPT-2 Optimisation and Sampling", topics: ["Flash Attention", "torch.compile()", "HellaSwag"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'Let's reproduce GPT-2' Part 3", url: "https://www.youtube.com/watch?v=l8pRSuU81PU" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Benchmark Flash Attention and torch.compile() only when supported; keep a standard attention/eager fallback\n• Use BF16 mixed precision only on supported hardware; otherwise use FP32\n• Run a bounded HellaSwag zero-shot evaluation and sample from your model; distinguish pretrained checkpoint evaluation from a small training run" },
          ]
        },
        { id: "dl52", day: 52, title: "Karpathy GPT-2 Consolidation", topics: ["Architecture Comparison", "Pre-training Costs"],
          tasks: [
            { id: "p", type: "paper", label: "Read", description: "Sebastian Raschka — Build LLM from Scratch (Ch 1–3)", url: "https://github.com/rasbt/LLMs-from-scratch" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Write notes_pretraining.md documenting your GPT-2 architecture decisions and estimating the compute cost of a 124M full training run" },
          ]
        },
      ]
    },
    {
      id: "dl-p13", title: "Phase 13 — LLM Fine-tuning (Days 53–55)",
      days: [
        { id: "dl53", day: 53, title: "Instruction Tuning and RLHF", topics: ["SFT", "Reward Model", "PPO"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — Deep Dive into LLMs like ChatGPT (RLHF / instruction tuning chapter)", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI" },
            { id: "p", type: "paper", label: "Paper", description: "InstructGPT paper abstract + Figure 2", url: "https://arxiv.org/abs/2203.02155" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Run SFT on a small instruction dataset in Alpaca format\n• Write rlhf_notes.md describing the SFT → reward model → PPO pipeline" },
          ]
        },
        { id: "dl54", day: 54, title: "LoRA Fine-tuning for LLMs", topics: ["LoRA", "PEFT", "QLoRA"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Umar Jamil — LoRA: Low-Rank Adaptation of Large Language Models (Explained visually + PyTorch code from scratch) (~27m)", url: "https://www.youtube.com/watch?v=PXWYUTMt-AU" },
            { id: "p", type: "paper", label: "Paper", description: "LoRA paper — abstract + Section 2 + Figure 1", url: "https://arxiv.org/abs/2106.09685" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Apply LoraConfig(r=8, target_modules=[q_proj, v_proj]) to Qwen2.5-0.5B-Instruct (or Qwen2.5-1.5B-Instruct); measure the actual trainable parameter count and fraction; do not impose a universal percentage\n• Apply QLoRA with 4-bit quantisation only on supported hardware; otherwise run ordinary LoRA and document QLoRA setup requirements\n• Merge with .merge_and_unload() where supported (reload compatible unquantized base if needed); compare held-out task metrics and general-domain regressions" },
          ]
        },
        { id: "dl55", day: 55, title: "Tokenization Deep Dive: BPE", topics: ["BPE Algorithm", "Tiktoken"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Karpathy — 'Let's build the GPT Tokenizer'", url: "https://www.youtube.com/watch?v=zduSFxRajkE" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement byte-pair encoding from scratch: iteratively merge the most frequent character pair\n• Build a 500-token vocabulary on a small corpus\n• Compare your tokenizer's output to tiktoken on the same text" },
          ]
        },
      ]
    },
    {
      id: "dl-p14", title: "Phase 14 — Scale and Architecture (Days 56–58) 🆕",
      days: [
        { id: "dl56", day: 56, title: "Scaling Laws: Chinchilla", isNew: true, topics: ["Compute-Optimal Training", "20 tokens/param"],
          tasks: [
            { id: "p", type: "paper", label: "Paper", description: "Chinchilla Scaling Laws paper abstract + Figure 1", url: "https://arxiv.org/abs/2203.15556" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Plot loss vs model size and loss vs token count using the paper's reported data\n• Compute the compute-optimal token count for a hypothetical 7B parameter model\n• Write scaling_laws.md explaining what the paper actually claimed vs the common misreading" },
          ]
        },
        { id: "dl57", day: 57, title: "Mixture of Experts (MoE)", isNew: true, topics: ["Sparse MoE", "Router/Gating", "Mixtral"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Maarten Grootendorst — A Visual Guide to Mixture of Experts (MoE) in LLMs (~20m)", url: "https://www.youtube.com/watch?v=sOPDGQjFcuM" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement a simple MoE layer: a router network selects the top-k of N experts, outputs are weighted-combined\n• Add a load-balancing auxiliary loss to encourage even expert usage\n• Write moe_notes.md: what problem does MoE solve at scale?" },
          ]
        },
        { id: "dl58", day: 58, title: "Knowledge Distillation", isNew: true, topics: ["Teacher-Student", "Soft Targets", "DistilBERT"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "CodeEmporium — Knowledge Distillation in Neural Networks Explained (~13m)", url: "https://www.youtube.com/watch?v=BUCSTKQOzcM" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Train a teacher CNN (e.g. ResNet18) then distill it into a smaller student CNN using KL-divergence on soft targets\n• Compare temperature T=4 vs T=1 in the distillation loss\n• Load distilbert-base-uncased and verify the '40% smaller, 60% faster, 97% of performance' claim on SST-2" },
          ]
        },
      ]
    },
    {
      id: "dl-p15", title: "Phase 15 — Generative Models (Days 59–60) 🆕",
      days: [
        { id: "dl59", day: 59, title: "GANs and VAEs: Generative Model Families", isNew: true, topics: ["GAN Adversarial Training", "VAE ELBO Loss"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "DeepBean — Understanding GANs (Generative Adversarial Networks) (~27m)", url: "https://www.youtube.com/watch?v=RAa55G-oEuk" },
            { id: "v2", type: "video", label: "Video 2", description: "Deepia — Variational Autoencoders | Generative AI Animated (~20m)", url: "https://www.youtube.com/watch?v=qJeaCHQ1k2w" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Core (Session A — ~2h): build a VAE from scratch on MNIST (encoder producing μ and σ², reparameterization trick, decoder, ELBO loss) and interpolate between two digits in latent space\n• Stretch (Session B — separate sitting): build a GAN from scratch on MNIST (generator: noise→tanh→28×28 image, discriminator: image→sigmoid) under a configurable epoch/time budget and generate a 4×4 grid of fake digits\n• Write generative_model_families.md comparing GAN adversarial stability vs VAE ELBO reconstruction/blurriness" },
          ]
        },
        { id: "dl60", day: 60, title: "Diffusion Models: DDPM and Stable Diffusion Architecture", isNew: true, topics: ["Forward Diffusion", "DDPM Reverse Process", "Stable Diffusion"],
          tasks: [
            { id: "v", type: "video", label: "Video", description: "Yannic Kilcher — DDPM: Diffusion Models Beat GANs on Image Synthesis (~55m)", url: "https://www.youtube.com/watch?v=W-O7AZNzbzQ" },
            { id: "p", type: "paper", label: "Paper", description: "Lilian Weng — Diffusion Models · DDPM paper abstract", url: "https://arxiv.org/abs/2006.11239" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Core (Session A — ~2h): implement the forward diffusion process with a linear noise schedule over T=1000 steps, visualise the image being progressively destroyed, and train a small DDPM on MNIST (5–10 epochs) using diffusers's UNet2DModel to sample new digits through the reverse process\n• Stretch (Session B — separate sitting): replace UNet2DModel by writing a minimal U-Net with sinusoidal time embeddings from scratch\n• Write stable_diffusion.md explaining latent diffusion, CLIP text conditioning, and classifier-free guidance" },
          ]
        },
      ]
    },
    {
      id: "dl-p16", title: "Phase 16 — Vision Transformers (Day 61) 🆕",
      days: [
        { id: "dl61", day: 61, title: "ViT, CLIP, and Vision-Language Models", isNew: true, topics: ["Patch Embedding", "CLIP Contrastive Pretraining"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "CodeEmporium — Vision Transformers (ViT) Explained (~22m)", url: "https://www.youtube.com/watch?v=Hnsrm1ezI3g" },
            { id: "v2", type: "video", label: "Video 2", description: "Yannic Kilcher — OpenAI CLIP: Connecting Text and Images (Paper Explained, ~48m)", url: "https://www.youtube.com/watch?v=T9XSU0pKX2E" },
            { id: "p", type: "paper", label: "Paper", description: "ViT paper abstract + Figure 1", url: "https://arxiv.org/abs/2010.11929" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Implement ViT from scratch (patch_size=4, d_model=128, 4 heads, 4 layers) on CIFAR-10, compare validation accuracy to your Day 24 CNN with matching dataset splits and comparable compute budgets\n• Use CLIP for zero-shot classification with 5 hand-written label descriptions\n• Build a small semantic image search demo on 200 images\n• Write vit_vs_cnn.md on the inductive bias trade-off" },
          ]
        },
      ]
    },
    {
      id: "dl-p17", title: "Phase 17 — MLOps (Days 62–63) 🆕",
      days: [
        { id: "dl62", day: 62, title: "Experiment Tracking: W&B and MLflow", isNew: true, topics: ["wandb.init()", "Hyperparameter Sweeps"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Weights & Biases — Integrate W&B with PyTorch (~24m)", url: "https://www.youtube.com/watch?v=G7GH0SeNBMA" },
            { id: "v2", type: "video", label: "Video 2", description: "Pierce Portfolio — MLFlow: A Quickstart Guide (~14m)", url: "https://www.youtube.com/watch?v=cjeCAoW83_U" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Log loss, accuracy, and misclassified images to W&B during CIFAR-10 training\n• Run a sweep of 3 learning rates × 2 batch sizes (6 runs) and view the parallel-coordinates plot\n• Repeat the same experiment logging to MLflow with log_param/log_metric/log_model\n• Write experiment_tracking.md: 4 things every training run must log" },
          ]
        },
        { id: "dl63", day: 63, title: "Model Deployment: Gradio, Streamlit, ONNX", isNew: true, topics: ["Gradio", "HF Spaces", "ONNX Export"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "AssemblyAI — Gradio Crash Course: Build & Share ML Apps (~14m)", url: "https://www.youtube.com/watch?v=eE7CamOE-PA" },
            { id: "v2", type: "video", label: "Video 2", description: "DigitalSreeni — ONNX: Open Format for Machine Learning Models (~14m)", url: "https://www.youtube.com/watch?v=0t2jOBZSd6s" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build a Gradio BERT sentiment demo with a temperature slider, deploy it to Hugging Face Spaces\n• Build a Streamlit GPT text generator using st.write_stream(), deploy to Streamlit Cloud\n• Export your CIFAR-10 CNN to ONNX and measure the CPU latency speedup vs raw PyTorch" },
          ]
        },
      ]
    },
    {
      id: "dl-p18", title: "Phase 18 — Advanced Topics (Days 64–65) 🆕",
      days: [
        { id: "dl64", day: 64, title: "Catastrophic Forgetting and Continual Learning", isNew: true, topics: ["EWC", "Fisher Information Matrix"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "Deep Learning Simplified — Overcoming Catastrophic Forgetting (EWC Paper Review, ~22m)", url: "https://www.youtube.com/watch?v=RIbe-qW9nqY" },
            { id: "v2", type: "video", label: "Video 2", description: "LangChain — The Boring Version of Continual Learning (~21m)", url: "https://www.youtube.com/watch?v=StDAmjuQOE4" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Core (Session A — ~2h): demonstrate catastrophic forgetting on Split-MNIST or Permuted-MNIST (fast enough to iterate in minutes), then implement Elastic Weight Consolidation (EWC) using the Fisher Information Matrix to penalise changes to important weights and measure retention recovery\n• Stretch (Session B — separate sitting): fine-tune GPT-2 on a narrow domain and evaluate general-knowledge performance before/after (compare full fine-tuning vs LoRA)\n• Write catastrophic_forgetting.md on the stability-plasticity dilemma and whether LoRA mitigates forgetting in your experiment; it is not guaranteed" },
          ]
        },
        { id: "dl65", day: 65, title: "Test-Time Compute and Reasoning Models", isNew: true, topics: ["Test-Time Compute", "PRM/ORM", "DeepSeek-R1/GRPO"],
          tasks: [
            { id: "v1", type: "video", label: "Video 1", description: "bycloud — OpenAI o1's New Paradigm: Test-Time Compute Explained (~16m)", url: "https://www.youtube.com/watch?v=pi7LF-OpO6k" },
            { id: "v2", type: "video", label: "Video 2", description: "Shaw Talebi — How to Train LLMs to Think (o1 & DeepSeek-R1 / GRPO, ~33m)", url: "https://www.youtube.com/watch?v=RveLjcNl0ds" },
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Test a model on 5 hard math problems with no prompting, then CoT prompting, then Self-Consistency (5 runs + majority vote) — compare accuracy\n• Implement a verifier-based test-time-compute loop: generator produces 5 candidates, a heuristic verifier picks the best\n• Write test_time_compute.md: PRM vs ORM, and when additional test-time compute improves or worsens results across task types; compare fixed budgets" },
          ]
        },
      ]
    },
    {
      id: "dl-p19", title: "Phase 19 — Portfolio Projects and Final Synthesis (Days 66–69)", isNew: true,
      days: [
        { id: "dl66", day: 66, title: "Portfolio Project 1: Text Classification API with a Fine-Tuned Transformer", isNew: true, topics: ["Fine-Tuned BERT/DistilBERT", "FastAPI Serving", "Docker Deployment"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Pick a real text classification dataset (sentiment/topic/intent); fine-tune BERT or DistilBERT using the Hugging Face Trainer\n• Track experiments with MLflow or W&B, log metrics and the best checkpoint\n• Wrap inference in a FastAPI /predict endpoint with a Pydantic schema, add a /health endpoint\n• Containerise with Docker, deploy to an available host only within budget, or provide a reproducible local demo\n• Write a README with problem statement, dataset, model choice reasoning, eval metrics, and a live demo link or local demo instructions\n• Save as production-text-classifier/" },
          ]
        },
        { id: "dl67", day: 67, title: "Portfolio Project 2: Multimodal Search Engine with CLIP", isNew: true, topics: ["CLIP Embeddings", "Vector Search", "Text-to-Image Retrieval"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Build an image search engine: embed a few hundred images with CLIP, store vectors in a simple index (FAISS or a vector DB)\n• Accept a text query, embed it with CLIP's text encoder, retrieve the most similar images by cosine similarity\n• Build a minimal Gradio or Streamlit UI: type a query, see the top-5 matching images\n• Deploy to Hugging Face Spaces if available within budget, or provide a reproducible local demo\n• Write a README explaining how CLIP's joint text-image embedding space makes this possible\n• Save as multimodal-search-engine/" },
          ]
        },
        { id: "dl68", day: 68, title: "Portfolio Project 3: LoRA-Tuned Domain Assistant", isNew: true, topics: ["LoRA Fine-Tuning", "Domain-Specific Dataset", "Before/After Comparison"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Pick a narrow domain (customer support for a product, a coding style, a specific tone) and assemble 100-300 instruction examples\n• Apply LoRA fine-tuning to a small modern instruct model (e.g. Qwen2.5-0.5B-Instruct or Qwen2.5-1.5B-Instruct) using peft\n• Build a before/after comparison on held-out prompts: quantitative task metrics, qualitative errors, and general-domain regressions\n• Merge weights with merge_and_unload(), package for inference\n• Build a simple chat UI (Streamlit/Gradio) to demo the tuned assistant\n• Write a README documenting dataset curation, training config, a 5-prompt before/after evaluation table, and an inference latency + VRAM comparison table (base FP16 vs 4-bit QLoRA vs merged adapter)\n• Save as domain-assistant-lora/" },
          ]
        },
        { id: "dl69", day: 69, title: "Final Synthesis: Repo Polish and Self-Assessment", topics: ["README", "Architecture Diagrams", "10 Final Questions"],
          tasks: [
            { id: "h", type: "hands_on", label: "Hands-on", description: "• Re-run all 3 portfolio projects plus your GPT-2 reproduction end to end, confirm each still works\n• Write a top-level repo README linking all 4 major demos with architecture diagrams and a component table\n• Update your resume with the 3 portfolio projects and their live URLs or reproducible local demo links" },
            { id: "p", type: "practice", label: "Practice", description: "Answer these 10 questions from memory, no notes: BERT vs GPT architecture, the vanishing gradient problem, what Q/K/V represent, Chinchilla scaling laws, how LoRA works, the DDPM forward/reverse process, ViT vs CNN inductive bias, why Mixture-of-Experts helps at scale, knowledge distillation's soft targets, and what test-time compute actually buys you" },
          ]
        },
      ]
    },
  ]
};

course.resources = {
  sourceGuide: [
    { label: "3B1B — 3Blue1Brown Neural Networks playlist", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi", description: "Visual intuition — watch before CampusX/Karpathy on any new concept." },
    { label: "CX-DL — CampusX 100 Days of Deep Learning", url: "https://www.youtube.com/playlist?list=PLKnIA16_RmvYuZauWaPlRTC54KxSNLtNn", description: "Main theory + code backbone. 84+ lectures." },
    { label: "AK — Andrej Karpathy: Neural Networks Zero to Hero", url: "https://karpathy.ai/zero-to-hero.html", description: "Deep from-scratch implementations." },
    { label: "AK-LLM — Andrej Karpathy: Deep Dive into LLMs", url: "https://www.youtube.com/watch?v=7xTGNNLPyMI", description: "3h31m end-to-end LLM stack." },
    { label: "HF — Hugging Face NLP Course", url: "https://huggingface.co/learn/nlp-course/chapter1/1", description: "Free, comprehensive HF ecosystem course (Days 47–48)." },
  ],
  referenceMaterial: [
    { label: "Jay Alammar — The Illustrated Word2Vec", url: "https://jalammar.github.io/illustrated-word2vec/", description: "Read during Day 14." },
    { label: "Jay Alammar — The Illustrated BERT", url: "https://jalammar.github.io/illustrated-bert/", description: "Read during Day 44." },
    { label: "Jay Alammar — The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/", description: "Read during Days 38–43." },
    { label: "Vaswani et al. — Attention Is All You Need (2017)", url: "https://arxiv.org/abs/1706.03762", description: "Read during Day 42." },
    { label: "Devlin et al. — BERT (2018)", url: "https://arxiv.org/abs/1810.04805", description: "Read during Day 44." },
    { label: "Reimers & Gurevych — Sentence-BERT (2019)", url: "https://arxiv.org/abs/1908.10084", description: "Read during Day 46." },
    { label: "Chinchilla Scaling Laws (2022)", url: "https://arxiv.org/abs/2203.15556", description: "Read during Day 56." },
    { label: "LoRA Paper (2022)", url: "https://arxiv.org/abs/2106.09685", description: "Read during Day 54." },
    { label: "Sebastian Raschka — Build LLM from Scratch (GitHub)", url: "https://github.com/rasbt/LLMs-from-scratch", description: "Reference across Days 50–55." },
    { label: "Lilian Weng — Diffusion Models", url: "https://lilianweng.github.io/posts/2021-07-11-diffusion-models/", description: "Read during Day 60." },
    { label: "GPT-2 Paper (2019)", url: "https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf", description: "Scaling + web data — Day 50." },
    { label: "T5 Paper (2019)", url: "https://arxiv.org/abs/1910.10683", description: "Text-to-text unification — Day 45." },
    { label: "DDPM Paper (2020)", url: "https://arxiv.org/abs/2006.11239", description: "Diffusion models — Day 60." },
    { label: "ViT Paper (2020)", url: "https://arxiv.org/abs/2010.11929", description: "Transformers for vision — Day 61." },
    { label: "InstructGPT Paper (2022)", url: "https://arxiv.org/abs/2203.02155", description: "RLHF — Day 53." },
    { label: "LLaMA 2 Paper (2023)", url: "https://arxiv.org/abs/2307.09288", description: "Modern open LLM architecture — Day 69." },
  ],
  portfolioTitle: "3 Industry Portfolio Projects (Days 66–68)",
  portfolioIntro: "Everything before Day 66 builds deep understanding through from-scratch implementation. These 3 days turn those skills into standalone, resume-ready, deployed projects — each a separate repo with a live demo link or reproducible local demo: a production text classification API (fine-tuned DistilBERT + FastAPI + Docker), a multimodal semantic search engine (SBERT + CLIP + vector index), and a fine-tuned domain assistant using LoRA/QLoRA.",
  repoStructure: `dl-llm-roadmap/
├── phase1_math/
├── phase2_ann/
│   ├── forward_pass.py
│   ├── backprop_numpy.py
│   ├── activations.py
│   ├── optimizers.py
│   └── regularization.py
├── phase3_micrograd/
│   ├── value.py
│   ├── engine.py
│   └── nn.py
├── phase4_nlp_classics/
│   ├── preprocessing.py
│   ├── tfidf.py
│   └── word2vec.py
├── phase5_makemore/
│   ├── bigram.py
│   ├── mlp.py
│   ├── mlp_batchnorm.py
│   ├── backprop_ninja.py
│   └── wavenet.py
├── phase6_cnn/
│   ├── conv_scratch.py
│   ├── lenet.py
│   ├── cnn_backprop.py
│   ├── cifar10_classifier.py
│   ├── transfer_learning.py
│   └── visualisation.py
├── phase7_rnn/
│   ├── rnn_cell.py
│   ├── bptt.py
│   ├── lstm_cell.py
│   ├── lstm_text_gen.py
│   ├── gru_bilstm.py
│   └── seq2seq.py
├── phase8_attention/
│   ├── bahdanau_attention.py
│   ├── self_attention.py
│   └── multi_head_attention.py
├── phase9_transformer/
│   ├── encoder_block.py
│   ├── decoder_block.py
│   └── transformer.py
├── phase10_bert/
│   ├── bert_classification.py
│   ├── bert_ner.py
│   └── sbert_similarity.py
├── phase11_huggingface/
│   ├── hf_pipelines.py
│   ├── hf_trainer.py
│   ├── glue_benchmark.py
│   └── t5_tasks.py
├── phase12_gpt/
│   ├── gpt.py
│   ├── tokenizer.py
│   └── gpt2_repro/
│       ├── model.py
│       └── train.py
├── phase13_llm/
│   ├── finetune_lora.py
│   └── notes_pretraining.md
├── phase14_scale_arch/
│   ├── scaling_laws.md
│   ├── moe_scratch.py
│   ├── distillation.py
│   └── efficient_inference.py
├── phase15_generative/
│   ├── gan_scratch.py
│   ├── vae_scratch.py
│   └── diffusion_ddpm.py
├── phase16_vision/
│   ├── vit_scratch.py
│   └── clip_demo.py
├── phase17_mlops/
│   ├── wandb_experiment.py
│   ├── mlflow_experiment.py
│   ├── gradio_demo.py
│   └── onnx_export.py
├── phase18_advanced/
│   ├── continual_learning.py
│   └── test_time_compute.py
├── production-text-classifier/   (Day 66 — standalone project)
├── multimodal-search-engine/     (Day 67 — standalone project)
├── domain-assistant-lora/        (Day 68 — standalone project)
├── papers/
└── README.md`,
  mentalModel: `Era 1 — Classic NLP (pre-2013):         TF-IDF, bag of words, no semantics
Era 2 — Word Embeddings (2013–2017):     Word2Vec, GloVe — static dense vectors
Era 3 — RNNs (2014–2017):               LSTMs, GRUs — sequential, slow
Era 4 — Attention + Transformers (2017): Self-attention, parallel, scalable
Era 5 — BERT + Pre-training (2018):      Encoder models, transfer learning for NLP
Era 6 — GPT + Scale (2019–2022):        Decoder models, few-shot, emergent abilities
Era 7 — Instruction Tuning (2022):       RLHF, SFT, alignment, chat models
Era 8 — Efficient LLMs (2023–2024):     LoRA, MoE, KV cache, quantisation, open weights
Era 9 — Reasoning (2024–present):       TTC, PRMs, chain-of-thought at inference time

Parallel tracks:
Vision:    CNN → ResNet → ViT → CLIP → Diffusion → multimodal LLMs
Generative: GAN → VAE → Diffusion → LLM-native image generation
MLOps:     no tracking → W&B/MLflow → HF Hub → automated eval pipelines

If you can explain every arrow in this timeline — what problem each era
solved, what limitation it left behind, and what the next era did to fix
it — you have the understanding that separates a candidate who has
watched tutorials from one who has actually built things.`,
};

export default course;

