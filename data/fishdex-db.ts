export type Habitat = "all" | "coast" | "andes" | "amazon";
export type FishHabitat = Exclude<Habitat, "all">;
export type Rarity = "common" | "uncommon" | "rare" | "legendary";

export type FishEntry = {
  id: number | string;
  name: string;
  sci: string;
  emoji: string;
  habitat: FishHabitat;
  rarity: Rarity;
  desc: string;
  size: string;
  weight: string;
  season: string;
  depth: string;
  custom?: boolean;
};

export type PeruRegion = {
  value: string;
  label: string;
};

export type TideLocation = {
  name: string;
  region: string;
  lat: number;
  lon: number;
  H?: {
    M2: [number, number];
    S2: [number, number];
    K1: [number, number];
    O1: [number, number];
  };
  river?: boolean;
  peak?: string;
  low?: string;
  note?: string;
};

export const habitatTabs = [
  { value: "all", label: "🌍 Todos" },
  { value: "coast", label: "🌊 Costa" },
  { value: "andes", label: "⛰️ Andes" },
  { value: "amazon", label: "🌿 Amazonía" }
] as const;

export const habitatLabels: Record<FishHabitat, string> = {
  coast: "Costa",
  andes: "Andes",
  amazon: "Amazonía"
};

export const rarityLabels: Record<Rarity, string> = {
  common: "Común",
  uncommon: "Poco común",
  rare: "Raro",
  legendary: "Legendario"
};

export const fishDatabase: FishEntry[] = [
  {
    "id": 1,
    "name": "Sardina Amazonica",
    "sci": "Triportheus albus",
    "emoji": "🐟",
    "habitat": "amazon",
    "rarity": "common",
    "desc": "Pez plateado muy abundante en el Amazonas. Base de la cadena alimentaria. Facil de capturar con atarraya.",
    "size": "8-15 cm",
    "weight": "30-80 g",
    "season": "Todo el año",
    "depth": "Superficial"
  },
  {
    "id": 2,
    "name": "Paiche",
    "sci": "Arapaima gigas",
    "emoji": "🟫",
    "habitat": "amazon",
    "rarity": "legendary",
    "desc": "El pez de escamas mas grande del mundo en agua dulce. Respira aire. Protegido por CITES Apendice II.",
    "size": "1.5-3 m",
    "weight": "100-200 kg",
    "season": "Jun-Ago",
    "depth": "0-5 m"
  },
  {
    "id": 3,
    "name": "Gamitana",
    "sci": "Colossoma macropomum",
    "emoji": "🐠",
    "habitat": "amazon",
    "rarity": "uncommon",
    "desc": "Pez frugivoro que come semillas y frutas caidas al rio. Muy apreciado en la gastronomia amazonica.",
    "size": "40-90 cm",
    "weight": "5-30 kg",
    "season": "Nov-Mar",
    "depth": "1-10 m"
  },
  {
    "id": 4,
    "name": "Boquichico",
    "sci": "Prochilodus nigricans",
    "emoji": "🐟",
    "habitat": "amazon",
    "rarity": "common",
    "desc": "Pez detritívoro fundamental del ecosistema amazonico. Base de la pesca artesanal en Loreto, Ucayali y Madre de Dios.",
    "size": "25-40 cm",
    "weight": "300g-1.5 kg",
    "season": "Todo el año",
    "depth": "Fondo"
  },
  {
    "id": 5,
    "name": "Dorado Amazonico",
    "sci": "Brachyplatystoma rousseauxii",
    "emoji": "🟡",
    "habitat": "amazon",
    "rarity": "rare",
    "desc": "Gigantesco bagre migratorio que recorre mas de 5000 km. La migracion de agua dulce mas larga del mundo.",
    "size": "60 cm-1.8 m",
    "weight": "5-80 kg",
    "season": "Ago-Oct",
    "depth": "Fondo"
  },
  {
    "id": 6,
    "name": "Paco",
    "sci": "Piaractus brachypomus",
    "emoji": "🔴",
    "habitat": "amazon",
    "rarity": "uncommon",
    "desc": "Pez frugivoro muy valorado en acuicultura y pesca deportiva peruana.",
    "size": "30-60 cm",
    "weight": "2-10 kg",
    "season": "Dic-Feb",
    "depth": "1-8 m"
  },
  {
    "id": 7,
    "name": "Doncella",
    "sci": "Pseudoplatystoma punctifer",
    "emoji": "🔷",
    "habitat": "amazon",
    "rarity": "rare",
    "desc": "Elegante bagre con manchas redondas. Predador nocturno muy valorado por pescadores deportivos.",
    "size": "60 cm-1.2 m",
    "weight": "5-40 kg",
    "season": "Jul-Sep",
    "depth": "Fondo"
  },
  {
    "id": 8,
    "name": "Fasaco",
    "sci": "Hoplias malabaricus",
    "emoji": "🦈",
    "habitat": "amazon",
    "rarity": "uncommon",
    "desc": "Depredador de mandibula poderosa. Vive en cochas y rios lentos. Su mordida es temida.",
    "size": "20-50 cm",
    "weight": "200g-2 kg",
    "season": "Todo el año",
    "depth": "Medio"
  },
  {
    "id": 9,
    "name": "Tucunare",
    "sci": "Cichla monoculus",
    "emoji": "🟢",
    "habitat": "amazon",
    "rarity": "uncommon",
    "desc": "Ciclido predador muy codiciado. Conocido como peacock bass. Vive en lagunas de aguas claras.",
    "size": "30-70 cm",
    "weight": "500g-5 kg",
    "season": "Ago-Nov",
    "depth": "1-8 m"
  },
  {
    "id": 10,
    "name": "Carachama",
    "sci": "Pterygoplichthys multiradiatus",
    "emoji": "🪨",
    "habitat": "amazon",
    "rarity": "common",
    "desc": "Bagre de armadura cubierto de placas oseas. Se pega a rocas y fondos. Se consume asado.",
    "size": "20-45 cm",
    "weight": "200g-1.5 kg",
    "season": "Todo el año",
    "depth": "Fondo rocoso"
  },
  {
    "id": 11,
    "name": "Pirana Roja",
    "sci": "Pygocentrus nattereri",
    "emoji": "🔺",
    "habitat": "amazon",
    "rarity": "uncommon",
    "desc": "El mas conocido de los piranas. Dientes triangulares afilados. Vive en cardumenes.",
    "size": "15-30 cm",
    "weight": "100-600 g",
    "season": "Todo el año",
    "depth": "Medio"
  },
  {
    "id": 12,
    "name": "Zungaro Sorubim",
    "sci": "Pseudoplatystoma fasciatum",
    "emoji": "⬛",
    "habitat": "amazon",
    "rarity": "rare",
    "desc": "Bagre tigre de franjas verticales. Uno de los mayores depredadores nocturnos del Amazonas.",
    "size": "50 cm-1.3 m",
    "weight": "3-50 kg",
    "season": "Jun-Sep",
    "depth": "Fondo"
  },
  {
    "id": 13,
    "name": "Acarahuazu",
    "sci": "Astronotus ocellatus",
    "emoji": "🟠",
    "habitat": "amazon",
    "rarity": "uncommon",
    "desc": "Ciclido robusto con mancha negra en la cola. Se captura en cochas y lagunas.",
    "size": "25-45 cm",
    "weight": "300g-1.5 kg",
    "season": "Todo el año",
    "depth": "1-5 m"
  },
  {
    "id": 14,
    "name": "Yahuarachi",
    "sci": "Potamorhina altamazonica",
    "emoji": "🐟",
    "habitat": "amazon",
    "rarity": "common",
    "desc": "Pez plateado de carduemen muy abundante en la cuenca amazonica.",
    "size": "15-25 cm",
    "weight": "80-250 g",
    "season": "Todo el año",
    "depth": "Medio"
  },
  {
    "id": 15,
    "name": "Ractacara",
    "sci": "Curimata vittata",
    "emoji": "🐟",
    "habitat": "amazon",
    "rarity": "common",
    "desc": "Pequeño pez detritívoro de aguas tranquilas. Consumido localmente seco y salado.",
    "size": "10-18 cm",
    "weight": "40-120 g",
    "season": "Todo el año",
    "depth": "Fondo"
  },
  {
    "id": 16,
    "name": "Sabalo Cola Roja",
    "sci": "Brycon erythropterum",
    "emoji": "🔴",
    "habitat": "amazon",
    "rarity": "uncommon",
    "desc": "Pez agil con aleta caudal rojiza. Sube rios en grupos. Carne firme y sabrosa.",
    "size": "25-50 cm",
    "weight": "300g-2 kg",
    "season": "Oct-Ene",
    "depth": "Medio"
  },
  {
    "id": 17,
    "name": "Palometa",
    "sci": "Mylossoma duriventre",
    "emoji": "🥏",
    "habitat": "amazon",
    "rarity": "common",
    "desc": "Pez plateado pariente del pacu. Muy popular para consumo en la Amazonia.",
    "size": "15-28 cm",
    "weight": "100-500 g",
    "season": "Todo el año",
    "depth": "Superficial-Medio"
  },
  {
    "id": 18,
    "name": "Cunchi",
    "sci": "Calophysus macropterus",
    "emoji": "🟤",
    "habitat": "amazon",
    "rarity": "common",
    "desc": "Bagre omnivoro muy abundante. Carronero oportunista. Base de la pesca riberana.",
    "size": "20-45 cm",
    "weight": "200g-1.5 kg",
    "season": "Todo el año",
    "depth": "Fondo"
  },
  {
    "id": 19,
    "name": "Piraiba",
    "sci": "Brachyplatystoma filamentosum",
    "emoji": "⚫",
    "habitat": "amazon",
    "rarity": "legendary",
    "desc": "El bagre mas grande del Amazonas peruano. Puede superar 3 metros. Migra miles de kilometros.",
    "size": "1.5-3.6 m",
    "weight": "100-300 kg",
    "season": "Ago-Oct",
    "depth": "Fondo profundo"
  },
  {
    "id": 20,
    "name": "Corvina de Rio",
    "sci": "Plagioscion squamosissimus",
    "emoji": "🐡",
    "habitat": "amazon",
    "rarity": "uncommon",
    "desc": "Carne blanca muy apreciada. Depredador activo de rios grandes y lagunas.",
    "size": "25-60 cm",
    "weight": "300g-3 kg",
    "season": "Todo el año",
    "depth": "Medio-Fondo"
  },
  {
    "id": 21,
    "name": "Anchoveta",
    "sci": "Engraulis ringens",
    "emoji": "🐟",
    "habitat": "coast",
    "rarity": "common",
    "desc": "El pez mas importante del mar peruano. Sustenta la mayor pesqueria por volumen del mundo.",
    "size": "10-20 cm",
    "weight": "15-60 g",
    "season": "Mar-Jul / Nov-Ene",
    "depth": "0-80 m"
  },
  {
    "id": 22,
    "name": "Corvina",
    "sci": "Cilus gilberti",
    "emoji": "🐡",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Reina de la costa peruana. Carne blanca ideal para ceviche. Vive en fondos arenosos y rocosos.",
    "size": "40-100 cm",
    "weight": "1-8 kg",
    "season": "Oct-Mar",
    "depth": "5-30 m"
  },
  {
    "id": 23,
    "name": "Cojinova",
    "sci": "Seriolella violacea",
    "emoji": "🐠",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Pez pelagico de la corriente de Humboldt. Cardumenes enormes en invierno.",
    "size": "30-55 cm",
    "weight": "500g-2.5 kg",
    "season": "May-Oct",
    "depth": "10-80 m"
  },
  {
    "id": 24,
    "name": "Lenguado",
    "sci": "Paralichthys adspersus",
    "emoji": "🫓",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Pez plano maestro del camuflaje. Ingrediente estrella del ceviche peruano.",
    "size": "30-70 cm",
    "weight": "500g-4 kg",
    "season": "Todo el año",
    "depth": "Fondo 5-100 m"
  },
  {
    "id": 25,
    "name": "Cabinza",
    "sci": "Isacia conceptionis",
    "emoji": "🐟",
    "habitat": "coast",
    "rarity": "common",
    "desc": "El pez mas popular de la pesca artesanal costera. Abundante en roqueros.",
    "size": "18-35 cm",
    "weight": "150-500 g",
    "season": "Todo el año",
    "depth": "2-20 m"
  },
  {
    "id": 26,
    "name": "Bonito",
    "sci": "Sarda chiliensis chiliensis",
    "emoji": "🐬",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Pariente del atun. Muy veloz. Pesca deportiva importante. Delicioso en tiradito.",
    "size": "40-75 cm",
    "weight": "1-6 kg",
    "season": "Oct-Abr",
    "depth": "0-200 m"
  },
  {
    "id": 27,
    "name": "Merluza",
    "sci": "Merluccius gayi peruanus",
    "emoji": "🐡",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Pez demersal de gran importancia comercial. Carne blanca y suave.",
    "size": "25-65 cm",
    "weight": "300g-2.5 kg",
    "season": "Todo el año",
    "depth": "50-500 m"
  },
  {
    "id": 28,
    "name": "Lorna",
    "sci": "Sciaena deliciosa",
    "emoji": "🐟",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Muy popular en mercados de Lima y Callao. Consumo masivo en ceviche.",
    "size": "15-30 cm",
    "weight": "100-350 g",
    "season": "Todo el año",
    "depth": "5-25 m"
  },
  {
    "id": 29,
    "name": "Jurel",
    "sci": "Trachurus murphyi",
    "emoji": "🐠",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Pez pelagico muy abundante. Forma enormes cardumenes. Importante fuente de proteina.",
    "size": "25-50 cm",
    "weight": "300g-1.5 kg",
    "season": "Todo el año",
    "depth": "20-200 m"
  },
  {
    "id": 30,
    "name": "Chita",
    "sci": "Anisotremus scapularis",
    "emoji": "🟤",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Pez de roca muy apreciado. Franjas oscuras caracteristicas. Excelente en ceviche.",
    "size": "25-50 cm",
    "weight": "300g-2 kg",
    "season": "Todo el año",
    "depth": "2-40 m"
  },
  {
    "id": 31,
    "name": "Pejerrey de Mar",
    "sci": "Odontesthes regia regia",
    "emoji": "🥈",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Pez plateado popular en pesca recreativa. Se pesca con boliche desde la playa.",
    "size": "15-30 cm",
    "weight": "60-200 g",
    "season": "Abr-Sep",
    "depth": "0-10 m"
  },
  {
    "id": 32,
    "name": "Tollo",
    "sci": "Mustelus whitneyi",
    "emoji": "🦈",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Pequeño tiburon bentónico. Carne muy valorada en ceviche y sudado.",
    "size": "60-120 cm",
    "weight": "1-5 kg",
    "season": "Todo el año",
    "depth": "10-100 m"
  },
  {
    "id": 33,
    "name": "Cachema",
    "sci": "Cynoscion analis",
    "emoji": "🐟",
    "habitat": "coast",
    "rarity": "common",
    "desc": "De la familia de las corvinas. Muy popular en mercados costeros. Carne blanca y suave.",
    "size": "20-40 cm",
    "weight": "150-600 g",
    "season": "Todo el año",
    "depth": "5-30 m"
  },
  {
    "id": 34,
    "name": "Lisa",
    "sci": "Mugil cephalus",
    "emoji": "🐡",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Pez costero de aguas estuarinas y bahias. Sus huevas son muy cotizadas.",
    "size": "25-60 cm",
    "weight": "400g-3 kg",
    "season": "Todo el año",
    "depth": "0-20 m"
  },
  {
    "id": 35,
    "name": "Pampanito",
    "sci": "Peprilus medius",
    "emoji": "🔵",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Pez plateado de cuerpo comprimido. Vive en cardumenes pelagicos.",
    "size": "15-30 cm",
    "weight": "100-400 g",
    "season": "Oct-Mar",
    "depth": "0-50 m"
  },
  {
    "id": 36,
    "name": "Pintadilla",
    "sci": "Cheilodactylus variegatus",
    "emoji": "🎨",
    "habitat": "coast",
    "rarity": "rare",
    "desc": "Pez de roca con vistoso patron de manchas. Del ecosistema de la corriente de Humboldt.",
    "size": "25-50 cm",
    "weight": "300g-2 kg",
    "season": "Todo el año",
    "depth": "5-50 m"
  },
  {
    "id": 37,
    "name": "Machete",
    "sci": "Ethmidium maculatum",
    "emoji": "🐟",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Pez pelagico pariente de las sardinas. Muy abundante frente a la costa peruana.",
    "size": "15-25 cm",
    "weight": "40-120 g",
    "season": "Abr-Oct",
    "depth": "0-50 m"
  },
  {
    "id": 38,
    "name": "Mero",
    "sci": "Epinephelus labriformis",
    "emoji": "🟫",
    "habitat": "coast",
    "rarity": "rare",
    "desc": "Gran depredador de roqueros. Carne firme muy apreciada. Longevo y de crecimiento lento.",
    "size": "30-70 cm",
    "weight": "500g-8 kg",
    "season": "Nov-Mar",
    "depth": "5-100 m"
  },
  {
    "id": 39,
    "name": "Suco",
    "sci": "Paralonchurus peruanus",
    "emoji": "🟡",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Pez demersal abundante en fondos arenosos. Captura frecuente en redes artesanales.",
    "size": "15-35 cm",
    "weight": "100-400 g",
    "season": "Todo el año",
    "depth": "5-60 m"
  },
  {
    "id": 40,
    "name": "Trambollo",
    "sci": "Labrisomus philippii",
    "emoji": "🟢",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Pez de roca de colores variables. Vive entre algas y grietas. Endemico del litoral.",
    "size": "10-25 cm",
    "weight": "50-200 g",
    "season": "Todo el año",
    "depth": "0-15 m"
  },
  {
    "id": 41,
    "name": "Mojarra Bandera",
    "sci": "Eucinostomus currani",
    "emoji": "🥈",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Pez plateado de boca muy protractil. Vive en cardumenes sobre fondos arenosos en Lima y Callao.",
    "size": "10-21 cm",
    "weight": "60-250 g",
    "season": "Todo el año (pico Oct-Mar)",
    "depth": "10-60 m"
  },
  {
    "id": 42,
    "name": "Trucha Arcoiris",
    "sci": "Oncorhynchus mykiss",
    "emoji": "🟠",
    "habitat": "andes",
    "rarity": "common",
    "desc": "Introducida en los años 1940. Iconica de los rios andinos peruanos. Base de la acuicultura en Puno y Junin.",
    "size": "25-70 cm",
    "weight": "300g-5 kg",
    "season": "Abr-Ago",
    "depth": "1-5 m"
  },
  {
    "id": 43,
    "name": "Suche",
    "sci": "Trichomycterus dispar",
    "emoji": "🟤",
    "habitat": "andes",
    "rarity": "rare",
    "desc": "Pequeño bagre nativo andino en peligro de extincion. Vive en rios glaciares de altura.",
    "size": "10-25 cm",
    "weight": "50-300 g",
    "season": "Dic-Mar",
    "depth": "Fondo pedregoso"
  },
  {
    "id": 44,
    "name": "Challhua Carachi",
    "sci": "Orestias agassizii",
    "emoji": "🔵",
    "habitat": "andes",
    "rarity": "legendary",
    "desc": "Pez endemico del Lago Titicaca. Sagrado para el pueblo Uros. En peligro de extincion.",
    "size": "5-12 cm",
    "weight": "20-80 g",
    "season": "Todo el año",
    "depth": "2-20 m"
  },
  {
    "id": 45,
    "name": "Ispi",
    "sci": "Orestias ispi",
    "emoji": "🔵",
    "habitat": "andes",
    "rarity": "rare",
    "desc": "Pez endemico del Lago Titicaca. Forma enormes cardumenes. Importante en la dieta aymara.",
    "size": "4-8 cm",
    "weight": "5-20 g",
    "season": "Todo el año",
    "depth": "0-30 m"
  },
  {
    "id": 46,
    "name": "Pejerrey de Rio",
    "sci": "Basilichthys semotilus",
    "emoji": "🥈",
    "habitat": "andes",
    "rarity": "uncommon",
    "desc": "Pez plateado nativo de rios andinos del Pacifico. Vive en rios de Arequipa, Moquegua y Tacna.",
    "size": "15-30 cm",
    "weight": "80-250 g",
    "season": "Todo el año",
    "depth": "Superficial-Medio"
  },
  {
    "id": 47,
    "name": "Pejerrey Andino",
    "sci": "Odontesthes bonariensis",
    "emoji": "🥈",
    "habitat": "andes",
    "rarity": "uncommon",
    "desc": "Introducido en lagos andinos. Pez plateado y elegante. Popular en la pesca recreativa.",
    "size": "20-45 cm",
    "weight": "200g-1.2 kg",
    "season": "May-Sep",
    "depth": "0-10 m"
  },
  {
    "id": 48,
    "name": "Bagre Andino",
    "sci": "Astroblepus stuebeli",
    "emoji": "🟤",
    "habitat": "andes",
    "rarity": "rare",
    "desc": "Bagre trepador de torrentes de montaña. Posee ventosa abdominal. Endemico de los Andes peruanos.",
    "size": "8-18 cm",
    "weight": "20-100 g",
    "season": "Todo el año",
    "depth": "Fondo rocoso"
  },
  {
    "id": 49,
    "name": "Life",
    "sci": "Lebiasina bimaculata",
    "emoji": "🟡",
    "habitat": "andes",
    "rarity": "uncommon",
    "desc": "Pez de quebradas y rios costeros andinos. Tolerante a condiciones dificiles.",
    "size": "6-12 cm",
    "weight": "10-40 g",
    "season": "Todo el año",
    "depth": "Poco profundo"
  },
  {
    "id": 50,
    "name": "Mauri",
    "sci": "Trichomycterus rivulatus",
    "emoji": "🟤",
    "habitat": "andes",
    "rarity": "rare",
    "desc": "Pequeño bagre andino nativo del altiplano. Vive en bofedales de gran altitud.",
    "size": "8-15 cm",
    "weight": "15-60 g",
    "season": "Todo el año",
    "depth": "Fondo pedregoso"
  },
  {
    "id": 51,
    "name": "Carachi Enano",
    "sci": "Orestias minutus",
    "emoji": "🔵",
    "habitat": "andes",
    "rarity": "legendary",
    "desc": "La especie de Orestias mas pequeña del Titicaca. En peligro critico de extincion.",
    "size": "3-6 cm",
    "weight": "3-10 g",
    "season": "Todo el año",
    "depth": "0-10 m"
  },
  {
    "id": 52,
    "name": "Caballa",
    "sci": "Scomber japonicus",
    "emoji": "🐠",
    "habitat": "coast",
    "rarity": "common",
    "desc": "Pez pelágico muy veloz de la corriente de Humboldt. Carne azul muy nutritiva, rica en omega-3. Se captura en grandes cardúmenes frente a la costa peruana.",
    "size": "25-50 cm",
    "weight": "300g-1.5 kg",
    "season": "May-Oct",
    "depth": "0-200 m"
  },
  {
    "id": 53,
    "name": "Cabrilla",
    "sci": "Paralabrax humeralis",
    "emoji": "🟤",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Serránido de roca muy apreciado en la pesca deportiva costera. Carne firme y sabrosa. Habita arrecifes y fondos rocosos desde el litoral hasta 80 m.",
    "size": "25-55 cm",
    "weight": "400g-3 kg",
    "season": "Todo el año",
    "depth": "5-80 m"
  },
  {
    "id": 54,
    "name": "Vieja Negra",
    "sci": "Graus nigra",
    "emoji": "⬛",
    "habitat": "coast",
    "rarity": "rare",
    "desc": "Pez robusto y fuerte de roca, exclusivo del Pacífico SE. Combatiente poderoso en la pesca deportiva. Su nombre viene del color oscuro de los adultos.",
    "size": "30-70 cm",
    "weight": "500g-5 kg",
    "season": "Todo el año",
    "depth": "5-60 m"
  },
  {
    "id": 55,
    "name": "Congrio",
    "sci": "Genypterus chilensis",
    "emoji": "🐍",
    "habitat": "coast",
    "rarity": "uncommon",
    "desc": "Pez bentónico nocturno de cuerpo alargado. Muy apreciado en gastronomía peruana y chilena. Se captura en fondos rocosos profundos.",
    "size": "60-180 cm",
    "weight": "1-10 kg",
    "season": "Todo el año",
    "depth": "30-300 m"
  },
  {
    "id": 56,
    "name": "Dorado Perico",
    "sci": "Coryphaena hippurus",
    "emoji": "🟡",
    "habitat": "coast",
    "rarity": "rare",
    "desc": "Uno de los peces pelágicos más coloridos del mundo. Cambia de colores al morir. Pesca deportiva de primer nivel en aguas tropicales al norte del Perú.",
    "size": "60-180 cm",
    "weight": "2-25 kg",
    "season": "Dic-Abr",
    "depth": "0-85 m"
  },
  {
    "id": 57,
    "name": "Arawana",
    "sci": "Osteoglossum bicirrhosum",
    "emoji": "🥈",
    "habitat": "amazon",
    "rarity": "rare",
    "desc": "Pez prehistórico que salta hasta 2 metros para cazar presas en ramas. Considerado dragón de la suerte en la cultura amazónica. Muy cotizado en acuariofilia.",
    "size": "60-120 cm",
    "weight": "3-6 kg",
    "season": "Oct-Feb",
    "depth": "Superficial"
  },
  {
    "id": 58,
    "name": "Trucha Marron",
    "sci": "Salmo trutta",
    "emoji": "🟤",
    "habitat": "andes",
    "rarity": "uncommon",
    "desc": "Introducida en ríos andinos peruanos. Más esquiva y difícil que la trucha arcoíris. Muy apreciada por pescadores con mosca en ríos de la sierra.",
    "size": "25-60 cm",
    "weight": "300g-4 kg",
    "season": "Abr-Ago",
    "depth": "1-4 m"
  },
  {
    "id": 59,
    "name": "Boga",
    "sci": "Schizodon fasciatum",
    "emoji": "🐟",
    "habitat": "amazon",
    "rarity": "common",
    "desc": "Pez detritívoro andino-amazónico de cuerpo plateado con franjas. Habita ríos de la cuenca amazónica y zonas altas. Importante en la alimentación local.",
    "size": "20-40 cm",
    "weight": "200g-1 kg",
    "season": "Todo el año",
    "depth": "Medio"
  }
];

export const peruRegions: PeruRegion[] = [
  {
    "value": "Amazonas",
    "label": "🌿 Amazonas"
  },
  {
    "value": "Áncash",
    "label": "⛰️ Áncash"
  },
  {
    "value": "Apurímac",
    "label": "⛰️ Apurímac"
  },
  {
    "value": "Arequipa",
    "label": "🌋 Arequipa"
  },
  {
    "value": "Ayacucho",
    "label": "⛰️ Ayacucho"
  },
  {
    "value": "Cajamarca",
    "label": "⛰️ Cajamarca"
  },
  {
    "value": "Callao",
    "label": "🌊 Callao"
  },
  {
    "value": "Cusco",
    "label": "🏔️ Cusco"
  },
  {
    "value": "Huancavelica",
    "label": "⛰️ Huancavelica"
  },
  {
    "value": "Huánuco",
    "label": "🌿 Huánuco"
  },
  {
    "value": "Ica",
    "label": "🌊 Ica"
  },
  {
    "value": "Junín",
    "label": "⛰️ Junín"
  },
  {
    "value": "La Libertad",
    "label": "🌊 La Libertad"
  },
  {
    "value": "Lambayeque",
    "label": "🌊 Lambayeque"
  },
  {
    "value": "Lima",
    "label": "🏙️ Lima"
  },
  {
    "value": "Loreto",
    "label": "🌿 Loreto"
  },
  {
    "value": "Madre de Dios",
    "label": "🌿 Madre de Dios"
  },
  {
    "value": "Moquegua",
    "label": "🌊 Moquegua"
  },
  {
    "value": "Pasco",
    "label": "⛰️ Pasco"
  },
  {
    "value": "Piura",
    "label": "🌊 Piura"
  },
  {
    "value": "Puno",
    "label": "🏔️ Puno"
  },
  {
    "value": "San Martín",
    "label": "🌿 San Martín"
  },
  {
    "value": "Tacna",
    "label": "🌊 Tacna"
  },
  {
    "value": "Tumbes",
    "label": "🌊 Tumbes"
  },
  {
    "value": "Ucayali",
    "label": "🌿 Ucayali"
  }
];

export const securityQuestions = [
  "¿Cuál es el nombre de tu primera mascota?",
  "¿En qué ciudad naciste?",
  "¿Cuál es tu río o lago favorito para pescar?",
  "¿Cuál fue tu primer pez capturado?",
  "¿Cuál es el nombre de tu madre?",
  "¿Cuál es tu apodo de pesca?"
];

export const tideLocations: { coast: TideLocation[]; river: TideLocation[] } = {
  "coast": [
    {
      "name": "Tumbes",
      "region": "Tumbes",
      "lat": -3.6,
      "lon": -80.5,
      "H": {
        "M2": [
          0.42,
          120
        ],
        "S2": [
          0.18,
          148
        ],
        "K1": [
          0.12,
          195
        ],
        "O1": [
          0.09,
          178
        ]
      }
    },
    {
      "name": "Talara",
      "region": "Piura",
      "lat": -4.6,
      "lon": -81.3,
      "H": {
        "M2": [
          0.38,
          115
        ],
        "S2": [
          0.16,
          142
        ],
        "K1": [
          0.11,
          190
        ],
        "O1": [
          0.08,
          172
        ]
      }
    },
    {
      "name": "Paita",
      "region": "Piura",
      "lat": -5.1,
      "lon": -81.1,
      "H": {
        "M2": [
          0.4,
          118
        ],
        "S2": [
          0.17,
          145
        ],
        "K1": [
          0.12,
          192
        ],
        "O1": [
          0.09,
          175
        ]
      }
    },
    {
      "name": "Sechura",
      "region": "Piura",
      "lat": -5.6,
      "lon": -80.8,
      "H": {
        "M2": [
          0.39,
          116
        ],
        "S2": [
          0.16,
          143
        ],
        "K1": [
          0.11,
          191
        ],
        "O1": [
          0.08,
          173
        ]
      }
    },
    {
      "name": "Pimentel",
      "region": "Lambayeque",
      "lat": -6.8,
      "lon": -79.9,
      "H": {
        "M2": [
          0.44,
          122
        ],
        "S2": [
          0.19,
          150
        ],
        "K1": [
          0.13,
          198
        ],
        "O1": [
          0.1,
          180
        ]
      }
    },
    {
      "name": "Salaverry",
      "region": "La Libertad",
      "lat": -8.2,
      "lon": -79,
      "H": {
        "M2": [
          0.46,
          125
        ],
        "S2": [
          0.2,
          153
        ],
        "K1": [
          0.13,
          200
        ],
        "O1": [
          0.1,
          182
        ]
      }
    },
    {
      "name": "Huanchaco",
      "region": "La Libertad",
      "lat": -8.1,
      "lon": -79.1,
      "H": {
        "M2": [
          0.45,
          124
        ],
        "S2": [
          0.19,
          152
        ],
        "K1": [
          0.13,
          199
        ],
        "O1": [
          0.1,
          181
        ]
      }
    },
    {
      "name": "Chimbote",
      "region": "Áncash",
      "lat": -9.1,
      "lon": -78.6,
      "H": {
        "M2": [
          0.5,
          128
        ],
        "S2": [
          0.22,
          156
        ],
        "K1": [
          0.14,
          203
        ],
        "O1": [
          0.11,
          185
        ]
      }
    },
    {
      "name": "Huarmey",
      "region": "Áncash",
      "lat": -10.1,
      "lon": -78.2,
      "H": {
        "M2": [
          0.52,
          130
        ],
        "S2": [
          0.23,
          158
        ],
        "K1": [
          0.14,
          205
        ],
        "O1": [
          0.11,
          187
        ]
      }
    },
    {
      "name": "Huacho",
      "region": "Lima",
      "lat": -11.1,
      "lon": -77.6,
      "H": {
        "M2": [
          0.55,
          133
        ],
        "S2": [
          0.24,
          161
        ],
        "K1": [
          0.15,
          208
        ],
        "O1": [
          0.12,
          190
        ]
      }
    },
    {
      "name": "Callao",
      "region": "Callao",
      "lat": -12.05,
      "lon": -77.2,
      "H": {
        "M2": [
          0.58,
          136
        ],
        "S2": [
          0.26,
          164
        ],
        "K1": [
          0.15,
          210
        ],
        "O1": [
          0.12,
          192
        ]
      }
    },
    {
      "name": "Lima / Miraflores",
      "region": "Lima",
      "lat": -12.15,
      "lon": -77.05,
      "H": {
        "M2": [
          0.58,
          136
        ],
        "S2": [
          0.26,
          164
        ],
        "K1": [
          0.15,
          210
        ],
        "O1": [
          0.12,
          192
        ]
      }
    },
    {
      "name": "Punta Hermosa",
      "region": "Lima",
      "lat": -12.35,
      "lon": -76.85,
      "H": {
        "M2": [
          0.59,
          137
        ],
        "S2": [
          0.26,
          165
        ],
        "K1": [
          0.15,
          211
        ],
        "O1": [
          0.12,
          193
        ]
      }
    },
    {
      "name": "Pisco",
      "region": "Ica",
      "lat": -13.7,
      "lon": -76.2,
      "H": {
        "M2": [
          0.62,
          140
        ],
        "S2": [
          0.28,
          168
        ],
        "K1": [
          0.16,
          214
        ],
        "O1": [
          0.13,
          196
        ]
      }
    },
    {
      "name": "Paracas",
      "region": "Ica",
      "lat": -13.8,
      "lon": -76.3,
      "H": {
        "M2": [
          0.62,
          140
        ],
        "S2": [
          0.28,
          168
        ],
        "K1": [
          0.16,
          214
        ],
        "O1": [
          0.13,
          196
        ]
      }
    },
    {
      "name": "Camaná",
      "region": "Arequipa",
      "lat": -16.6,
      "lon": -72.7,
      "H": {
        "M2": [
          0.68,
          146
        ],
        "S2": [
          0.3,
          174
        ],
        "K1": [
          0.17,
          220
        ],
        "O1": [
          0.14,
          202
        ]
      }
    },
    {
      "name": "Mollendo",
      "region": "Arequipa",
      "lat": -17.05,
      "lon": -72.05,
      "H": {
        "M2": [
          0.7,
          148
        ],
        "S2": [
          0.31,
          176
        ],
        "K1": [
          0.17,
          222
        ],
        "O1": [
          0.14,
          204
        ]
      }
    },
    {
      "name": "Matarani",
      "region": "Arequipa",
      "lat": -17,
      "lon": -72.15,
      "H": {
        "M2": [
          0.7,
          148
        ],
        "S2": [
          0.31,
          176
        ],
        "K1": [
          0.17,
          222
        ],
        "O1": [
          0.14,
          204
        ]
      }
    },
    {
      "name": "Ilo",
      "region": "Moquegua",
      "lat": -17.6,
      "lon": -71.3,
      "H": {
        "M2": [
          0.72,
          150
        ],
        "S2": [
          0.32,
          178
        ],
        "K1": [
          0.18,
          224
        ],
        "O1": [
          0.14,
          206
        ]
      }
    },
    {
      "name": "Tacna - Vila Vila",
      "region": "Tacna",
      "lat": -18.1,
      "lon": -70.7,
      "H": {
        "M2": [
          0.74,
          152
        ],
        "S2": [
          0.33,
          180
        ],
        "K1": [
          0.18,
          226
        ],
        "O1": [
          0.15,
          208
        ]
      }
    }
  ],
  "river": [
    {
      "name": "Amazonas - Iquitos",
      "region": "Loreto",
      "lat": -3.7,
      "lon": -73.3,
      "river": true,
      "peak": "Nov-Mar",
      "low": "Jun-Sep",
      "note": "Amplitud anual: ~10m. Creciente máxima en marzo."
    },
    {
      "name": "Ucayali - Pucallpa",
      "region": "Ucayali",
      "lat": -8.4,
      "lon": -74.6,
      "river": true,
      "peak": "Dic-Mar",
      "low": "Jul-Sep",
      "note": "Amplitud anual: ~8m. Vaciante mínima en agosto."
    },
    {
      "name": "Marañón - Borja",
      "region": "Amazonas",
      "lat": -4.5,
      "lon": -77.6,
      "river": true,
      "peak": "Ene-Abr",
      "low": "Jul-Oct",
      "note": "Confluye con el Ucayali formando el Amazonas."
    },
    {
      "name": "Huallaga - Yurimaguas",
      "region": "Loreto",
      "lat": -5.9,
      "lon": -76.1,
      "river": true,
      "peak": "Feb-Abr",
      "low": "Jul-Sep",
      "note": "Amplitud: ~6m. Afluente principal del Marañón."
    },
    {
      "name": "Napo - Mazán",
      "region": "Loreto",
      "lat": -3.5,
      "lon": -73.1,
      "river": true,
      "peak": "Mar-May",
      "low": "Sep-Nov",
      "note": "Nace en Ecuador. Desemboca en el Amazonas."
    },
    {
      "name": "Madre de Dios - Pto. Maldonado",
      "region": "Madre de Dios",
      "lat": -12.6,
      "lon": -69.2,
      "river": true,
      "peak": "Nov-Mar",
      "low": "Jun-Sep",
      "note": "Amplitud: ~7m. Creciente en verano austral."
    },
    {
      "name": "Urubamba - Quillabamba",
      "region": "Cusco",
      "lat": -12.9,
      "lon": -72.7,
      "river": true,
      "peak": "Dic-Mar",
      "low": "Jul-Sep",
      "note": "Origen del río Ucayali. Fluye por el Valle Sagrado."
    },
    {
      "name": "Putumayo - El Estrecho",
      "region": "Loreto",
      "lat": -2.5,
      "lon": -73.7,
      "river": true,
      "peak": "Abr-Jun",
      "low": "Sep-Nov",
      "note": "Río fronterizo con Colombia."
    },
    {
      "name": "Lago Titicaca - Puno",
      "region": "Puno",
      "lat": -15.8,
      "lon": -70,
      "river": true,
      "peak": "Feb-Mar",
      "low": "Nov-Dic",
      "note": "Lago navegable más alto del mundo. Variación anual: ~1m."
    }
  ]
};
