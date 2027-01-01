export const profile = {
  name: 'Dr Miaohua Zhang',
  copyright: '© 2026 Miaohua Zhang',
  initials: 'MZ',
  degree: 'PhD in Artificial Intelligence',
  roles: ['Applied AI Scientist', 'Data Scientist', 'AI Engineer', 'Full Stack Developer'],
  location: 'Greater Sydney, Australia',
  introduction: 'I design and deliver end-to-end AI systems, combining backend architecture, scalable data platforms and machine learning models into production-ready applications.',
  github: 'https://github.com/Miaohua9',
  linkedin: 'https://www.linkedin.com/in/miaohua-lena-zhang-713bb5184',
  scholar: 'https://scholar.google.com/citations?user=b4fMxWIAAAAJ&hl=en',
}

export const about = [
  'I am an Applied AI Scientist with a PhD in Artificial Intelligence and over 10 years of experience developing end-to-end machine learning and AI solutions for real-world applications.',
  'My experience spans advanced computer vision, multimodal and generative AI,  mathematical optimization (both convex and non-convex optimization), and classical machine learning across the full AI lifecycle from problem framing, data analysis, predictive modelling, rigorous evaluation, deployment-oriented optimisation, and continuous improvement. I specialise in designing robust vision and learning algorithms that perform reliably under limited, imbalanced, noisy, and changing data conditions.',
  'My current focus is production-oriented Generative AI, including LLM applications, RAG, multi-agent workflows, tool calling, structured outputs, human-in-the-loop controls, and evaluation of non-deterministic AI systems. My technical stack includes Python, SQL, FastAPI, Pydantic, vector search, knowledge graphs, API integrations, and AWS-based workflows. I also apply practical MLOps and LLMOps principles, including Git-based versioning, reproducible experimentation, regression testing, evaluation suites, monitoring, fallback handling, and feedback-driven improvement.',
  'I am particularly effective at translating ambiguous, domain-specific requirements into structured AI workflows, measurable evaluation criteria, and practical working systems. I combine strong quantitative foundations, hands-on AI engineering, and research-driven problem-solving, supported by 30+ peer-reviewed publications in leading venues including IEEE TIP, Pattern Recognition, IEEE TNNLS, AAAI, WACV, and ICASSP.',
]

// The peer-reviewed count comes from the biography. Scholar also lists other types of work.
export const researchImpact = {
  paragraphs: [
    `Machine learning professional with a ${profile.degree} and interdisciplinary expertise in advanced computer vision, multimodal learning, large language models (LLMs) and generative AI for industrial applications.`,
    'Demonstrated ability to translate research into solutions for complex, ambiguous real-world problems, turn broad objectives into actionable strategies and accelerate the adoption of emerging AI technologies.',
    'Proven track record in leading end-to-end model development within multidisciplinary AI projects. The focus is on turning new ideas into practical solutions that measurably improve productivity and reliability while reducing costs. Applications span digital health, remote sensing, environmental monitoring, digital agriculture and autonomous systems.',
  ],
  papers: '30+',
  citations: 501,
  hIndex: 12,
  updated: '2026-12-31',
} as const

export const aboutSummary = {
  headline: 'I’ve spent over 10 years building AI systems for real-world applications.',
  experience: 'over 10 years',
  introduction: 'I’m an Applied AI Scientist with a PhD in Artificial Intelligence. I combine research and hands-on engineering to turn complex, open-ended problems into practical AI solutions with measurable outcomes.',
  strengths: [
    {
      id: 'agents',
      title: 'What I build today',
      text: 'I develop production-oriented Generative AI applications, combining LLMs, retrieval-augmented generation (RAG), multi-agent workflows, tool calling and human oversight.',
    },
    {
      id: 'research',
      title: 'My research background',
      text: `My expertise spans computer vision, multimodal learning, classical machine learning and mathematical optimisation, supported by ${researchImpact.papers} peer-reviewed publications in leading journals and conferences.`,
      emphasis: `${researchImpact.papers} peer-reviewed publications`,
    },
    {
      id: 'reliability',
      title: 'How I ensure reliability',
      text: 'I design robust models for limited, imbalanced, noisy and changing data. I also apply systematic evaluation, regression testing and monitoring to improve the reliability of AI systems, including non-deterministic LLM applications.',
    },
  ],
} as const

export const expertise = [
  {
    id: 'generative-systems',
    title: 'Generative AI & Agentic Systems',
    description: 'I build production-grade generative AI applications, including RAG pipelines and multi-agent systems. For me, responsible AI starts with safety and reliability, and success means delivering measurable business impact.',
    topics: [
      {
        title: 'Agentic AI',
        points: [
          'Multi-Agent Systems',
          'Agent Orchestration',
          'Task Decomposition & Routing',
          'Agent Collaboration & Handoff',
          'Multi-Step AI Workflows',
          'Fallback & Recovery Strategies',
        ],
      },
      {
        title: 'LLM Engineering',
        points: [
          'Prompt Engineering',
          'Context Engineering',
          'Prompt Chaining',
          'Structured Outputs',
          'Multi-Model Integration',
          'LLM API Integration',
        ],
      },
      {
        title: 'Knowledge & Retrieval',
        evidence: { skill: 'Knowledge-Augmented Generation', project: 'smart-menu' },
        points: [
          'Knowledge Grounding',
          'Domain Knowledge Bases',
          'Knowledge-Augmented Generation',
          'Semantic Chunking',
          'Metadata Enrichment',
          'RAG Data Preparation',
        ],
      },
      {
        title: 'NLP & Speech AI',
        points: [
          'Structured Information Extraction',
          'Named Entity Recognition',
          'Semantic Parsing',
          'Real-Time Speech Recognition',
          'Multilingual Text Generation',
          'Entity Normalization',
        ],
      },
      {
        title: 'AI Safety & Reliability',
        evidence: { skill: 'Evidence-Based Validation', project: 'meditalk' },
        points: [
          'AI Guardrails',
          'Hallucination Mitigation',
          'Evidence-Based Validation',
          'Human-in-the-Loop',
          'PII Detection & Redaction',
          'Privacy-Preserving AI',
        ],
      },
      {
        title: 'Evaluation & LLMOps',
        evidence: { skill: 'Spec-Driven Development', project: 'personal-portfolio' },
        points: [
          'Spec-Driven Development',
          'LLM Evaluation & Error Analysis',
          'Automated Benchmarking',
          'Gold Standard Datasets',
          'Experiment Tracking',
          'Token & Cost Monitoring',
        ],
      },
    ],
  },
  {
    id: 'applied-ml',
    title: 'Applied Machine Learning',
    description: 'Building reliable and efficient machine learning solutions for real-world applications, with a focus on data quality, model robustness, rigorous evaluation and deployment efficiency.',
    topics: [
      {
        title: 'Computer Vision & Multimodal AI',
        description: 'Developing intelligent vision and multimodal solutions for healthcare, environmental monitoring, agriculture and autonomous systems.',
        evidence: { skill: 'diffusion-based data augmentation', project: 'marine' },
        points: [
          'Computer vision applications across healthcare, robotics, remote sensing and agriculture',
          'Image classification, object detection and semantic segmentation',
          'Multimodal generative AI and diffusion-based data augmentation',
          'Image restoration, denoising and satellite imagery correction',
          'Real-time scene understanding for robotic navigation',
          'Domain-specific AI solutions for large-scale environmental monitoring',
          'Digital wound assessment and medical image analysis',
        ],
      },
      {
        title: 'Robust Modelling & Evaluation',
        description: 'Building reliable predictive models that generalise across diverse datasets, limited training samples and changing real-world conditions.',
        points: [
          'Exploratory data analysis, statistical analysis and data quality assessment',
          'Feature distribution analysis, data leakage and distribution shift detection',
          'Supervised and unsupervised learning, predictive modelling and clustering',
          'Class imbalance handling, sampling strategies and loss function design',
          'Few-shot learning, self-supervised learning and domain adaptation',
          'Model selection, hyperparameter optimisation and fine-tuning',
          'Experimental design, hypothesis testing and ablation studies',
          'Model evaluation, error analysis and robustness assessment',
        ],
      },
      {
        title: 'ML Engineering & Deployment',
        description: 'Translating machine learning research into efficient, practical AI solutions through model optimisation, scalable experimentation and deployment.',
        evidence: { skill: 'Model compression', project: 'atmosphere' },
        points: [
          'End-to-end ML pipeline development, from data preparation to deployment',
          'Model compression, knowledge distillation and quantisation',
          'Inference optimisation and resource-efficient deep learning',
          'Model deployment with ONNX and ONNX Runtime',
          'Edge AI and deployment on resource-constrained devices',
          'Large-scale training and experimentation using GPU clusters and AWS',
          'Containerisation, version control and reproducible ML workflows',
          'Automated testing and continuous integration',
        ],
      },
    ],
  },
] as const

const satelliteStudy = 'https://miaohua9.github.io/Atmospheric-Correction-with-Knowledge-Distillation/'

export const projectGroups = [
  { id: 'generative-ai', label: 'Generative AI & Agentic AI' },
  { id: 'machine-learning', label: 'Machine Learning' },
  { id: 'ai-assisted-development', label: 'AI-Assisted Development' },
] as const

const mediTalkTechnology = {
  stackLabel: 'Tech stack',
  stack: ['Python', 'FastAPI', 'Pydantic', 'Vue 3', 'TypeScript'],
  groups: [
    {
      id: 'agents',
      title: 'Agent workflows',
      points: [
        'Multi-agent orchestration',
        'Agent collaboration and task routing',
        'LLM workflow automation',
        'Prompt and context engineering',
      ],
    },
    {
      id: 'speech',
      title: 'Speech & language',
      points: [
        'Real-time speech recognition (ASR)',
        'Structured information extraction',
        'Semantic parsing and entity normalisation',
        'Bilingual drafting and translation',
      ],
    },
    {
      id: 'knowledge',
      title: 'Knowledge & validation',
      points: [
        'Clinical knowledge base integration',
        'Knowledge grounding and RAG preparation',
        'Hybrid rule-based and LLM reasoning',
        'Fact checks against the transcript',
      ],
    },
    {
      id: 'safety',
      title: 'Safety & evaluation',
      points: [
        'Guardrails to flag hallucinations',
        'Human-in-the-loop (HITL) review',
        'Offline LLM benchmarking',
        'AI observability and token cost tracking',
        'PII redaction as a privacy goal',
      ],
    },
  ],
} as const

const bankAssistTechnology = {
  stackLabel: 'Tech stack',
  stack: ['Python', 'LangGraph', 'FastAPI', 'Pydantic', 'MCP', 'OpenAI GPT', 'SQLite', 'Streamlit'],
  groups: [
    {
      id: 'agents',
      title: 'Agent workflows',
      points: [
        'Multi-agent orchestration',
        'Adaptive task routing',
        'Parallel execution',
        'MCP integration',
        'Session management',
      ],
    },
    {
      id: 'conversation',
      title: 'Conversational AI',
      points: [
        'Query rewriting',
        'Intent recognition',
        'Multi-turn conversations',
        'Multi-intent handling',
        'Contextual clarification',
      ],
    },
    {
      id: 'analytics',
      title: 'Financial analytics',
      points: [
        'Spending analysis',
        'Merchant breakdown',
        'Recurring payments',
        'Duplicate detection',
        'Financial grounding',
      ],
    },
    {
      id: 'backend',
      title: 'Backend & data engineering',
      points: [
        'REST API development',
        'Pydantic validation',
        'Database modelling',
        'Synthetic data generation',
        'Financial reconciliation',
      ],
    },
    {
      id: 'safety',
      title: 'Security & responsible AI',
      points: [
        'Authentication & authorisation',
        'Prompt injection detection',
        'PII redaction',
        'Hallucination mitigation',
        'Session isolation',
      ],
    },
    {
      id: 'observability',
      title: 'Evaluation & observability',
      points: [
        'Agent benchmarking',
        'Routing evaluation',
        'Regression testing',
        'Agent tracing',
        'Token & cost tracking',
      ],
    },
  ],
} as const

const smartMenuTechnology = {
  stackLabel: 'Tech stack',
  stack: ['Python', 'LangChain', 'FAISS', 'Milvus', 'Neo4j', 'Docker Compose'],
  groups: [
    {
      id: 'retrieval',
      title: 'Vector search',
      points: [
        'Recipe chunking and embeddings',
        'FAISS similarity search',
        'BM25 and reciprocal rank fusion',
      ],
    },
    {
      id: 'entities',
      title: 'Knowledge graph',
      points: [
        'Entity and relationship extraction',
        'Ingredient name normalisation',
        'Graph construction in Neo4j',
      ],
    },
    {
      id: 'graphrag',
      title: 'GraphRAG pipeline',
      points: [
        'Intent-based query routing',
        'Hybrid vector and graph retrieval',
        'Grounded LLM responses',
      ],
    },
    {
      id: 'evaluation',
      title: 'Retrieval evaluation',
      points: [
        'Shared test questions',
        'Context precision and recall',
        'Context F1 rose from 0.678 to 0.739',
      ],
    },
  ],
} as const

const smartTravelTechnology = {
  stackLabel: 'Tech stack',
  stack: ['Python', 'FastAPI', 'Pydantic', 'Vue 3', 'Google Maps', 'Unsplash'],
  groups: [
    {
      id: 'agents',
      title: 'Agent orchestration',
      points: [
        'Trip planning coordinator',
        'Task delegation to four specialist agents',
        'LLM-based itinerary generation',
      ],
    },
    {
      id: 'travelSearch',
      title: 'Travel search',
      points: [
        'Point-of-interest search',
        'Local weather forecasts',
        'Hotel and restaurant recommendations',
      ],
    },
    {
      id: 'travelApi',
      title: 'Backend APIs',
      points: [
        'FastAPI routes for trips and maps',
        'Pydantic request validation',
        'Structured plans for each day and meal',
      ],
    },
    {
      id: 'itinerary',
      title: 'Itinerary display',
      points: [
        'Travel preferences form in Vue 3',
        'Map of recommended stops',
        'Attraction photos from Unsplash',
      ],
    },
  ],
} as const

const navigationTechnology = {
  stackLabel: 'Models & datasets',
  stack: ['ControlNet++', 'MaSTr1325', 'MODS'],
  groups: [
    {
      id: 'diffusion',
      title: 'Conditional diffusion',
      points: [
        'ControlNet++ fine-tuning',
        'Text and mask conditioning',
        'Mask-guided layout control',
      ],
    },
    {
      id: 'augmentation',
      title: 'Data augmentation',
      points: [
        'Class-aware style bank',
        'Weather and lighting prompts',
        'Synthetic image–mask pairs',
      ],
    },
    {
      id: 'sampling',
      title: 'Diffusion sampling',
      points: [
        'Adaptive annealing',
        'Feedback-controlled noise',
        'Scheduled ControlNet guidance',
      ],
    },
    {
      id: 'detection',
      title: 'Obstacle detection',
      points: [
        'Marine scene segmentation',
        'Waterline localisation',
        'Precision, recall and F1 score',
      ],
    },
  ],
} as const

const seagrassTechnology = {
  stackLabel: 'Models',
  stack: ['SegFormer', 'SAM', 'ViT'],
  groups: [
    {
      id: 'supervision',
      title: 'Point supervision',
      points: [
        'Sparse point annotations',
        'Patch-based coarse segmentation',
        'Pseudo-mask generation',
      ],
    },
    {
      id: 'adaptation',
      title: 'Model adaptation',
      points: [
        'Foundation model fine-tuning',
        'Lightweight SAM adapters',
        'Domain shift in underwater imagery',
      ],
    },
    {
      id: 'segmentation',
      title: '2D segmentation',
      points: [
        'Point prompt encoding',
        'Fine-grained mask prediction',
        'Binary cross-entropy and IoU losses',
      ],
    },
    {
      id: 'mapping',
      title: '3D habitat mapping',
      points: [
        'Photogrammetric reconstruction',
        '2D-to-3D mask projection',
        'Orthomosaic segmentation',
      ],
    },
  ],
} as const

const atmosphereTechnology = {
  stackLabel: 'Tech stack',
  stack: ['PyTorch', '3D U-Net', 'INT8', 'Raspberry Pi 4'],
  groups: [
    {
      id: 'imagery',
      title: 'Satellite imagery',
      points: [
        'Hyperion hyperspectral data',
        'Surface reflectance estimation',
        'Spectral accuracy checks',
      ],
    },
    {
      id: 'distillation',
      title: 'Knowledge distillation',
      points: [
        '3D U-Net teacher model',
        'Lightweight student network',
        'Weighted distillation loss',
      ],
    },
    {
      id: 'compression',
      title: 'Model compression',
      points: [
        'Static quantisation',
        '8-bit weights and activations',
        'Layer fusion',
      ],
    },
    {
      id: 'edge',
      title: 'Edge evaluation',
      points: [
        'Raspberry Pi 4 CPU inference',
        'Model size and latency tests',
        'Reflectance error analysis',
      ],
    },
  ],
} as const

const digitalHealthTechnology = {
  stackLabel: 'Tissue labels',
  stack: ['Callus', 'Granulation', 'Fibrin'],
  groups: [
    {
      id: 'wound',
      title: 'Binary segmentation',
      points: [
        'Ulcer localisation',
        'Pixel-level wound masks',
        'Separation from surrounding skin',
      ],
    },
    {
      id: 'tissue',
      title: 'Tissue mapping',
      points: [
        'Multi-class segmentation',
        'Pixel-wise tissue classification',
        'Colour-coded tissue maps',
      ],
    },
    {
      id: 'imbalance',
      title: 'Class imbalance',
      points: [
        'Class frequency analysis',
        'Differences in region size',
        'Underrepresented tissue types',
      ],
    },
    {
      id: 'boundaries',
      title: 'Boundary analysis',
      points: [
        'Ambiguous wound edges',
        'Transitions between tissue types',
        'Contour overlays on photographs',
      ],
    },
  ],
} as const

const efficientModelTechnology = {
  stackLabel: 'Tech stack',
  stack: ['PyTorch', 'ONNX', 'TensorRT', 'Triton', 'ROS 2'],
  groups: [
    {
      id: 'vision',
      title: 'Vision models',
      points: [
        'DeepLabV3',
        'Vision–language models',
        'SAM-Adapter foundation models',
      ],
    },
    {
      id: 'perception',
      title: 'Outdoor perception',
      points: [
        'Semantic segmentation',
        'Open-vocabulary recognition',
        'Fine-grained terrain masks',
      ],
    },
    {
      id: 'serving',
      title: 'Model deployment',
      points: [
        'PyTorch to ONNX conversion',
        'TensorRT optimisation',
        'Multi-model serving with Triton',
      ],
    },
    {
      id: 'robotics',
      title: 'ROS 2 integration',
      points: [
        'Camera sensor driver',
        'Data Distribution Service (DDS)',
        'Inference node for navigation',
      ],
    },
  ],
} as const

const portfolioViews = [
  {
    label: 'Desktop', image: 'portfolio/desktop.png', width: 1440, height: 900,
    caption: 'Portfolio home page on desktop',
    alt: 'Desktop home page with section navigation, a short introduction and a link to Featured Projects.',
  },
  {
    label: 'Mobile', image: 'portfolio/mobile.png', width: 390, height: 844,
    caption: 'Portfolio home page on mobile',
    alt: 'Phone layout with a compact menu, professional roles and links to projects and profiles.',
  },
  {
    label: 'Research', image: 'portfolio/research.png', width: 1100, height: 856,
    caption: 'Interactive map of 19 research topics',
    alt: 'Expanded research sphere linking topics such as robotic navigation, diffusion models and segmentation.',
  },
  {
    label: 'Workflow', image: 'portfolio/workflow.svg', width: 1440, height: 900,
    caption: 'Spec-driven workflow for a mobile navigation fix',
    alt: 'Workflow diagram. A late font load hid the Research heading. Preloading the font improved mobile navigation checks from 18 of 24 to 24 of 24.',
  },
] as const

const portfolioTechnology = {
  stackLabel: 'Tech stack',
  stack: ['OpenAI Codex', 'React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Playwright', 'axe-core'],
  groups: [
    {
      id: 'specifications',
      title: 'Spec-Driven Development',
      points: ['Feature requirements', 'Measurable acceptance criteria', 'Requirements traceability matrix'],
    },
    {
      id: 'codex',
      title: 'Engineering with Codex',
      points: ['Project instructions in AGENTS.md', 'Implementation from specs', 'Debugging with failing tests'],
    },
    {
      id: 'architecture',
      title: 'Web architecture',
      points: ['Static rendering with React', 'Typed project data', 'Interactive 3D research map'],
    },
    {
      id: 'verification',
      title: 'Testing & accessibility',
      points: ['Playwright regression tests', 'Keyboard and screen size checks', 'Accessibility scans with axe-core'],
    },
  ],
} as const

export const projects = [
  {
    id: 'meditalk',
    group: 'generative-ai',
    title: 'MediTalk',
    subtitle: 'A Multi-Agent Speech-to-Note Assistant for Clinical Documentation',
    category: 'Clinical AI',
    status: 'Volunteer project',
    summary: 'MediTalk is a multi-agent clinical documentation assistant, which reduces the time doctors spend on recording the medical case. The assistant converts spoken case summaries into structured clinical notes for clinician review.',
    implementation: 'The system combines real-time speech recognition, LLM-based transcription correction, domain-specific vocabularies, homophone disambiguation and dosage normalisation to improve accuracy in clinical terminology and medication details.',
    technology: mediTalkTechnology,
    link: 'https://miaohua9.github.io/MediTalk-Clinical-Documentation-Assistant/',
    linkLabel: 'View project',
    image: 'meditalk-workflow.webp',
    alt: 'MediTalk connects voice input to transcription, clinical extraction, bilingual note generation, validation and clinician review.',
    caption: 'Overview of the Multi-Agent Architecture',
    width: 1536,
    height: 1024,
  },
  {
    id: 'bankassist-ai',
    group: 'generative-ai',
    title: 'BankAssist AI',
    subtitle: 'A Multi-Agent Conversational Assistant for Everyday Banking',
    category: 'Financial AI',
    status: 'Independent Project',
    summary: 'The BankAssist AI was developed to help people manage their everyday banking through natural language conversations efficiently. Users can check account balances, review recent transactions and ask questions such as “Where did my money go this month?” or “Was I charged twice?”',
    implementation: 'The system uses a multi-agent architecture, where a coordinator interprets user requests, breaks them down into tasks and delegates them to specialised agents. These agents access authorised, read-only tools to retrieve account information and analyse transaction data.',
    finding: 'BankAssist AI helps users understand their spending patterns, identify recurring payments and review potentially duplicate charges, with financial figures calculated directly from the underlying transaction records.',
    technology: bankAssistTechnology,
    link: 'https://miaohua9.github.io/BankAssist-AI/',
    sourceLink: 'https://github.com/Miaohua9/BankAssist-AI-Assistant',
    linkLabel: 'View project',
    caption: 'Synthetic data',
    coverage: '24 months',
    slides: [
      {
        name: 'spending-breakdown',
        title: 'Spending breakdown',
        note: 'Rent accounted for 56.2% of net spending across 14 categories over 12 months.',
        mobile: {
          width: 412, height: 1020,
          alt: 'BankAssist AI on mobile shows a breakdown of A$50,885.20 in net spending, with rent at 56.2% and supermarkets at 13.1%.',
        },
        desktop: {
          width: 1280, height: 1020,
          alt: 'BankAssist AI answers Where did my money go? A doughnut chart shows A$50,885.20 in net spending over 12 months across 14 categories, with rent at 56.2% and supermarkets at 13.1%.',
        },
      },
      {
        name: 'duplicate-payment',
        title: 'Possible duplicate',
        note: 'Two A$250 payments to Harbour Dental, one day apart, were flagged for review.',
        mobile: {
          width: 412, height: 1020,
          alt: 'BankAssist AI on mobile flags two A$250 Harbour Dental charges one day apart. The short interval alone cannot prove duplicate billing.',
        },
        desktop: {
          width: 1280, height: 1020,
          alt: 'BankAssist AI flags two A$250 Harbour Dental payments on 28 and 29 July 2026 for review. The one-day gap alone cannot establish duplicate billing.',
        },
      },
      {
        name: 'pharmacy-evidence',
        title: 'Chemist Warehouse',
        note: 'The records show A$210.03 spent at the pharmacy. The cost of medicine alone is unknown.',
        mobile: {
          width: 500, height: 1490,
          alt: 'BankAssist AI on mobile shows A$210.03 spent at Chemist Warehouse and explains why the transaction records cannot identify the cost of medicine alone.',
        },
        desktop: {
          width: 1440, height: 1562,
          alt: 'BankAssist AI shows six Chemist Warehouse entries totalling A$210.03, a chart of monthly spending and a note explaining why the medicine cost is unknown.',
        },
      },
    ],
  },
  {
    id: 'smart-menu',
    group: 'generative-ai',
    title: 'Smart Menu',
    category: 'RAG',
    summary: 'I built Smart Menu to help people decide what to cook with the ingredients they already have at home.',
    implementation: 'I developed a FAISS-based RAG pipeline to answer straightforward recipe questions and integrated a knowledge graph to support more complex recommendations by capturing the relationships between recipes, ingredients, categories and cooking steps.',
    finding: 'The system uses adaptive query routing to select the most appropriate retrieval strategy based on query intent and complexity, providing the language model with relevant and comprehensive information to generate responses tailored to users’ needs.',
    technology: smartMenuTechnology,
    link: 'https://github.com/Miaohua9/smart-menu-assistant',
    linkLabel: 'View repository',
    image: 'smart-menu-workflow.svg',
    alt: 'For a question about avocado and lime, Smart Menu combines Milvus vector search and Neo4j graph search. A language model uses the retrieved recipes to suggest Angry Guacamole.',
    caption: 'GraphRAG workflow example',
    width: 1200,
    height: 936,
  },
  {
    id: 'smart-travel',
    group: 'generative-ai',
    title: 'Multi-Agent Smart Travel Planner',
    category: 'Agentic AI',
    status: 'Full-Stack Application',
    summary: 'I built this planner to help travellers organise a trip without switching between maps, weather apps and booking sites.',
    implementation: 'Travellers enter their destination and preferences once. A coordinator assigns tasks to four specialist agents that find attractions, check the weather and recommend hotels and restaurants.',
    finding: 'The planner combines their findings into a personalised day-by-day itinerary. A map helps travellers see which stops are close enough to visit together.',
    technology: smartTravelTechnology,
    image: 'smart-travel.png',
    alt: 'A Vue 3 form sends trip preferences to FastAPI. A planning agent coordinates searches for attractions, weather, hotels and restaurants. The app uses Google Maps, Unsplash and a language model to present the itinerary.',
    caption: 'Multi-agent travel planning architecture',
    width: 3800,
    height: 2720,
  },
  {
    id: 'marine',
    group: 'machine-learning',
    title: 'Generative AI: Deep Scene Understanding for Robotics Navigation',
    category: 'Multimodal Learning',
    status: 'CSIRO Project',
    summary: 'Collecting sufficient training data for marine obstacle detection is challenging, as it is difficult to capture every possible combination of weather, lighting and environmental conditions.',
    implementation: 'This project used generative AI to transform a limited set of real-world images into a more diverse training dataset, simulating different conditions such as fog, rain and varying sunlight while preserving the original scene layout.',
    finding: 'The additional training data improved model robustness and enabled more accurate obstacle identification and segmentation in previously unseen environments.',
    technology: navigationTechnology,
    link: 'https://miaohua9.github.io/Generative-AI-Deep-Scene-Understanding-for-Robotics-Navigation-via-Mask-Conditioned-Generative-AI/',
    linkLabel: 'View project',
    image: 'navigation.png',
    alt: 'An off-road track and a harbour scene, each paired with a segmentation mask and five synthetic variations that change appearance and weather while preserving the scene layout.',
    caption: 'Off-road and marine scenes, masks and synthetic variants',
    width: 1910,
    height: 1002,
  },
  {
    id: 'seagrass',
    group: 'machine-learning',
    title: 'Reef Intelligence Project: Point-Supervised Seagrass Segmentation',
    category: 'Foundation Models',
    status: 'CSIRO Project',
    summary: 'To support monitoring and conservation on the Great Barrier Reef, I led the development of a model that maps seagrass from underwater photos.',
    implementation: 'Labelled images were scarce, and tracing the irregular edges of each patch by hand was slow. I fine-tuned the Segment Anything Model (SAM) using just a few labelled points per patch.',
    finding: 'The model learned to outline seagrass in 2D photos with less manual labelling. We projected these outlines onto 3D models of the seabed to map seagrass cover.',
    technology: seagrassTechnology,
    link: 'https://miaohua9.github.io/Point-Supervised-Seagrass-Segmentation/',
    linkLabel: 'View project',
    image: 'point-seagrass.png',
    alt: 'SegFormer generates a coarse mask from underwater image patches. Point labels guide SAM as it learns to outline seagrass in green.',
    caption: 'From point labels to a detailed seagrass mask',
    width: 1100,
    height: 489,
  },
  {
    id: 'atmosphere',
    group: 'machine-learning',
    title: 'AI for Mission: Efficient Atmospheric Correction for Onboard Processing',
    category: 'Edge AI',
    status: 'CSIRO Project',
    summary: 'Satellite images help monitor crops, track climate change and assess damage after natural disasters. However, haze and other atmospheric effects can distort these images, making accurate monitoring more challenging.',
    implementation: 'To enable onboard image correction with limited computing power, I trained a smaller AI model to learn from a larger one and compressed it further to reduce its computational requirements.',
    finding: 'The compressed model reduced in size from 1.7 MB to 233 KB and achieved six times faster processing on a Raspberry Pi 4.',
    technology: atmosphereTechnology,
    link: satelliteStudy,
    linkLabel: 'View project',
    image: 'atmospheric-correction-workflow.png',
    alt: 'Simulated satellite images train a 3D U-Net. A smaller model learns from the U-Net through knowledge distillation and is quantised for testing on a Raspberry Pi 4.',
    caption: 'Atmospheric correction workflow',
    width: 850,
    height: 421,
  },
  {
    id: 'digital-health',
    group: 'machine-learning',
    title: 'Digital Health: Diabetic Foot Ulcer Segmentation',
    category: 'Medical Imaging',
    status: 'CSIRO Project',
    summary: 'To help aged care teams track wounds over time, I led the development of a model that outlines diabetic foot ulcers in photographs.',
    implementation: 'The edges of an ulcer can be hard to distinguish from the surrounding skin. Some tissue types also appeared far less often than others in the training images.',
    finding: 'A binary mask shows the full extent of the wound. A colour-coded map adds detail by showing where different tissue types appear within and around the ulcer.',
    technology: digitalHealthTechnology,
    image: 'health.png',
    alt: 'Wound photographs alongside binary and multi-class masks. A chart shows uneven class frequencies, and outlines mark unclear boundaries between callus, granulation tissue and fibrin.',
    caption: 'Wound segmentation examples from a public dataset',
    width: 1642,
    height: 698,
  },
  {
    id: 'efficient-model',
    group: 'machine-learning',
    title: 'Efficient Model for Navigation',
    category: 'Robotic Vision',
    status: 'CSIRO Project',
    summary: 'I developed a high-performance vision pipeline that uses image segmentation to help autonomous robots navigate complex, unpredictable outdoor terrain.',
    implementation: 'I designed and optimised three complementary model families. DeepLabV3 handles semantic segmentation, vision–language models (VLMs) support open-vocabulary scene understanding, and SAM-Adapter foundation models preserve fine details.',
    finding: 'To support real-time navigation, I built the PyTorch-to-ONNX conversion workflow and worked with the team to integrate and serve the models using NVIDIA Triton Inference Server. We balanced segmentation accuracy with low latency and efficient use of computing resources so robots could respond to changing terrain.',
    technology: efficientModelTechnology,
    image: 'efficient-model.png',
    alt: 'A ROS 2 node sends camera images to DeepLabV3, vision–language or foundation models on Triton Inference Server. Colour-coded examples distinguish trees, ground, rocks and logs.',
    caption: 'Robot vision pipeline and outdoor segmentation results',
    width: 3579,
    height: 2259,
  },
  {
    id: 'personal-portfolio',
    group: 'ai-assisted-development',
    title: 'Interactive AI Research & Engineering Portfolio',
    subtitle: 'Spec-Driven Software Development with OpenAI Codex',
    category: 'Software Engineering',
    status: 'Independent Project',
    summary: 'I designed and built this interactive portfolio to provide an engaging way to explore my professional experience, technical expertise and project work. Visitors can explore the technologies behind each project, see how my skills translate into practical applications, and discover my research through interactive visualisations.',
    implementation: 'I adopted a Spec-Driven Development approach, starting with clearly defined requirements and a development roadmap, breaking features down into actionable tasks, and mapping each requirement to its implementation and acceptance criteria. This helped maintain consistency and control the quality of AI-generated code throughout development.',
    finding: 'Working with OpenAI Codex, I managed the end-to-end development process, from UI/UX design and implementation to iterative refinement, automated testing and preparation for deployment on GitHub Pages.',
    technology: portfolioTechnology,
    views: portfolioViews,
    ...portfolioViews[0],
  },
]
