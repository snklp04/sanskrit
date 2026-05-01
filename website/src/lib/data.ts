export const PROJECT = {
  title: "Sanskrit NMT",
  fullTitle: "Sanskrit-to-English Neural Machine Translation",
  tagline: "Translating ancient Sanskrit epics with modern AI",
  description:
    "A 16.3M-parameter Transformer Encoder-Decoder translating Sanskrit shlokas from the Ramayana & Mahabharata into English.",
  github: "https://github.com/",
  paper: "https://aclanthology.org/2021.wat-1.22/",
};

export const STATS = {
  trainingPairs: "93,030",
  parameters: "16.3M",
  bleu: "7.09",
  chrf: "29.41",
  meteor: "27.10",
  epochs: 17,
  bestEpoch: 12,
  bestValLoss: 4.286,
  totalTrainingTime: "66.6 min",
  device: "NVIDIA RTX 5050 (8 GB)",
};

export const MODEL_CONFIG = {
  architecture: "Transformer Encoder-Decoder (Vaswani et al., 2017)",
  d_model: 256,
  nhead: 8,
  num_encoder_layers: 3,
  num_decoder_layers: 3,
  dim_feedforward: 512,
  dropout: 0.1,
  vocab_size_src: 16000,
  vocab_size_tgt: 16000,
  max_seq_len: 128,
  label_smoothing: 0.1,
  totalParams: "16,258,688",
  tokenization: "SentencePiece BPE, 16K vocab per language",
  optimizer: "Adam (β₁=0.9, β₂=0.98)",
  peakLR: "5e-4",
  lrSchedule: "Linear warmup (2000 steps) + cosine annealing",
  batchSize: 64,
  earlyStoppingPatience: 5,
  specialTokens: {
    pad: 0,
    bos: 1,
    eos: 2,
    unk: 3,
  },
};

export const DATASET_STATS = {
  train: {
    pairs: 75161,
    sanskrit: {
      words: 844761,
      vocab: 267523,
      ttr: 0.3167,
      avgWordLen: 7.78,
      avgSentLen: 11.24,
      medSentLen: 10,
    },
    english: {
      words: 2335257,
      vocab: 81823,
      ttr: 0.035,
      avgWordLen: 4.78,
      avgSentLen: 31.07,
      medSentLen: 27,
    },
  },
  dev: {
    pairs: 6148,
    sanskrit: {
      words: 71130,
      vocab: 36193,
      ttr: 0.5088,
      avgWordLen: 7.73,
      avgSentLen: 11.57,
      medSentLen: 10,
    },
    english: {
      words: 195956,
      vocab: 20429,
      ttr: 0.1043,
      avgWordLen: 4.74,
      avgSentLen: 31.87,
      medSentLen: 27,
    },
  },
  test: {
    pairs: 11721,
    sanskrit: {
      words: 130816,
      vocab: 60526,
      ttr: 0.4627,
      avgWordLen: 7.82,
      avgSentLen: 11.16,
      medSentLen: 10,
    },
    english: {
      words: 359532,
      vocab: 29509,
      ttr: 0.0821,
      avgWordLen: 4.8,
      avgSentLen: 30.67,
      medSentLen: 27,
    },
  },
};

export const TRAINING_HISTORY = {
  train_loss: [6.861, 5.372, 4.920, 4.621, 4.417, 4.267, 4.150, 4.052, 3.968, 3.895, 3.828, 3.767, 3.713, 3.659, 3.611, 3.565, 3.522],
  val_loss: [5.626, 5.061, 4.735, 4.552, 4.445, 4.378, 4.338, 4.313, 4.298, 4.289, 4.288, 4.286, 4.290, 4.302, 4.310, 4.316, 4.324],
  train_ppl: [954.6, 215.3, 137.0, 101.6, 82.8, 71.3, 63.4, 57.5, 52.9, 49.2, 46.0, 43.2, 41.0, 38.8, 37.0, 35.4, 33.9],
  val_ppl: [277.6, 157.8, 113.9, 94.9, 85.2, 79.6, 76.5, 74.7, 73.6, 72.9, 72.8, 72.7, 73.0, 73.8, 74.4, 74.9, 75.5],
  learning_rates: [2.94e-4, 5.0e-4, 4.97e-4, 4.92e-4, 4.83e-4, 4.72e-4, 4.58e-4, 4.41e-4, 4.22e-4, 4.01e-4, 3.78e-4, 3.54e-4, 3.28e-4, 3.01e-4, 2.74e-4, 2.46e-4, 2.18e-4],
  epoch_times: [156.9, 151.5, 148.2, 148.5, 151.6, 150.2, 150.8, 150.4, 149.1, 135.5, 137.1, 136.5, 135.2, 132.2, 132.4, 1684.7, 141.8],
};

export const TEST_METRICS = {
  bleu: 7.09,
  bleu_1: 33.83,
  bleu_2: 10.18,
  bleu_3: 4.09,
  bleu_4: 1.80,
  bleu_bp: 1.0,
  chrf: 29.41,
  chrfpp: 27.91,
  meteor: 27.10,
  ter: 100.04,
  avg_hyp_length: 32.02,
  avg_ref_length: 30.36,
  length_ratio: 1.05,
  sentence_bleu_mean: 7.33,
  sentence_bleu_std: 6.51,
  sentence_bleu_median: 5.17,
  quality_buckets: {
    "0-10": { count: 9019, pct: 76.9 },
    "10-20": { count: 2034, pct: 17.4 },
    "20-30": { count: 543, pct: 4.6 },
    "30-40": { count: 85, pct: 0.7 },
    "40-50": { count: 33, pct: 0.3 },
    "50+": { count: 7, pct: 0.06 },
  },
};

export const SAMPLE_TRANSLATIONS = [
  {
    id: 1,
    src: "विश्वामित्रवचः श्रुत्वा राघवः सहलक्ष्मणः। विस्मयं परमं गत्वा विश्वामित्रमथाब्रवीत्॥",
    hyp: "Hearing Viśvāmitra's words, Rāghava, with Lakṣmaṇa, said to Viśvāmitra, \"O you having gone to the great ascetic, I have been greatly astonished.",
    ref: "Hearing the words of Viśvāmitra, Rāghava, together with Lakṣmaṇa, was struck with amazement, and spoke to Viśvāmitra, saying,",
  },
  {
    id: 2,
    src: "अत्यद्भुतमिदं ब्रह्मन् कथितं परमं त्वया। गङ्गावतरणं पुण्यं सागरस्यापि पूरणम्॥",
    hyp: "O Brāhmaṇa, you have described to me the great and excellent history of Gaṅgā. It is also the sacred ocean of the waters of the Ganges.",
    ref: "O Brāhmaṇa, wonderful is the story that you have recited to us, viz; that of Gaṅgā's sacred dissension and the replenishing of the Ocean.",
  },
  {
    id: 5,
    src: "ततः प्रभाते विमले विश्वामित्रं तपोधनम्। उवाच राघवो वाक्यं कृताह्निकमरिंदमः॥",
    hyp: "Then Rāghava, the subduer of foes, having performed the morning rites, addressed Viśvāmitra, saying.",
    ref: "Then in the morning which happened to be bright, that subduer of his foes, Raghu's descendant, addressed the ascetic Viśvāmitra, who had finished his devotion.",
  },
  {
    id: 10,
    src: "अथ रामो महाप्राज्ञो विश्वामित्रं महामुनिम्। पप्रच्छ प्राञ्जलिर्भूत्वा विशालामुत्तमां पुरीम्॥",
    hyp: "Then the highly wise Rāma, having folded his hands, asked the best of ascetics, saying.",
    ref: "Then the highly wise Rāma, with folded hands, asked that mighty ascetic Viśvāmitra concerning the excellent city of Viśālā.",
  },
  {
    id: 12,
    src: "तस्य तद् वचनं श्रुत्वा रामस्य मुनिपुङ्गवः। आख्यातुं तत्समारेभे विशालायाः पुरातनम्॥",
    hyp: "Hearing these words of Rāma, that foremost of ascetics, desirous of hearing the words of Rāma, began to relate to him the old story.",
    ref: "Hearing those words of Rāma, that foremost of ascetics began to relate the history of Viśālā, saying,",
  },
  {
    id: 20,
    src: "अथ देवा महादेवं शङ्करं शरणार्थिनः। जग्मुः पशुपतिं रुद्रं त्राहि त्राहीति तुष्टुवुः॥",
    hyp: "The gods, the lord of the universe, desirous of protection, went to Śaṅkara for the protection of Rudra.",
    ref: "And thereupon, intending to seek refuge, they appeared before that mighty god, Śaṅkara, or Paśupati, or Rudra, hymning him.",
  },
  {
    id: 25,
    src: "ततो देवाः सगन्धर्वास्तुष्टवुर्मधुसूदनम्। त्वं गतिः सर्वभूतानां विशेषेण दिवौकसाम् ॥",
    hyp: "Thereupon the celestials, the Gandharvas, the Asuras, the slayer of the enemies, began to pour forth blessings upon the gods.",
    ref: "Thereupon the gods and the Gandharvas fell to extolling the slayer of Madhu, saying, \"You are the way of all beings, of the celestials in especial.\"",
  },
];

export const EXAMPLE_SHLOKAS = [
  {
    id: 1,
    text: "धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः। मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय॥",
    label: "Bhagavad Gītā 1.1 — Dhṛtarāṣṭra asks Sañjaya",
  },
  {
    id: 2,
    text: "विश्वामित्रवचः श्रुत्वा राघवः सहलक्ष्मणः। विस्मयं परमं गत्वा विश्वामित्रमथाब्रवीत्॥",
    label: "Rāmāyaṇa — Rāma hears Viśvāmitra",
  },
  {
    id: 3,
    text: "अत्यद्भुतमिदं ब्रह्मन् कथितं परमं त्वया। गङ्गावतरणं पुण्यं सागरस्यापि पूरणम्॥",
    label: "Rāmāyaṇa — The descent of Gaṅgā",
  },
  {
    id: 4,
    text: "ततः प्रभाते विमले विश्वामित्रं तपोधनम्। उवाच राघवो वाक्यं कृताह्निकमरिंदमः॥",
    label: "Rāmāyaṇa — Morning conversation",
  },
  {
    id: 5,
    text: "अथ रामो महाप्राज्ञो विश्वामित्रं महामुनिम्। पप्रच्छ प्राञ्जलिर्भूत्वा विशालामुत्तमां पुरीम्॥",
    label: "Rāmāyaṇa — Rāma asks about Viśālā",
  },
  {
    id: 6,
    text: "अथ देवा महादेवं शङ्करं शरणार्थिनः। जग्मुः पशुपतिं रुद्रं त्राहि त्राहीति तुष्टुवुः॥",
    label: "Rāmāyaṇa — Gods seek Śiva's refuge",
  },
  {
    id: 7,
    text: "ततो देवासुराः सर्वे ममन्थू रघुनन्दन। प्रविवेशाथ पातालं मन्थानः पर्वतोत्तमः॥",
    label: "Rāmāyaṇa — Churning of the ocean",
  },
  {
    id: 8,
    text: "तस्य तद् वचनं श्रुत्वा रामस्य मुनिपुङ्गवः। आख्यातुं तत्समारेभे विशालायाः पुरातनम्॥",
    label: "Rāmāyaṇa — The history of Viśālā",
  },
];

export const BIBTEX_ITIHASA = `@inproceedings{aralikatte2021itihasa,
    title = {Itihasa: A large-scale corpus for {S}anskrit to {E}nglish translation},
    author = {Aralikatte, Rahul and de Lhoneux, Miryam and Kunchukuttan, Anoop and Søgaard, Anders},
    booktitle = {Proceedings of the 8th Workshop on Asian Translation (WAT2021)},
    month = aug,
    year = {2021},
    address = {Online},
    publisher = {Association for Computational Linguistics},
    url = {https://aclanthology.org/2021.wat-1.22},
    pages = {191--197},
}`;

export const BIBTEX_TRANSFORMER = `@inproceedings{vaswani2017attention,
    title = {Attention is All You Need},
    author = {Vaswani, Ashish and Shazeer, Noam and Parmar, Niki and Uszkoreit, Jakob and Jones, Llion and Gomez, Aidan N and Kaiser, Łukasz and Polosukhin, Illia},
    booktitle = {Advances in Neural Information Processing Systems},
    volume = {30},
    year = {2017},
    publisher = {Curran Associates Inc.},
}`;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/demo", label: "Demo" },
  { href: "/architecture", label: "Architecture" },
  { href: "/dataset", label: "Dataset" },
  { href: "/training", label: "Training" },
  { href: "/evaluation", label: "Evaluation" },
  { href: "/about", label: "About" },
];
