
export type SubcultureKey = 
  | 'egirlEboy' 
  | 'cottagecore' 
  | 'gymshark' 
  | 'vsco' 
  | 'altScene' 
  | 'darkAcademia' 
  | 'y2kMcbling' 
  | 'grunge90s' 
  | 'kawaiiHarajuku' 
  | 'techwearCyberpunk';

export interface QuestionOption {
  label: string;
  value: string;
  weights: Partial<Record<SubcultureKey, number>>;
}

export interface Question {
  id: string;
  text: string;
  type: 'single' | 'multiple' | 'slider';
  category: 'physical' | 'style' | 'behavioral';
  options?: QuestionOption[];
  min?: number;
  max?: number;
  step?: number;
  weights?: Partial<Record<SubcultureKey, number>>; // For slider (max value weights)
}

export const QUESTIONS: Question[] = [
  {
    id: "hair_color",
    text: "Hair color",
    type: "single",
    category: "physical",
    options: [
      { label: "Natural brown/blonde/black/red", value: "natural", weights: { cottagecore: 8, vsco: 7, darkAcademia: 6, gymshark: 5, grunge90s: 3 } },
      { label: "Pastel pink/lavender/mint", value: "pastel", weights: { kawaiiHarajuku: 9, egirlEboy: 6, y2kMcbling: 5, altScene: 3 } },
      { label: "Vibrant neon/split dye", value: "neon", weights: { altScene: 8, techwearCyberpunk: 7, egirlEboy: 6, y2kMcbling: 4 } },
      { label: "Jet black", value: "black", weights: { altScene: 6, darkAcademia: 4, grunge90s: 5, techwearCyberpunk: 4 } },
      { label: "Platinum blonde/bleached", value: "blonde", weights: { y2kMcbling: 8, gymshark: 4, vsco: 3, egirlEboy: 4 } }
    ]
  },
  {
    id: "hair_style",
    text: "Hair style",
    type: "single",
    category: "physical",
    options: [
      { label: "Straight & sleek", value: "straight", weights: { y2kMcbling: 5, techwearCyberpunk: 6, gymshark: 4, darkAcademia: 4 } },
      { label: "Beach waves", value: "waves", weights: { vsco: 8, cottagecore: 5, y2kMcbling: 3 } },
      { label: "Natural curls", value: "curls", weights: { cottagecore: 7, darkAcademia: 5, grunge90s: 4, vsco: 4 } },
      { label: "Heavy bangs/curtain", value: "bangs", weights: { egirlEboy: 8, altScene: 6, grunge90s: 5, kawaiiHarajuku: 4 } },
      { label: "Messy bedhead", value: "messy", weights: { grunge90s: 8, altScene: 5, cottagecore: 3 } },
      { label: "Space buns/pigtails", value: "buns", weights: { kawaiiHarajuku: 9, egirlEboy: 7, y2kMcbling: 6 } }
    ]
  },
  {
    id: "hair_length",
    text: "Hair length",
    type: "slider",
    category: "physical",
    min: 0,
    max: 100,
    weights: { cottagecore: 5, vsco: 4, kawaiiHarajuku: 4, altScene: -3, techwearCyberpunk: -2 }
  },
  {
    id: "accessories",
    text: "Additional elements",
    type: "multiple",
    category: "style",
    options: [
      { label: "Glasses", value: "glasses", weights: { darkAcademia: 7, cottagecore: 3 } },
      { label: "Chains", value: "chains", weights: { egirlEboy: 7, altScene: 8, techwearCyberpunk: 6, grunge90s: 5 } },
      { label: "Septum", value: "septum", weights: { altScene: 8, egirlEboy: 6, grunge90s: 5 } },
      { label: "Chokers", value: "chokers", weights: { egirlEboy: 7, altScene: 6, kawaiiHarajuku: 5 } }
    ]
  },
  {
    id: "features",
    text: "Distinctive features",
    type: "multiple",
    category: "physical",
    options: [
      { label: "Freckles", value: "freckles", weights: { cottagecore: 8, vsco: 5, egirlEboy: 4 } },
      { label: "Stretch marks", value: "stretch_marks", weights: { vsco: 3, cottagecore: 3 } },
      { label: "Crooked teeth", value: "crooked_teeth", weights: { grunge90s: 4, altScene: 3 } },
      { label: "Tattoos", value: "tattoos", weights: { altScene: 8, grunge90s: 6, techwearCyberpunk: 5, gymshark: 4 } }
    ]
  },
  {
    id: "body_type",
    text: "Body type (Skinny -> Muscular)",
    type: "slider",
    category: "physical",
    min: 0,
    max: 100,
    weights: { gymshark: 10, techwearCyberpunk: 3, cottagecore: -2 }
  },
  {
    id: "skin_tone",
    text: "Skin tone",
    type: "single",
    category: "physical",
    options: [
      { label: "Pale", value: "pale", weights: { altScene: 5, darkAcademia: 4, grunge90s: 4, egirlEboy: 4 } },
      { label: "Fair", value: "fair", weights: { cottagecore: 4, kawaiiHarajuku: 4 } },
      { label: "Olive", value: "olive", weights: { vsco: 3, darkAcademia: 3 } },
      { label: "Tan/solarium", value: "tan", weights: { y2kMcbling: 7, gymshark: 5, vsco: 6 } },
      { label: "Deep", value: "deep", weights: { gymshark: 3, y2kMcbling: 3 } }
    ]
  },
  {
    id: "skin_clarity",
    text: "Skin clarity (Perfect -> Acne)",
    type: "slider",
    category: "physical",
    min: 0,
    max: 100,
    weights: { grunge90s: 5, altScene: 3, vsco: -5, gymshark: -4 }
  },
  {
    id: "clothing_style",
    text: "General clothing style",
    type: "single",
    category: "style",
    options: [
      { label: "Sporty", value: "sporty", weights: { gymshark: 9, vsco: 4, techwearCyberpunk: 3 } },
      { label: "Minimalist", value: "minimalist", weights: { darkAcademia: 5, vsco: 5, techwearCyberpunk: 4 } },
      { label: "Vintage", value: "vintage", weights: { cottagecore: 9, darkAcademia: 7, grunge90s: 6 } },
      { label: "Streetwear", value: "streetwear", weights: { techwearCyberpunk: 7, y2kMcbling: 6, gymshark: 4 } },
      { label: "Girly", value: "girly", weights: { kawaiiHarajuku: 8, cottagecore: 6, vsco: 5 } },
      { label: "Dark/tech", value: "dark_tech", weights: { techwearCyberpunk: 9, altScene: 6, egirlEboy: 5 } },
      { label: "Grunge", value: "grunge", weights: { grunge90s: 9, altScene: 7, egirlEboy: 4 } },
      { label: "Preppy", value: "preppy", weights: { darkAcademia: 6, vsco: 4, y2kMcbling: 3 } },
      { label: "Pastel kawaii", value: "pastel", weights: { kawaiiHarajuku: 10, egirlEboy: 4 } },
      { label: "Y2K flashy", value: "y2k", weights: { y2kMcbling: 10, egirlEboy: 5 } }
    ]
  },
  {
    id: "skincare",
    text: "Skincare routine intensity",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 100,
    weights: { vsco: 8, gymshark: 6, y2kMcbling: 7, grunge90s: -5 }
  },
  {
    id: "music_genre",
    text: "Main music genre",
    type: "multiple",
    category: "behavioral",
    options: [
      { label: "Pop", value: "pop", weights: { vsco: 6, y2kMcbling: 6, gymshark: 5 } },
      { label: "Rap/Trap", value: "rap", weights: { y2kMcbling: 7, gymshark: 6, techwearCyberpunk: 5 } },
      { label: "Indie/Alternative", value: "indie", weights: { cottagecore: 7, vsco: 6, grunge90s: 5, altScene: 4 } },
      { label: "Metal/Rock", value: "metal", weights: { altScene: 9, grunge90s: 8, egirlEboy: 5 } },
      { label: "Classical", value: "classical", weights: { darkAcademia: 9, cottagecore: 4 } },
      { label: "Hyperpop/PC Music", value: "hyperpop", weights: { egirlEboy: 9, techwearCyberpunk: 6, y2kMcbling: 5 } },
      { label: "90s/2000s throwback", value: "throwback", weights: { y2kMcbling: 8, grunge90s: 7 } },
      { label: "Lofi", value: "lofi", weights: { darkAcademia: 5, cottagecore: 5, vsco: 4 } },
      { label: "EDM", value: "edm", weights: { gymshark: 7, techwearCyberpunk: 6, y2kMcbling: 5 } },
      { label: "K-pop", value: "kpop", weights: { kawaiiHarajuku: 8, egirlEboy: 5, y2kMcbling: 4 } }
    ]
  },
  {
    id: "hours_online",
    text: "Hours online per day",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 16,
    weights: { egirlEboy: 8, techwearCyberpunk: 7, kawaiiHarajuku: 6, cottagecore: -6, vsco: -3 }
  },
  {
    id: "color_palette",
    text: "Preferred color palette",
    type: "single",
    category: "behavioral",
    options: [
      { label: "Pastels", value: "pastels", weights: { kawaiiHarajuku: 9, cottagecore: 6, vsco: 4 } },
      { label: "Earth tones", value: "earth", weights: { cottagecore: 8, darkAcademia: 7, grunge90s: 5 } },
      { label: "All black", value: "black", weights: { altScene: 8, techwearCyberpunk: 8, grunge90s: 6, darkAcademia: 5 } },
      { label: "Neon/bright", value: "neon", weights: { y2kMcbling: 7, egirlEboy: 6, techwearCyberpunk: 5 } },
      { label: "Beige/neutral", value: "beige", weights: { vsco: 7, darkAcademia: 5, gymshark: 4 } },
      { label: "Pink & glitter", value: "pink", weights: { y2kMcbling: 9, kawaiiHarajuku: 7 } }
    ]
  },
  {
    id: "jewelry_amount",
    text: "Jewelry amount",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { y2kMcbling: 8, altScene: 7, egirlEboy: 6, gymshark: -4, techwearCyberpunk: -2 }
  },
  {
    id: "glasses_type",
    text: "Type of glasses",
    type: "single",
    category: "style",
    options: [
      { label: "None", value: "none", weights: { gymshark: 3, vsco: 3 } },
      { label: "Thin wire", value: "wire", weights: { darkAcademia: 8, cottagecore: 5, egirlEboy: 4 } },
      { label: "Chunky acetate", value: "chunky", weights: { altScene: 5, darkAcademia: 4 } },
      { label: "Sports/oakley", value: "sports", weights: { y2kMcbling: 7, gymshark: 5, techwearCyberpunk: 4 } },
      { label: "Tech goggles", value: "goggles", weights: { techwearCyberpunk: 9, altScene: 4 } }
    ]
  },
  {
    id: "nail_polish",
    text: "Nail polish",
    type: "single",
    category: "style",
    options: [
      { label: "Never", value: "never", weights: { gymshark: 4, cottagecore: 3, grunge90s: 3 } },
      { label: "Nude/french", value: "nude", weights: { vsco: 7, y2kMcbling: 5, gymshark: 3 } },
      { label: "Always black", value: "black", weights: { altScene: 8, grunge90s: 6, egirlEboy: 5, darkAcademia: 3 } },
      { label: "Always colorful/glitter", value: "colorful", weights: { y2kMcbling: 8, kawaiiHarajuku: 8, egirlEboy: 5 } }
    ]
  },
  {
    id: "shoes",
    text: "Most worn shoes",
    type: "single",
    category: "style",
    options: [
      { label: "Running sneakers", value: "sneakers", weights: { gymshark: 9, techwearCyberpunk: 5 } },
      { label: "Converse", value: "converse", weights: { grunge90s: 8, altScene: 6, darkAcademia: 4, vsco: 4 } },
      { label: "Doc Martens", value: "docs", weights: { altScene: 8, grunge90s: 7, darkAcademia: 5, egirlEboy: 5 } },
      { label: "Sandals/birkenstocks", value: "sandals", weights: { vsco: 9, cottagecore: 6 } },
      { label: "Platforms", value: "platforms", weights: { y2kMcbling: 7, altScene: 6, kawaiiHarajuku: 6, egirlEboy: 5 } },
      { label: "Tactical boots", value: "boots", weights: { techwearCyberpunk: 9, altScene: 5 } }
    ]
  },
  {
    id: "layering",
    text: "Do you like layering clothes?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { darkAcademia: 7, grunge90s: 6, techwearCyberpunk: 6, cottagecore: 5, gymshark: -5, vsco: -3 }
  },
  {
    id: "makeup_style",
    text: "Makeup style",
    type: "single",
    category: "style",
    options: [
      { label: "No makeup", value: "none", weights: { gymshark: 5, cottagecore: 4, grunge90s: 4 } },
      { label: "Natural glow", value: "natural", weights: { vsco: 8, cottagecore: 6, gymshark: 4 } },
      { label: "Heavy eyeliner/winged", value: "eyeliner", weights: { altScene: 8, egirlEboy: 7, grunge90s: 6 } },
      { label: "Full glam contour", value: "glam", weights: { y2kMcbling: 8, gymshark: 3 } },
      { label: "Graphic/artistic", value: "graphic", weights: { egirlEboy: 8, techwearCyberpunk: 5, altScene: 5 } },
      { label: "Blush + freckles only", value: "blush", weights: { kawaiiHarajuku: 7, cottagecore: 6, egirlEboy: 5 } }
    ]
  },
  {
    id: "visible_tattoos",
    text: "Visible tattoos?",
    type: "single",
    category: "physical",
    options: [
      { label: "None", value: "none", weights: { cottagecore: 4, darkAcademia: 4, vsco: 3, kawaiiHarajuku: 3 } },
      { label: "Small & discreet", value: "small", weights: { vsco: 5, gymshark: 4, y2kMcbling: 4 } },
      { label: "Large & colorful", value: "colorful", weights: { altScene: 7, grunge90s: 5, y2kMcbling: 4 } },
      { label: "Blackwork/sleeves", value: "blackwork", weights: { altScene: 9, techwearCyberpunk: 7, grunge90s: 6, gymshark: 5 } }
    ]
  },
  {
    id: "dye_hair",
    text: "Do you dye hair unnatural colors?",
    type: "single",
    category: "physical",
    options: [
      { label: "Never", value: "never", weights: { cottagecore: 5, darkAcademia: 5, vsco: 5, gymshark: 4 } },
      { label: "Sometimes highlights", value: "highlights", weights: { egirlEboy: 5, y2kMcbling: 5, grunge90s: 4 } },
      { label: "Frequently one color", value: "one", weights: { altScene: 6, kawaiiHarajuku: 6, techwearCyberpunk: 5 } },
      { label: "Full rainbow/often", value: "rainbow", weights: { altScene: 9, kawaiiHarajuku: 8, egirlEboy: 7 } }
    ]
  },
  {
    id: "hair_accessories",
    text: "Hair clips, bows, headbands?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { kawaiiHarajuku: 9, cottagecore: 7, y2kMcbling: 6, egirlEboy: 5, gymshark: -4, techwearCyberpunk: -4 }
  },
  {
    id: "vintage_clothes",
    text: "Vintage / second-hand clothes?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { cottagecore: 9, grunge90s: 8, darkAcademia: 7, vsco: 5, gymshark: -6, techwearCyberpunk: -4 }
  },
  {
    id: "branded_sportswear",
    text: "Branded sportswear daily?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { gymshark: 10, techwearCyberpunk: 5, y2kMcbling: 4, cottagecore: -8, darkAcademia: -7, grunge90s: -5 }
  },
  {
    id: "dresses_skirts",
    text: "How often dresses/skirts?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { cottagecore: 9, kawaiiHarajuku: 8, vsco: 6, darkAcademia: 5, gymshark: -3, grunge90s: -2 }
  },
  {
    id: "turtlenecks",
    text: "Turtlenecks / oversized sweaters?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { darkAcademia: 9, cottagecore: 7, grunge90s: 6, vsco: 5, gymshark: -3, y2kMcbling: -4 }
  },
  {
    id: "leather_studded",
    text: "Leather or studded items?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { altScene: 9, grunge90s: 7, techwearCyberpunk: 6, egirlEboy: 5, cottagecore: -7, vsco: -6 }
  },
  {
    id: "shiny_glittery",
    text: "Shiny/glittery elements?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { y2kMcbling: 10, kawaiiHarajuku: 8, egirlEboy: 5, grunge90s: -6, darkAcademia: -5, techwearCyberpunk: -4 }
  },
  {
    id: "cargo_pants",
    text: "Cargo or many-pocket pants?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { techwearCyberpunk: 10, grunge90s: 6, y2kMcbling: 5, altScene: 4, cottagecore: -6, darkAcademia: -4 }
  },
  {
    id: "plaid_flannel",
    text: "Plaid / flannel shirts?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { grunge90s: 10, darkAcademia: 5, cottagecore: 4, altScene: 4, y2kMcbling: -5, gymshark: -4 }
  },
  {
    id: "perfume",
    text: "Perfume habits",
    type: "single",
    category: "style",
    options: [
      { label: "None", value: "none", weights: { grunge90s: 4, gymshark: 3 } },
      { label: "Fresh & clean", value: "fresh", weights: { vsco: 7, gymshark: 5 } },
      { label: "Sweet & heavy", value: "sweet", weights: { y2kMcbling: 7, kawaiiHarajuku: 6, egirlEboy: 5 } },
      { label: "Woody/unisex", value: "woody", weights: { darkAcademia: 8, cottagecore: 5, techwearCyberpunk: 5 } },
      { label: "Niche/oud", value: "niche", weights: { darkAcademia: 6, techwearCyberpunk: 6, altScene: 4 } }
    ]
  },
  {
    id: "plush_accessories",
    text: "Plush accessories or bags?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { kawaiiHarajuku: 10, y2kMcbling: 6, egirlEboy: 5, darkAcademia: -5, techwearCyberpunk: -4 }
  },
  {
    id: "phone_case",
    text: "Phone case style",
    type: "single",
    category: "style",
    options: [
      { label: "Clear/basic", value: "basic", weights: { gymshark: 5, vsco: 4, darkAcademia: 4 } },
      { label: "Pop-socket", value: "popsocket", weights: { vsco: 6, y2kMcbling: 4 } },
      { label: "Charms & beads", value: "charms", weights: { y2kMcbling: 8, kawaiiHarajuku: 7, egirlEboy: 5 } },
      { label: "Rugged/tech", value: "rugged", weights: { techwearCyberpunk: 8, gymshark: 4 } },
      { label: "Covered in stickers", value: "stickers", weights: { altScene: 7, grunge90s: 6, egirlEboy: 6, vsco: 5 } }
    ]
  },
  {
    id: "piercings_body",
    text: "Piercings besides ears?",
    type: "single",
    category: "physical",
    options: [
      { label: "None", value: "none", weights: { cottagecore: 5, darkAcademia: 5, vsco: 5, gymshark: 4 } },
      { label: "Septum", value: "septum", weights: { altScene: 7, grunge90s: 6, egirlEboy: 6, techwearCyberpunk: 5 } },
      { label: "Multiple face", value: "face", weights: { altScene: 9, techwearCyberpunk: 7, grunge90s: 5 } },
      { label: "Tunnels/plugs", value: "tunnels", weights: { altScene: 8, grunge90s: 6, techwearCyberpunk: 5 } }
    ]
  },
  {
    id: "hats",
    text: "Hats / beanies / berets?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { grunge90s: 7, darkAcademia: 6, altScene: 5, techwearCyberpunk: 5, gymshark: 4 }
  },
  {
    id: "lace_ruffle",
    text: "Lace or ruffle details?",
    type: "slider",
    category: "style",
    min: 0,
    max: 100,
    weights: { cottagecore: 9, kawaiiHarajuku: 8, darkAcademia: 4, techwearCyberpunk: -6, gymshark: -5 }
  },
  {
    id: "filters",
    text: "Use freckle/blush filters?",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 100,
    weights: { egirlEboy: 9, kawaiiHarajuku: 7, y2kMcbling: 6, vsco: 5, darkAcademia: -4, grunge90s: -5 }
  },
  {
    id: "music_90s",
    text: "Listen to 90s/2000s (grunge, pop-punk, eurodance)?",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 100,
    weights: { grunge90s: 10, y2kMcbling: 8, altScene: 6, techwearCyberpunk: -2 }
  },
  {
    id: "music_hyperpop",
    text: "Listen to hyperpop / glitchcore / nightcore?",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 100,
    weights: { egirlEboy: 10, techwearCyberpunk: 7, y2kMcbling: 6, kawaiiHarajuku: 5, cottagecore: -6, darkAcademia: -7 }
  },
  {
    id: "music_classical",
    text: "Listen to classical / neoclassical / film soundtracks?",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 100,
    weights: { darkAcademia: 10, cottagecore: 6, altScene: -3, y2kMcbling: -5 }
  },
  {
    id: "aesthetic",
    text: "Room / Instagram feed aesthetic",
    type: "single",
    category: "behavioral",
    options: [
      { label: "Minimal", value: "minimal", weights: { vsco: 6, techwearCyberpunk: 5, gymshark: 4 } },
      { label: "Books & candles", value: "books", weights: { darkAcademia: 9, cottagecore: 6 } },
      { label: "Pastel & plushies", value: "pastel", weights: { kawaiiHarajuku: 9, y2kMcbling: 5 } },
      { label: "RGB gaming", value: "rgb", weights: { egirlEboy: 8, techwearCyberpunk: 7 } },
      { label: "Plants & linen", value: "plants", weights: { cottagecore: 9, vsco: 6 } },
      { label: "Chaos", value: "chaos", weights: { grunge90s: 8, altScene: 6 } }
    ]
  },
  {
    id: "read_books",
    text: "Read physical books often?",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 100,
    weights: { darkAcademia: 10, cottagecore: 7, y2kMcbling: -4, gymshark: -3 }
  },
  {
    id: "gaming_rgb",
    text: "Play Valorant/CS/Apex + RGB setup?",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 100,
    weights: { egirlEboy: 9, techwearCyberpunk: 7, kawaiiHarajuku: 4, cottagecore: -7, vsco: -5 }
  },
  {
    id: "mirror_selfies",
    text: "Mirror selfies with flash/lights?",
    type: "slider",
    category: "behavioral",
    min: 0,
    max: 100,
    weights: { y2kMcbling: 8, egirlEboy: 7, vsco: 5, darkAcademia: -4 }
  }
];
