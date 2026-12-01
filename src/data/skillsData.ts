import {
  GradeTier,
  ListeningExercise,
  ReadingStory,
  SpeakingPrompt,
  SpellingWord,
  WritingPrompt,
} from '../types';

export const LISTENING_EXERCISES: Record<GradeTier, ListeningExercise[]> = {
  little: [
    {
      id: 'll1',
      tier: 'little',
      audioScript: 'Look at the friendly brown camel walking near the tall palm tree!',
      question: 'Which animal did you hear in the story?',
      emoji: '🎧',
      options: [
        { id: 'a', label: 'Camel', emoji: '🐪' },
        { id: 'b', label: 'Fish', emoji: '🐟' },
        { id: 'c', label: 'Turtle', emoji: '🐢' },
      ],
      correctId: 'a',
      tip: 'Listen again for the brown desert animal!',
    },
    {
      id: 'll2',
      tier: 'little',
      audioScript: 'Salem sails his blue boat on the cool sea waves.',
      question: 'Where does Salem sail his boat?',
      emoji: '🌊',
      options: [
        { id: 'a', label: 'On the sea', emoji: '🌊' },
        { id: 'b', label: 'In a bedroom', emoji: '🛏️' },
        { id: 'c', label: 'Up a tree', emoji: '🌴' },
      ],
      correctId: 'a',
      tip: 'Boats float and sail on blue water!',
    },
    {
      id: 'll3',
      tier: 'little',
      audioScript: 'Good morning! I have three sweet red apples for my picnic.',
      question: 'How many red apples did you hear?',
      emoji: '🍎',
      options: [
        { id: 'a', label: 'One (1)', emoji: '1️⃣' },
        { id: 'b', label: 'Three (3)', emoji: '3️⃣' },
        { id: 'c', label: 'Six (6)', emoji: '6️⃣' },
      ],
      correctId: 'b',
      tip: 'Tap Slow Audio (0.75x) to hear the number clearly!',
    },
  ],
  junior: [
    {
      id: 'lj1',
      tier: 'junior',
      audioScript:
        'Last Saturday morning, Sara and her brother visited Muttrah Souq. They bought a glowing red lantern and smelled sweet Omani frankincense.',
      question: 'What did Sara and her brother buy at Muttrah Souq?',
      emoji: '🏮',
      options: [
        { id: 'a', label: 'A glowing red lantern', emoji: '🏮' },
        { id: 'b', label: 'A wooden dhow boat', emoji: '⛵' },
        { id: 'c', label: 'A pair of winter boots', emoji: '🥾' },
      ],
      correctId: 'a',
      tip: 'Listen to the second sentence right after "They bought".',
    },
    {
      id: 'lj2',
      tier: 'junior',
      audioScript:
        'At Ras Al Jinz beach in Oman, green sea turtles swim quietly to the warm sand at night to build their nests.',
      question: 'When do the green sea turtles come to the warm sand?',
      emoji: '🐢',
      options: [
        { id: 'a', label: 'At lunchtime', emoji: '☀️' },
        { id: 'b', label: 'At night', emoji: '🌙' },
        { id: 'c', label: 'During snowstorms', emoji: '❄️' },
      ],
      correctId: 'b',
      tip: 'Listen carefully for the time of day mentioned in the sentence.',
    },
    {
      id: 'lj3',
      tier: 'junior',
      audioScript:
        'Our school bus leaves Nizwa Fort at nine o’clock sharp. Please bring your water bottle, notebook, and sun hat.',
      question: 'What time does the school bus leave Nizwa Fort?',
      emoji: '🚌',
      options: [
        { id: 'a', label: '7:00 AM', emoji: '🕖' },
        { id: 'b', label: '9:00 AM', emoji: '🕘' },
        { id: 'c', label: '12:00 PM', emoji: '🕛' },
      ],
      correctId: 'b',
      tip: 'Listen again for the exact number before "o’clock".',
    },
  ],
  scholar: [
    {
      id: 'ls1',
      tier: 'scholar',
      audioScript:
        'Although Oman’s coastline stretches over three thousand kilometers, coastal communities historically relied on monsoon winds to trade frankincense, spices, and textiles with East Africa and India.',
      question: 'What natural force enabled historic Omani sea trade across the Indian Ocean?',
      emoji: '🧭',
      options: [
        { id: 'a', label: 'Seasonal monsoon winds', emoji: '💨' },
        { id: 'b', label: 'Steam-powered engines', emoji: '🚂' },
        { id: 'c', label: 'Underground river tunnels', emoji: '🌊' },
      ],
      correctId: 'a',
      tip: 'Listen for the phrase immediately following "historically relied on".',
    },
    {
      id: 'ls2',
      tier: 'scholar',
      audioScript:
        'During the annual Khareef festival in Salalah, temperatures drop significantly. Consequently, conservation teams remind travelers to stay on marked paths so delicate mountain plants remain protected.',
      question: 'Why do conservation teams ask visitors to stay on marked paths?',
      emoji: '🌿',
      options: [
        { id: 'a', label: 'To avoid heavy winter snow', emoji: '❄️' },
        { id: 'b', label: 'To protect delicate mountain plants', emoji: '🌱' },
        { id: 'c', label: 'To speed up highway traffic', emoji: '🚗' },
      ],
      correctId: 'b',
      tip: 'Focus on the cause-and-effect clause beginning with "so".',
    },
  ],
};

export const READING_STORIES: Record<GradeTier, ReadingStory[]> = {
  little: [
    {
      id: 'rl1',
      tier: 'little',
      title: 'Sunny Day at the Oasis',
      emoji: '🌴',
      levelBadge: 'KG1 – Grade 2 • Easy Reader',
      sentences: [
        'The golden sun is up in the blue sky.',
        'Salem sees a tall green palm tree.',
        'A friendly camel drinks cool water at the oasis.',
        'Salem smiles and shares sweet dates with Sara!',
      ],
      keyWords: [
        { word: 'oasis', meaning: 'A green place with water in the desert', arabicHint: 'واحة' },
        { word: 'dates', meaning: 'Sweet fruit from palm trees', arabicHint: 'تمر' },
        { word: 'friendly', meaning: 'Kind and nice to others', arabicHint: 'ودود' },
      ],
      question: 'What does Salem share with Sara?',
      options: [
        { id: 'a', label: 'Sweet dates 🌴' },
        { id: 'b', label: 'Cold ice cream 🍦' },
        { id: 'c', label: 'A bicycle 🚲' },
      ],
      correctId: 'a',
    },
    {
      id: 'rl2',
      tier: 'little',
      title: 'My Little Blue Boat',
      emoji: '⛵',
      levelBadge: 'KG1 – Grade 2 • Easy Reader',
      sentences: [
        'I have a little wooden boat by the sea.',
        'The white sail catches the soft wind.',
        'Two shiny fish jump near the blue waves.',
        'Sailing in Muscat is so much fun!',
      ],
      keyWords: [
        { word: 'sail', meaning: 'The big cloth that catches wind on a boat', arabicHint: 'شراع' },
        { word: 'waves', meaning: 'Moving water on top of the sea', arabicHint: 'أمواج' },
      ],
      question: 'How many shiny fish jump near the waves?',
      options: [
        { id: 'a', label: 'Two fish 🐟🐟' },
        { id: 'b', label: 'Ten fish 🐠' },
        { id: 'c', label: 'Zero fish ❌' },
      ],
      correctId: 'a',
    },
  ],
  junior: [
    {
      id: 'rj1',
      tier: 'junior',
      title: 'The Great Tower of Nizwa',
      emoji: '🏰',
      levelBadge: 'Grades 3 – 6 • Story Reader',
      sentences: [
        'Last Friday, our class traveled to the historic city of Nizwa in Al Dakhiliyah.',
        'In the center of the town stands the famous round tower of Nizwa Fort.',
        'We climbed the wide stone stairs and looked out over thousands of green date palms.',
        'Our guide explained that builders designed the strong fortress hundreds of years ago to protect the oasis.',
      ],
      keyWords: [
        { word: 'historic', meaning: 'Important and famous from the past', arabicHint: 'تاريخي' },
        { word: 'fortress', meaning: 'A strong castle protecting a city', arabicHint: 'حصن' },
        { word: 'guide', meaning: 'A person who shows visitors around', arabicHint: 'مرشد' },
      ],
      question: 'What did the class see from the top of Nizwa Fort?',
      options: [
        { id: 'a', label: 'Thousands of green date palms' },
        { id: 'b', label: 'Tall snowy skyscrapers' },
        { id: 'c', label: 'An underground train station' },
      ],
      correctId: 'a',
    },
  ],
  scholar: [
    {
      id: 'rs1',
      tier: 'scholar',
      title: 'The Artisans of Sur: Living Maritime Heritage',
      emoji: '🧭',
      levelBadge: 'Grades 7 – 9 • Academic Passage',
      sentences: [
        'For generations, the coastal city of Sur has been renowned across the Indian Ocean for crafting traditional wooden dhows.',
        'Master artisans carefully shaped teak planks by hand, relying on inherited knowledge rather than digital blueprints.',
        'Although modern steel vessels now carry global cargo, Sur’s shipyards continue to preserve this extraordinary craftsmanship for cultural voyages and museums.',
        'Consequently, young Omani students and visitors from around the world can still witness how maritime heritage connects past ingenuity with future pride.',
      ],
      keyWords: [
        { word: 'renowned', meaning: 'Widely famous and respected', arabicHint: 'مشهور ومعروف' },
        { word: 'preserve', meaning: 'Keep alive and protect for future generations', arabicHint: 'يحافظ على' },
        { word: 'ingenuity', meaning: 'Cleverness and creative problem-solving skill', arabicHint: 'إبداع وبراعة' },
      ],
      question: 'What is the main purpose of Sur’s traditional shipyards today?',
      options: [
        { id: 'a', label: 'Replacing all modern container ships worldwide' },
        { id: 'b', label: 'Preserving cultural craftsmanship and heritage voyages' },
        { id: 'c', label: 'Manufacturing steel airplanes and trains' },
      ],
      correctId: 'b',
    },
  ],
};

export const SPEAKING_PROMPTS: Record<GradeTier, SpeakingPrompt[]> = {
  little: [
    {
      id: 'spl1',
      tier: 'little',
      targetText: 'The sun is bright',
      phoneticGuide: 'thuh sun iz bryt',
      emoji: '☀️',
      arabicHint: 'الشمس ساطعة',
      tip: 'Smile and speak slowly and clearly!',
    },
    {
      id: 'spl2',
      tier: 'little',
      targetText: 'I see a camel',
      phoneticGuide: 'eye see uh kam-ul',
      emoji: '🐪',
      arabicHint: 'أرى جملاً',
      tip: 'Tap Hear Example first, then tap the microphone!',
    },
    {
      id: 'spl3',
      tier: 'little',
      targetText: 'My boat can sail',
      phoneticGuide: 'my boht kan sayl',
      emoji: '⛵',
      arabicHint: 'قاربي يستطيع الإبحار',
      tip: 'Say each short word clearly one by one.',
    },
  ],
  junior: [
    {
      id: 'spj1',
      tier: 'junior',
      targetText: 'Excuse me, how much is this lantern',
      phoneticGuide: 'ik-skyooz mee, how much iz this lan-tern',
      emoji: '🏮',
      arabicHint: 'عفواً، بكم هذا الفانوس؟',
      tip: 'Practice a friendly, polite rising tone at the end!',
    },
    {
      id: 'spj2',
      tier: 'junior',
      targetText: 'Yesterday we visited Nizwa Fort',
      phoneticGuide: 'yes-ter-day wee viz-i-tid niz-wah fort',
      emoji: '🏰',
      arabicHint: 'بالأمس زرنا قلعة نزوى',
      tip: 'Pronounce the "-ed" ending clearly in "visited".',
    },
    {
      id: 'spj3',
      tier: 'junior',
      targetText: 'Salalah turns lush and green in summer',
      phoneticGuide: 'sa-la-lah turns lush and green in sum-mer',
      emoji: '🌧️',
      arabicHint: 'تتحول صلالة إلى خضراء مورقة في الصيف',
      tip: 'Keep a steady, confident speaking rhythm.',
    },
  ],
  scholar: [
    {
      id: 'sps1',
      tier: 'scholar',
      targetText: 'Although times change, Oman preserves its maritime heritage',
      phoneticGuide: 'awl-thoh tymz chaynj, oh-mahn pri-zurvz its mar-i-tym her-i-tij',
      emoji: '🧭',
      arabicHint: 'رغم تغير الزمن، تحافظ عُمان على تراثها البحري',
      tip: 'Pause slightly at the comma for natural exam-speaking fluency.',
    },
    {
      id: 'sps2',
      tier: 'scholar',
      targetText: 'Sustainable tourism helps protect delicate desert and coastal ecosystems',
      phoneticGuide: 'suh-stay-nuh-bul toor-iz-um helps pruh-tekt...',
      emoji: '🌿',
      arabicHint: 'تساعد السياحة المستدامة على حماية النظم البيئية',
      tip: 'Enunciate multi-syllable words: sus-TAIN-a-ble and E-co-sys-tems.',
    },
  ],
};

export const SPELLING_WORDS: Record<GradeTier, SpellingWord[]> = {
  little: [
    { id: 'swl1', tier: 'little', word: 'SUN', emoji: '☀️', clue: 'Bright warm star in the sky', arabicHint: 'شمس' },
    { id: 'swl2', tier: 'little', word: 'BOAT', emoji: '⛵', clue: 'Sails across the blue sea', arabicHint: 'قارب' },
    { id: 'swl3', tier: 'little', word: 'PALM', emoji: '🌴', clue: 'Tall green tree with dates', arabicHint: 'نخلة' },
    { id: 'swl4', tier: 'little', word: 'CAMEL', emoji: '🐪', clue: 'Friendly desert animal', arabicHint: 'جمل' },
  ],
  junior: [
    { id: 'swj1', tier: 'junior', word: 'FORT', emoji: '🏰', clue: 'Historic tower in Nizwa', arabicHint: 'حصن' },
    { id: 'swj2', tier: 'junior', word: 'OASIS', emoji: '🌴', clue: 'Green water spot in the desert', arabicHint: 'واحة' },
    { id: 'swj3', tier: 'junior', word: 'LANTERN', emoji: '🏮', clue: 'Glowing lamp in Muttrah Souq', arabicHint: 'فانوس' },
    { id: 'swj4', tier: 'junior', word: 'COMPASS', emoji: '🧭', clue: 'Points North to guide sailors', arabicHint: 'بوصلة' },
  ],
  scholar: [
    { id: 'sws1', tier: 'scholar', word: 'VOYAGE', emoji: '⛵', clue: 'Long journey across the ocean', arabicHint: 'رحلة بحرية' },
    { id: 'sws2', tier: 'scholar', word: 'MONSOON', emoji: '🌧️', clue: 'Seasonal Khareef winds and rain', arabicHint: 'رياح موسمية' },
    { id: 'sws3', tier: 'scholar', word: 'HERITAGE', emoji: '🏰', clue: 'Cultural traditions passed down', arabicHint: 'تراث' },
    { id: 'sws4', tier: 'scholar', word: 'PRESERVE', emoji: '🛡️', clue: 'Protect for future generations', arabicHint: 'يحافظ على' },
  ],
};

export const WRITING_PROMPTS: Record<GradeTier, WritingPrompt[]> = {
  little: [
    {
      id: 'wpl1',
      tier: 'little',
      title: 'My Sunny Day',
      instruction: 'Write 1 short sentence about the sun or camel.',
      emoji: '☀️',
      targetWords: ['sun', 'camel'],
      minWords: 3,
      sampleAnswer: 'The sun is bright and I see a camel.',
      arabicHint: 'اكتب جملة قصيرة عن الشمس أو الجمل',
    },
  ],
  junior: [
    {
      id: 'wpj1',
      tier: 'junior',
      title: 'A Trip in Oman',
      instruction: 'Write 2 short sentences about visiting Nizwa or Muscat.',
      emoji: '🏰',
      targetWords: ['visited', 'sunny', 'fort'],
      minWords: 7,
      sampleAnswer: 'Last week we visited Nizwa Fort on a sunny day. The tall tower looked amazing.',
      arabicHint: 'اكتب جملتين عن زيارة نزوى أو مسقط',
    },
    {
      id: 'wpj2',
      tier: 'junior',
      title: 'At Muttrah Souq',
      instruction: 'Describe something shiny or sweet you saw at the market.',
      emoji: '🏮',
      targetWords: ['shiny', 'lantern', 'sweet'],
      minWords: 7,
      sampleAnswer: 'At the market I saw a shiny red lantern and smelled sweet frankincense.',
      arabicHint: 'صف شيئاً جميلاً رأيته في السوق',
    },
  ],
  scholar: [
    {
      id: 'wps1',
      tier: 'scholar',
      title: 'Preserving Heritage (Exam Paragraph)',
      instruction: 'Write 2–3 formal sentences using "Although" and "preserve".',
      emoji: '📝',
      targetWords: ['although', 'preserve', 'heritage'],
      minWords: 14,
      sampleAnswer:
        'Although modern technology shapes daily life, Oman continues to preserve its rich maritime heritage. Consequently, younger generations learn pride in traditional craftsmanship.',
      arabicHint: 'اكتب فقرة قصيرة رسمية باستخدام Although و preserve',
    },
    {
      id: 'wps2',
      tier: 'scholar',
      title: 'Eco-Tourism in Salalah',
      instruction: 'Write a short cause-and-effect paragraph using "consequently" or "sustainable".',
      emoji: '🌿',
      targetWords: ['consequently', 'sustainable'],
      minWords: 14,
      sampleAnswer:
        'During Khareef, cool rains turn Dhofar lush and green. Consequently, sustainable tourism is essential so natural springs and hills remain protected.',
      arabicHint: 'اكتب فقرة قصيرة عن السياحة المستدامة في صلالة',
    },
  ],
};
