export interface ReferenceShade {
  shade: string;
  baseFamily: string;
  hex: string;
  rgb: [number, number, number];
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function entry(shade: string, baseFamily: string, hex: string): ReferenceShade {
  return { shade, baseFamily, hex: hex.toUpperCase(), rgb: hexToRgbTuple(hex) };
}

// Offline two-tier color dictionary tuned for everyday objects (clothing, wires, LEDs, produce, paint).
// Avoids obscure poetic names in favor of recognizable everyday shade names paired with clear base families.
export const COLOR_DICTIONARY: ReferenceShade[] = [
  // Whites & Creams
  entry('Pure White', 'White', '#FFFFFF'),
  entry('Soft White', 'White', '#F5F5F3'),
  entry('Warm White', 'White', '#F8F4EC'),
  entry('Cool White', 'White', '#F0F4F8'),
  entry('Ivory', 'Off-White', '#FFFFF0'),
  entry('Cream', 'Off-White', '#FFF8DC'),
  entry('Eggshell', 'Off-White', '#F0EAD6'),
  entry('Linen', 'Off-White', '#EDE6D6'),

  // Grays & Blacks
  entry('Light Gray', 'Light Gray', '#D4D4D8'),
  entry('Silver Gray', 'Light Gray', '#C0C2C9'),
  entry('Warm Light Gray', 'Light Gray', '#CEC9C2'),
  entry('Cool Light Gray', 'Light Gray', '#CBD5E1'),
  entry('Medium Gray', 'Gray', '#8E8E93'),
  entry('Neutral Gray', 'Gray', '#808080'),
  entry('Warm Gray', 'Gray', '#8A837C'),
  entry('Slate Gray', 'Gray', '#64748B'),
  entry('Steel Gray', 'Gray', '#71797E'),
  entry('Ash Gray', 'Gray', '#9E9E9E'),
  entry('Dark Gray', 'Dark Gray', '#4A4A4F'),
  entry('Charcoal', 'Dark Gray', '#33363B'),
  entry('Graphite', 'Dark Gray', '#27292D'),
  entry('Jet Black', 'Black', '#121214'),
  entry('True Black', 'Black', '#000000'),

  // Reds
  entry('True Red', 'Red', '#DC2626'),
  entry('Bright Red', 'Bright Red', '#EF233C'),
  entry('Signal Red', 'Bright Red', '#FF1E1E'),
  entry('Scarlet', 'Bright Red', '#E62E00'),
  entry('Tomato Red', 'Red', '#E04735'),
  entry('Apple Red', 'Red', '#C82333'),
  entry('Cherry Red', 'Red', '#B91C1C'),
  entry('Crimson', 'Red', '#A41623'),
  entry('Brick Red', 'Dark Red', '#8F2D24'),
  entry('Barn Red', 'Dark Red', '#7C1D1D'),
  entry('Burgundy', 'Dark Red', '#6E1423'),
  entry('Maroon', 'Dark Red', '#58111A'),
  entry('Wine Red', 'Dark Red', '#4A121B'),
  entry('Muted Red', 'Red', '#B85450'),
  entry('Rosewood', 'Dark Red', '#652A2A'),

  // Pinks
  entry('Pale Pink', 'Light Pink', '#FADADD'),
  entry('Blush Pink', 'Light Pink', '#F4C2C2'),
  entry('Baby Pink', 'Light Pink', '#F7B2C4'),
  entry('Soft Pink', 'Light Pink', '#EDA1B2'),
  entry('Rose Pink', 'Pink', '#E56B8C'),
  entry('Carnations Pink', 'Pink', '#F472B6'),
  entry('Coral Pink', 'Pink', '#F27D72'),
  entry('Salmon', 'Pink', '#FA8072'),
  entry('Dusty Pink', 'Pink', '#C48B93'),
  entry('Dusty Rose', 'Pink', '#AC6B75'),
  entry('Hot Pink', 'Bright Pink', '#EC268F'),
  entry('Magenta', 'Bright Pink', '#D91B7A'),
  entry('Fuchsia', 'Bright Pink', '#C026A3'),
  entry('Raspberry', 'Dark Pink', '#A61C55'),
  entry('Berry Pink', 'Dark Pink', '#881337'),

  // Oranges
  entry('Light Peach', 'Light Orange', '#FFDAB9'),
  entry('Peach', 'Light Orange', '#FFCBA4'),
  entry('Apricot', 'Light Orange', '#FBCEB1'),
  entry('Melon', 'Light Orange', '#FDB893'),
  entry('Coral', 'Orange', '#FF7F50'),
  entry('Bright Orange', 'Bright Orange', '#FF6700'),
  entry('Safety Orange', 'Bright Orange', '#FF5900'),
  entry('Tangerine', 'Orange', '#F28500'),
  entry('True Orange', 'Orange', '#EA580C'),
  entry('Pumpkin Orange', 'Orange', '#D9621F'),
  entry('Amber Orange', 'Orange', '#E67E22'),
  entry('Terracotta', 'Dark Orange', '#C65D3B'),
  entry('Burnt Orange', 'Dark Orange', '#B54816'),
  entry('Rust', 'Dark Orange', '#9E3B18'),
  entry('Copper', 'Dark Orange', '#B8653B'),

  // Browns, Tans & Beiges
  entry('Beige', 'Beige / Tan', '#E5D8C0'),
  entry('Sand', 'Beige / Tan', '#D8C7A8'),
  entry('Oatmeal', 'Beige / Tan', '#CFC2AE'),
  entry('Khaki', 'Beige / Tan', '#C3B091'),
  entry('Warm Tan', 'Beige / Tan', '#C99E6E'),
  entry('Camel', 'Beige / Tan', '#BC9262'),
  entry('Taupe', 'Brown', '#8B7D70'),
  entry('Light Brown', 'Light Brown', '#A67B5B'),
  entry('Caramel', 'Light Brown', '#AF6E37'),
  entry('Cinnamon', 'Brown', '#9A572D'),
  entry('Chestnut', 'Brown', '#824027'),
  entry('Medium Brown', 'Brown', '#734A2C'),
  entry('Saddle Brown', 'Brown', '#7B3F11'),
  entry('Walnut Brown', 'Dark Brown', '#5C3A21'),
  entry('Chocolate Brown', 'Dark Brown', '#4A2C18'),
  entry('Coffee Brown', 'Dark Brown', '#3B2314'),
  entry('Espresso', 'Dark Brown', '#2A1A12'),

  // Yellows
  entry('Pale Yellow', 'Light Yellow', '#FEF9C3'),
  entry('Butter Yellow', 'Light Yellow', '#FCEEA7'),
  entry('Lemon Cream', 'Light Yellow', '#F9E784'),
  entry('Lemon Yellow', 'Bright Yellow', '#FDE018'),
  entry('Canary Yellow', 'Bright Yellow', '#FFEF00'),
  entry('True Yellow', 'Yellow', '#EAB308'),
  entry('Sunflower Yellow', 'Yellow', '#E5A910'),
  entry('Golden Yellow', 'Yellow', '#D99B00'),
  entry('Amber Yellow', 'Yellow', '#FFBF00'),
  entry('Honey Gold', 'Yellow', '#C98A1C'),
  entry('Mustard Yellow', 'Dark Yellow', '#B88914'),
  entry('Ochre', 'Dark Yellow', '#A6781E'),
  entry('Olive Gold', 'Dark Yellow', '#8D7B24'),

  // Greens
  entry('Pale Mint', 'Light Green', '#D8F3DC'),
  entry('Mint Green', 'Light Green', '#98E2B4'),
  entry('Pistachio', 'Light Green', '#A8D59D'),
  entry('Seafoam Green', 'Light Green', '#8FD3BD'),
  entry('Lime Green', 'Bright Green', '#65A30D'),
  entry('Neon Lime', 'Bright Green', '#84CC16'),
  entry('Chartreuse', 'Bright Green', '#A3D929'),
  entry('Yellow-Green', 'Bright Green', '#8DB600'),
  entry('Indicator Green', 'Bright Green', '#22C55E'),
  entry('Spring Green', 'Green', '#2EA44F'),
  entry('Grass Green', 'Green', '#3A8E3D'),
  entry('Kelly Green', 'Green', '#1F8A3B'),
  entry('Emerald Green', 'Green', '#059669'),
  entry('Jade Green', 'Green', '#1A7F64'),
  entry('Sage Green', 'Green', '#849B82'),
  entry('Moss Green', 'Green', '#697D50'),
  entry('Olive Green', 'Dark Green', '#5C662B'),
  entry('Army Green', 'Dark Green', '#4B5320'),
  entry('Forest Green', 'Dark Green', '#1E5631'),
  entry('Hunter Green', 'Dark Green', '#1D4228'),
  entry('Pine Green', 'Dark Green', '#134E3A'),
  entry('Dark Olive', 'Dark Green', '#363D1F'),

  // Teals & Cyans
  entry('Ice Cyan', 'Light Teal', '#CFFAFE'),
  entry('Light Aqua', 'Light Teal', '#99EAF2'),
  entry('Turquoise', 'Teal', '#2AC2B8'),
  entry('Aqua', 'Teal', '#06B6D4'),
  entry('Cyan', 'Teal', '#00A8CC'),
  entry('Robin Egg Blue', 'Teal', '#38B2AC'),
  entry('True Teal', 'Teal', '#0D9488'),
  entry('Muted Teal', 'Teal', '#4B8388'),
  entry('Deep Teal', 'Dark Teal', '#0F5E63'),
  entry('Dark Cyan', 'Dark Teal', '#134E5E'),

  // Blues
  entry('Ice Blue', 'Light Blue', '#DBEAFE'),
  entry('Baby Blue', 'Light Blue', '#A7C7E7'),
  entry('Powder Blue', 'Light Blue', '#9BB7D4'),
  entry('Sky Blue', 'Light Blue', '#60A5FA'),
  entry('Cornflower Blue', 'Blue', '#4F86F7'),
  entry('Bright Blue', 'Bright Blue', '#2563EB'),
  entry('Azure Blue', 'Bright Blue', '#007FFF'),
  entry('Royal Blue', 'Blue', '#1D4ED8'),
  entry('True Blue', 'Blue', '#1E5AA8'),
  entry('Cobalt Blue', 'Blue', '#1346A2'),
  entry('Steel Blue', 'Blue', '#4682B4'),
  entry('Denim Blue', 'Blue', '#3B5C85'),
  entry('Dusty Blue', 'Blue', '#66829E'),
  entry('Slate Blue', 'Dark Blue', '#3D4F6D'),
  entry('Navy Blue', 'Dark Blue', '#1B2E59'),
  entry('Dark Navy', 'Dark Blue', '#101D3B'),
  entry('Midnight Blue', 'Dark Blue', '#0F172A'),

  // Purples & Violets
  entry('Pale Lavender', 'Light Purple', '#EDE9FE'),
  entry('Lavender', 'Light Purple', '#C4B5FD'),
  entry('Lilac', 'Light Purple', '#C8A2C8'),
  entry('Periwinkle', 'Light Purple', '#9499E8'),
  entry('Mauve', 'Purple', '#A67F9E'),
  entry('Orchid', 'Purple', '#B565C9'),
  entry('Amethyst', 'Purple', '#8B5CF6'),
  entry('True Purple', 'Purple', '#7C3AED'),
  entry('Violet', 'Purple', '#6D28D9'),
  entry('Indigo', 'Dark Purple', '#4338CA'),
  entry('Royal Purple', 'Dark Purple', '#581C87'),
  entry('Plum', 'Dark Purple', '#672958'),
  entry('Eggplant', 'Dark Purple', '#3D1C3A'),
];
