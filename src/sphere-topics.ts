// Coordinates determine the opening view. Links illustrate how the methods work together.
export const groups = [
  { name: 'Vision & generation', colour: '#60ebef' },
  { name: 'Learning methods', colour: '#95bbff' },
  { name: 'Prediction & discovery', colour: '#77e7c3' },
  { name: 'Robustness & efficiency', colour: '#c2adff' },
]

export const topics = [
  {
    id: 'vision', group: 0, name: 'Advanced Computer Vision', position: [-.453, -.33, .835],
    detail: 'Interpret complex scenes, such as spotting obstacles through fog and glare at sea.',
    related: ['segmentation', 'navigation', 'multimodal'],
  },
  {
    id: 'navigation', group: 0, name: 'Robotic Navigation', position: [-.43, -.853, .286],
    detail: 'Use sensor data to locate a robot, recognise obstacles and plan a safe route.',
    related: ['vision', 'segmentation', 'compression'],
  },
  {
    id: 'multimodal', group: 0, name: 'Multimodal Generative AI', position: [.439, -.357, .824],
    detail: 'Combine inputs such as images, text and spatial masks to generate new content.',
    related: ['diffusion', 'vision', 'augmentation'],
  },
  {
    id: 'diffusion', group: 0, name: 'Diffusion Models', position: [.29, -.916, .248],
    detail: 'Generate new scenes by gradually removing noise, guided by a prompt or a mask.',
    related: ['augmentation', 'multimodal', 'segmentation'],
  },
  {
    id: 'augmentation', group: 0, name: 'Data Augmentation', position: [.859, -.022, .51],
    detail: 'Vary weather or lighting in training images while keeping obstacle locations fixed.',
    related: ['diffusion', 'segmentation', 'adaptation'],
  },
  {
    id: 'segmentation', group: 0, name: 'Segmentation', position: [-.955, .102, .274],
    detail: 'Label individual pixels to outline objects, such as seagrass in underwater images.',
    related: ['navigation', 'vision', 'augmentation'],
  },
  {
    id: 'learning', group: 1, name: 'Machine Learning', position: [-.025, .04, 1],
    detail: 'Learn patterns from examples and test how well they carry over to new data.',
    related: ['vision', 'supervised', 'unsupervised'],
  },
  {
    id: 'supervised', group: 1, name: 'Supervised Learning', position: [-.58, .294, -.755],
    detail: 'Learn from labelled examples to predict a category or a numerical value.',
    related: ['regression', 'classification', 'segmentation'],
  },
  {
    id: 'unsupervised', group: 1, name: 'Unsupervised Learning', position: [.468, -.384, -.799],
    detail: 'Find structure in unlabelled data, such as groups of visually similar images.',
    related: ['clustering', 'statistical', 'learning'],
  },
  {
    id: 'self-supervised', group: 1, name: 'Self-Supervised Learning', position: [-.493, -.618, -.625],
    detail: 'Learn visual features by predicting hidden parts of an image from the visible ones.',
    related: ['few-shot', 'vision', 'classification'],
  },
  {
    id: 'few-shot', group: 1, name: 'Few-Shot Learning', position: [-.329, .849, .413],
    detail: 'Recognise new categories from just a handful of labelled examples.',
    related: ['classification', 'self-supervised', 'augmentation'],
  },
  {
    id: 'statistical', group: 2, name: 'Statistical Machine Learning', position: [.09, .06, -.99],
    detail: 'Estimate relationships in data and quantify uncertainty in predictions.',
    related: ['regression', 'classification', 'learning'],
  },
  {
    id: 'regression', group: 2, name: 'Regression', position: [.233, .797, -.559],
    detail: 'Predict a continuous value, such as surface reflectance from satellite measurements.',
    related: ['supervised', 'statistical', 'optimisation'],
  },
  {
    id: 'classification', group: 2, name: 'Classification', position: [-.871, -.249, -.421],
    detail: 'Assign a category to an observation, such as identifying a plant species from a photo.',
    related: ['supervised', 'few-shot', 'vision'],
  },
  {
    id: 'clustering', group: 2, name: 'Clustering', position: [.094, -.882, -.462],
    detail: 'Group similar observations to discover recurring patterns without predefined labels.',
    related: ['unsupervised', 'statistical', 'shift'],
  },
  {
    id: 'compression', group: 3, name: 'Model Compression', position: [.40, .82, .41],
    detail: 'Shrink a model with distillation or quantisation so it can run on a small device.',
    related: ['optimisation', 'navigation', 'vision'],
  },
  {
    id: 'adaptation', group: 3, name: 'Domain Adaptation', position: [-.648, .472, .594],
    detail: 'Adapt a model to new conditions, such as a different camera or environment.',
    related: ['shift', 'augmentation', 'few-shot'],
  },
  {
    id: 'shift', group: 3, name: 'Distribution Shift Detection', position: [.889, .205, -.41],
    detail: 'Check whether incoming data has changed enough to warrant a new evaluation.',
    related: ['adaptation', 'statistical', 'classification'],
  },
  {
    id: 'optimisation', group: 3, name: 'Optimisation', position: [.679, .414, .604],
    detail: 'Find model parameters that reduce prediction error while meeting practical constraints.',
    related: ['compression', 'regression', 'learning'],
  },
]
