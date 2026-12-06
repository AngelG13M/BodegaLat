import type { Tipo } from "@/types";

/** Listas iniciales que se cargan la primera vez que se abre la app. */
export const PRODUCTOS_INICIALES: Record<Tipo, string[]> = {
  frasco_original: [
    "5HTP", "A - B", "ASTHAX", "ASTHAXADERM", "BIOERECT", "BIOFLOR NAC", "BIOURO", "BRAIN",
    "COLLAGE", "DERM", "DIABEN", "DIGEST", "DOLYS", "FIT", "GABA", "GER", "GROW", "INULINA",
    "KETON", "KIDS", "L-B-A", "LEE", "L-H-P", "LONGEVITY", "L-P", "MEMORY", "NEUMO", "ODONT",
    "OFTALAC", "PLACENTY", "POWER", "SELENOBIOTIC", "SLEEP", "TEALAC", "TRANSFER",
    "TRB PROBIOTIC", "URO", "VARIZ", "VENUS", "VIT C", "VIT D3", "A-B ADVANCE",
  ],
  sachet_original: [
    "ASTAXANDERM", "CARDIO", "COLLAGE", "EE JR", "KIDS", "LACSAN", "LACTO REFLU",
    "LACTOREGENOL", "LEE AD", "LHP FORTE", "NAC 100", "NAC 1200", "NAC 200", "NAC 600", "NEO",
    "REUTERI BABY", "TEALAC",
  ],
  frasco_muestra: [
    "M5HTP", "MA-B", "MASTHAX", "MASTHAXANDERM", "MBIOERECT", "MBIOURO", "MBRAIN BIOFLOR",
    "MCOLLAGE", "MDERM", "MDIABEN", "MDIGEST", "MDOLYS", "MFITBIOFLOR", "MGABA", "MGER", "MGROW",
    "MINULINA", "MKETON", "MKIDS", "MLACTO TRANSFER", "ML-B-A", "MLEE", "ML-H-P", "MLONGEVITY",
    "ML-P", "MMEMORY LACT", "MNEUMO", "MODONT", "MOFTALAC", "MPLACENTYS", "MPOWER",
    "MSELENOBIOTIC", "MSLEEP", "MTEALAC", "MTRB", "MURO", "MVACULACTYS", "MVARIZ", "MVENUS",
    "MVIT C", "MVIT D3",
  ],
  sachet_muestra: [
    "ASTAXANDERM", "CARDIO", "COLLAGE", "EE JR", "KIDS", "LACSAN", "LACTO REFLU",
    "LACTOREGENOL", "LEE AD", "LHP FORTE", "NAC 100", "NAC 1200", "NAC 200", "NAC 600", "NEO",
    "REUTERI BABY", "TEALAC",
  ],
};
