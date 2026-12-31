// Íconos originales de los ítems de crafting, recortados de las capturas del juego
// (Regnum/Crafting/Materiales y mejoras, 2026-12-11). Archivos en public/crafteo/iconos.

import { norm } from './materials';

const SLUGS: Record<string, string> = {
  "Jabón de savia de árbol": "jabon-de-savia-de-arbol",
  "Savia de árbol": "savia-de-arbol",
  "Lingote de bronce": "lingote-de-bronce",
  "Mineral de cobre y casiterita": "mineral-de-cobre-y-casiterita",
  "Palo de hueso": "palo-de-hueso",
  "Bolsa de huesos": "bolsa-de-huesos",
  "Lingote de cobre": "lingote-de-cobre",
  "Mineral de cobre": "mineral-de-cobre",
  "Palo de hueso duro": "palo-de-hueso-duro",
  "Mineral de carbón": "mineral-de-carbon",
  "Lingote de plata": "lingote-de-plata",
  "Mineral de plata": "mineral-de-plata",
  "Tablón de madera blanda": "tablon-de-madera-blanda",
  "Tronco de pino": "tronco-de-pino",
  "Lingote de hierro": "lingote-de-hierro",
  "Mineral de hierro": "mineral-de-hierro",
  "Tablón de madera fina": "tablon-de-madera-fina",
  "Tronco de nogal": "tronco-de-nogal",
  "Lingote de acero": "lingote-de-acero",
  "Tela fina de algodón": "tela-fina-de-algodon",
  "Líber de lino": "liber-de-lino",
  "Cápsulas de algodón": "capsulas-de-algodon",
  "Tablón de madera endurecida": "tablon-de-madera-endurecida",
  "Encantamiento menor": "encantamiento-menor",
  "Esencia de enemigo": "esencia-de-enemigo",
  "Encantamiento": "encantamiento",
  "Huesos de enemigo": "huesos-de-enemigo",
  "Lingote de acero fino": "lingote-de-acero-fino",
  "Carbón": "carbon",
  "Tela de tejido etéreo": "tela-de-tejido-etereo",
  "Tablón de madera endurecida fina": "tablon-de-madera-endurecida-fina",
  "Encantamiento mayor": "encantamiento-mayor",
  "Aliento de alma antigua": "aliento-de-alma-antigua",
  "Tablón de madera reforzada": "tablon-de-madera-reforzada",
  "Resina": "resina",
  "Lingote de titanio": "lingote-de-titanio",
  "Mineral de titanio": "mineral-de-titanio",
  "Tela de seda real": "tela-de-seda-real",
  "Capullo de seda": "capullo-de-seda",
  "Lingote de aleación de acero": "lingote-de-aleacion-de-acero",
  "Xymerald": "xymerald",
  "Mineral de xymerald": "mineral-de-xymerald",
  // Ítems de crafteo (recorte del tooltip, 2026-12-29)
  "Artefacto de Transmutación": "artefacto-de-transmutacion",
  // Botín de los superjefes (recortes de 19 px de las recetas de sus armaduras, 2026-12-22)
  "Esencia pútrida de Thorkul": "esencia-putrida-de-thorkul",
  "Punta de púa de Thorkul": "punta-de-pua-de-thorkul",
  "Músculo de corazón de Thorkul": "musculo-de-corazon-de-thorkul",
  "Piel gruesa de Thorkul": "piel-gruesa-de-thorkul",
  "Colmillo afilado de Thorkul": "colmillo-afilado-de-thorkul",
  "Esencia hirviente de Daen Rha": "esencia-hirviente-de-daen-rha",
  "Antiguos tejidos de Daen Rha": "antiguos-tejidos-de-daen-rha",
  "Runa de invocación de Daen Rha": "runa-de-invocacion-de-daen-rha",
  "Fragmento de escudo de Daen Rha": "fragmento-de-escudo-de-daen-rha",
  "Faja ritualística de Daen Rha": "faja-ritualistica-de-daen-rha",
  "Esencia mágica de Evendim": "esencia-magica-de-evendim",
  "Harapos inscritos de Evendim": "harapos-inscritos-de-evendim",
  "Gema antigua de Evendim": "gema-antigua-de-evendim",
  "Fragmento de armadura de Evendim": "fragmento-de-armadura-de-evendim",
  "Hueso espectral de Evendim": "hueso-espectral-de-evendim",
  // Materiales de las joyas (2026-12-31)
  "Emblema de Torneo 2026": "emblema-de-torneo-2026",
  "Carbón etéreo": "carbon-etereo",
  "Magnanita": "magnanita",
  "Cuerno de Momo": "cuerno-de-momo",
  "Tela de Momo": "tela-de-momo",
  "Pelo de Momo": "pelo-de-momo",
  "Alma de Momo": "alma-de-momo",
  "Lingote de aleación especial": "lingote-de-aleacion-especial",
  "Esencia Nigromántica": "esencia-nigromantica",
  "Piel de Dragón Zombi": "piel-de-dragon-zombi",
  "Corazón de Aquantis Soberano": "corazon-de-aquantis-soberano",
  "Ojo de Aquantis Soberano": "ojo-de-aquantis-soberano",
};

const BY_NORM = new Map(Object.entries(SLUGS).map(([k, v]) => [norm(k), v]));

/** Ruta del ícono de un ítem por su nombre (sin importar tildes ni mayúsculas), o undefined */
export function itemIcon(name: string): string | undefined {
  const s = BY_NORM.get(norm(name));
  return s ? '/crafteo/iconos/' + s + '.webp' : undefined;
}
