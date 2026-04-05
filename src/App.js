import { useState, useEffect, useRef } from "react";

const GOLD = "#C9A84C";
const DARK = "#0D0D0D";
const CARD = "#161616";
const CARD2 = "#1E1E1E";
const BORDER = "#2A2A2A";

const HAIR_TYPES = ["1A","1B","1C","2A","2B","2C","3A","3B","3C"];
const FACE_SHAPES = ["Oval","Round","Square","Heart","Diamond"];

const WEEKLY_TASKS = {
  "1A": ["Shampoo & Style","Dry Shampoo Refresh","Clarify & Condition","Water Refresh","Shampoo & Style","Clarify & Deep Treat","Rest Day"],
  "1B": ["Shampoo & Style","Water Refresh","Shampoo & Condition","Light Refresh","Shampoo or Refresh","Clarify","Rest Day"],
  "1C": ["Shampoo & Style","Water Reshape","Shampoo & Style","Dry Refresh","Shampoo if Needed","Deep Conditioning","Rest & Assess"],
  "2A": ["Sulphate-Free Wash & Define","Scrunch Refresh","Wash & Deep Treat","Water Scrunch","Wash & Define","Moisture Treatment","Rest Day"],
  "2B": ["Sulphate-Free Wash & Curl Cream","Argan Refresh","Wash or Assess","Water Scrunch","Wash & Style","Deep Conditioning","Rest Day"],
  "2C": ["Sulphate-Free Wash & Cream Define","Scrunch Refresh","Wash & Cream","Leave-In Refresh","Wash & Define","Deep Treatment","Rest & Note"],
  "3A": ["Sulphate-Free Wash & Define","Curl Cream Refresh","Wash or Co-Wash","Satin Pillow Night","Wash & Define","End Moisture","Rest & Assess"],
  "3B": ["Co-Wash & LOC Method","LOC Refresh","Co-Wash & Deep Treat","Water Scrunch","Co-Wash & LOC","Clarify if Due","Rest & Assess"],
  "3C": ["Co-Wash & LOC Heavy","Night Protection","Co-Wash & Deep Mask","Water Scrunch","Co-Wash & LOC Full","Scalp Care","Rest & Breakage Check"],
};

const PHOTO_DAYS = [1, 7, 14, 30];

// ── HAIRSTYLE DATABASE ────────────────────────────────────────────────────────
// Keyed by faceShape, each entry is an array of style objects
// Each style has: name, desc, barberScript, products, tags (hair types it suits)
const HAIRSTYLE_DB = {
  Oval: [
    {
      name: "Textured Quiff",
      emoji: "✦",
      desc: "Volume on top swept back with natural movement. One of the most versatile cuts for any occasion.",
      barberScript: "I want a textured quiff — longer on top with texture through it, tapered sides faded to a 2 guard. Keep the fringe long enough to sweep back.",
      products: ["Matte clay (medium hold)", "Sea salt spray for texture"],
      tags: ["1B","1C","2A","2B"],
      searchQuery: "textured quiff hairstyle men",
    },
    {
      name: "Undercut + Slick Back",
      emoji: "✦",
      desc: "Shaved or very short sides with longer top swept straight back. Clean, sharp, confident.",
      barberScript: "I want an undercut — disconnected, skin fade on the sides, keep plenty of length on top so I can slick it back. Taper the neckline.",
      products: ["High-shine pomade", "Light holding spray to lock it"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "undercut slick back hairstyle men",
    },
    {
      name: "French Crop",
      emoji: "✦",
      desc: "Short textured top with a horizontal fringe sitting just above the eyebrows. Low maintenance, always looks intentional.",
      barberScript: "I want a French crop — textured top with the fringe cut straight across just above my brows. Fade the sides to a 2 guard, skin fade at the bottom.",
      products: ["Matte clay for texture", "Light pomade for fringe control"],
      tags: ["1A","1B","1C","2A","2B"],
      searchQuery: "French crop haircut men",
    },
    {
      name: "Buzz Cut",
      emoji: "✦",
      desc: "Uniform short length all over. The purest, most effortless cut. Works especially well with strong bone structure.",
      barberScript: "I want a buzz cut — number 3 on top, number 2 on the sides, number 1 faded at the bottom. Taper the neckline, don't block it.",
      products: ["Scalp moisturiser", "Light SPF for exposed scalp"],
      tags: ["1A","1B","1C"],
      searchQuery: "buzz cut hairstyle men",
    },
    {
      name: "Side Part",
      emoji: "✦",
      desc: "Classic, timeless. A clean parted look that works from casual to formal. Always looks groomed.",
      barberScript: "I want a classic side part — longer on top, taper the sides, fade to a 2 guard. I'll part it naturally to the left/right.",
      products: ["Medium-hold pomade", "Fine-tooth comb to set the part"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "side part hairstyle men classic",
    },
    {
      name: "Medium Length with Layers",
      emoji: "✦",
      desc: "Hits between the ear and shoulder. Layers add movement and prevent bulkiness. Works with natural texture.",
      barberScript: "I want medium-length hair with layers cut into it for movement. Keep the length around the jaw, point-cut the ends — don't blunt-cut.",
      products: ["Light cream for definition", "Argan oil for ends"],
      tags: ["2A","2B","2C","3A"],
      searchQuery: "medium length layered hair men",
    },
    {
      name: "Curtain Fringe",
      emoji: "✦",
      desc: "Centre-parted fringe that falls on either side of the face. Soft, modern, extremely popular right now.",
      barberScript: "I want curtains — centre part, longer fringe falling on both sides of my face. Keep the sides soft, not faded too high.",
      products: ["Light hold cream", "Round brush blow-dry for the parted shape"],
      tags: ["1B","1C","2A","2B","2C"],
      searchQuery: "curtain fringe hairstyle men",
    },
    {
      name: "Pompadour",
      emoji: "✦",
      desc: "Height and volume at the front, swept upward and back. Dramatic, bold, and extremely well-structured.",
      barberScript: "I want a pompadour — volume and height at the front, fade on the sides to a 1 guard. Keep the top long enough to build the height.",
      products: ["Strong-hold pomade", "Blow-dryer with a comb for volume"],
      tags: ["1B","1C","2A"],
      searchQuery: "pompadour hairstyle men",
    },
    {
      name: "Faux Hawk",
      emoji: "✦",
      desc: "Shorter sides with height through the centre. Less extreme than a mohawk — wearable and edgy at the same time.",
      barberScript: "I want a faux hawk — fade the sides to a 2, keep length in the centre and style it up and slightly forward. No mohawk — just height through the middle.",
      products: ["Strong matte clay for hold", "Light hair spray to lock height"],
      tags: ["1B","1C","2A","2B"],
      searchQuery: "faux hawk hairstyle men",
    },
    {
      name: "Disconnected Undercut",
      emoji: "✦",
      desc: "Hard contrast between very short shaved sides and long textured top with no blended fade between them.",
      barberScript: "I want a disconnected undercut — skin fade on the sides with a hard line, no blending into the top. Keep the top long and textured.",
      products: ["Sea salt spray for top texture", "No product on the sides"],
      tags: ["1B","1C","2A","2B"],
      searchQuery: "disconnected undercut hairstyle men",
    },
  ],

  Round: [
    {
      name: "High Fade + Textured Top",
      emoji: "✦",
      desc: "Tight fade high on the sides with messy, upward texture on top. Adds height and creates the illusion of a longer face.",
      barberScript: "I want a high fade — start the fade high up the sides, skin at the bottom, and keep the top long enough to push up with texture. I have a round face so I need the height.",
      products: ["Matte clay pushed upward", "Light spray to lock the height"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "high fade textured top haircut men round face",
    },
    {
      name: "Pompadour",
      emoji: "✦",
      desc: "Big upward volume at the front with tight sides. The added height counteracts the width of a round face perfectly.",
      barberScript: "I want a pompadour — high sides faded to a 1, keep plenty of length on top so I can blow it up and back for volume. Round face so I need the height.",
      products: ["Strong-hold pomade", "Blow-dryer comb for volume build"],
      tags: ["1B","1C","2A"],
      searchQuery: "pompadour haircut men round face",
    },
    {
      name: "Angular Fringe",
      emoji: "✦",
      desc: "A fringe cut at an angle rather than straight across. Breaks the softness of a round face with diagonal lines.",
      barberScript: "I want an angular fringe — cut it on an angle so it goes longer on one side. Fade the sides. The angle should break the roundness of my face.",
      products: ["Light pomade to direct the fringe angle", "Sea salt spray"],
      tags: ["1A","1B","1C","2A","2B"],
      searchQuery: "angular fringe haircut men",
    },
    {
      name: "Faux Hawk",
      emoji: "✦",
      desc: "Central ridge of height from front to back. Pulls the eye vertically up the face — exactly what a round face needs.",
      barberScript: "I want a faux hawk — high fade on the sides, keep height in the centre strip, styled upward. I have a round face so vertical height is the goal.",
      products: ["Strong clay for hold", "Hair spray for all-day height"],
      tags: ["1B","1C","2A","2B"],
      searchQuery: "faux hawk haircut men",
    },
    {
      name: "Disconnected Undercut",
      emoji: "✦",
      desc: "The contrast of very short sides against a long textured top creates vertical lines that slim the face.",
      barberScript: "I want a disconnected undercut — hard line, no blending, skin on the sides. Long textured top I can style upward.",
      products: ["Sea salt spray", "Medium-hold matte clay"],
      tags: ["1B","1C","2A","2B"],
      searchQuery: "disconnected undercut men round face",
    },
    {
      name: "Quiff with High Fade",
      emoji: "✦",
      desc: "The quiff's upward sweep at the front combined with a high fade makes a round face appear noticeably longer.",
      barberScript: "I want a quiff with a high fade — fade starts high, skin at the bottom, top long enough to blow forward and up for a quiff shape.",
      products: ["Pomade or clay blown forward and upward", "Light hairspray"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "quiff high fade haircut men",
    },
    {
      name: "Ivy League Cut",
      emoji: "✦",
      desc: "Clean, preppy short cut with a side part and slight taper. The structured shape adds definition to a soft face.",
      barberScript: "I want an Ivy League cut — classic side part, taper the sides, keep the top short but long enough to part and comb neatly.",
      products: ["Light pomade", "Fine comb for clean part"],
      tags: ["1A","1B","1C"],
      searchQuery: "Ivy League haircut men",
    },
    {
      name: "Messy Crop with Fringe",
      emoji: "✦",
      desc: "Short crop with choppy texture sitting forward. Works well when styled to fall slightly off-centre.",
      barberScript: "I want a messy crop — textured on top, fringe sitting forward, fade the sides. Cut it choppy at the ends not blunt.",
      products: ["Matte clay scrunched through damp hair", "Sea salt spray"],
      tags: ["1A","1B","1C","2A","2B"],
      searchQuery: "messy crop fringe haircut men",
    },
    {
      name: "Short Textured Fringe",
      emoji: "✦",
      desc: "Close-cut top with a short textured fringe falling forward. Structured without adding width.",
      barberScript: "Short on top with a textured fringe forward — not too long, just enough to sit above my eyebrows with texture. Fade the sides to a 2.",
      products: ["Matte clay", "Blow-dryer forward for the fringe"],
      tags: ["1A","1B","2A"],
      searchQuery: "short textured fringe haircut men",
    },
    {
      name: "Side Swept Undercut",
      emoji: "✦",
      desc: "Long top swept strongly to one side over a faded undercut. The diagonal sweep adds length and breaks up softness.",
      barberScript: "I want a side swept undercut — longer top swept hard to one side, skin fade or very close on the other side. I have a round face so I need that diagonal movement.",
      products: ["Medium pomade", "Blow-dry in the sweep direction first"],
      tags: ["1B","1C","2A","2B"],
      searchQuery: "side swept undercut hairstyle men",
    },
  ],

  Square: [
    {
      name: "Textured Crop",
      emoji: "✦",
      desc: "Short textured top with choppy ends. The movement and softness counterbalances a sharp angular jaw.",
      barberScript: "I want a textured crop — point-cut the ends for movement, nothing blunt. Fade the sides softly, not a harsh high fade. I have a square jaw so keep everything soft.",
      products: ["Matte clay", "Sea salt spray for texture"],
      tags: ["1A","1B","1C","2A","2B"],
      searchQuery: "textured crop haircut men square face",
    },
    {
      name: "Side-Swept Quiff",
      emoji: "✦",
      desc: "Volume swept diagonally. The angled movement softens the straight edges of a square face.",
      barberScript: "I want a side-swept quiff — volume at the front swept diagonally, not straight up. Taper the sides softly. Square face so I need diagonal movement not vertical.",
      products: ["Medium pomade swept in direction", "Blow-dry the sweep shape first"],
      tags: ["1B","1C","2A"],
      searchQuery: "side swept quiff haircut men",
    },
    {
      name: "Messy Fringe",
      emoji: "✦",
      desc: "Dishevelled, undone fringe falling forward. The chaos of it contrasts with a rigid square structure perfectly.",
      barberScript: "I want a messy fringe — choppy, textured, falling forward and slightly to one side. Don't cut it too neat. Soft taper on the sides, nothing too clean.",
      products: ["Sea salt spray", "Small amount of matte clay scrunched in"],
      tags: ["1A","1B","1C","2A","2B"],
      searchQuery: "messy fringe haircut men",
    },
    {
      name: "Curtain Fringe",
      emoji: "✦",
      desc: "Parted centre fringe softly falling either side. The softness and centre part reduce the appearance of a wide jaw.",
      barberScript: "I want curtains — centre part, fringe falling on both sides softly. Soft taper on the sides, nothing faded too high. I have a square jaw so I need the softness.",
      products: ["Light hold cream", "Round brush to create the curtain shape"],
      tags: ["1B","1C","2A","2B","2C"],
      searchQuery: "curtain fringe men square jaw",
    },
    {
      name: "Medium Length with Layers",
      emoji: "✦",
      desc: "Longer hair with layered movement. The flow softens jaw angularity naturally.",
      barberScript: "I want medium length with layers — jaw length at most, point-cut the ends for movement and texture. No blunt cut. I need the movement to soften my jaw.",
      products: ["Light cream for definition", "Argan oil on ends for softness"],
      tags: ["2A","2B","2C","3A"],
      searchQuery: "medium length layered hair men square jaw",
    },
    {
      name: "Loose Waves Styled",
      emoji: "✦",
      desc: "Natural or enhanced waves left loose. The organic curves directly counterbalance sharp square angles.",
      barberScript: "I have wavy hair — I want to keep it medium length and let the wave work. Just take out bulk and point-cut the ends. No straightening, work with the wave.",
      products: ["Light curl cream on damp hair", "Diffuse or air-dry only"],
      tags: ["2A","2B","2C"],
      searchQuery: "loose waves medium length men",
    },
    {
      name: "Short Taper",
      emoji: "✦",
      desc: "Neat, close-cut sides that taper gradually — not a harsh fade. Keeps the jaw from looking even wider.",
      barberScript: "I want a short taper — gradual fade, not a harsh high skin fade. Keep the top medium length with some texture. Square face so avoid anything that makes my jaw look wider.",
      products: ["Light matte clay", "Comb for top direction"],
      tags: ["1A","1B","1C"],
      searchQuery: "short taper haircut men",
    },
    {
      name: "Slicked-Back Texture",
      emoji: "✦",
      desc: "Top swept loosely back but with visible texture throughout — not too slick. Softer than a full slick back.",
      barberScript: "I want a textured slick-back — not too polished, some texture showing through. Soft fade on the sides. I have a square face so not too tight or sharp on the sides.",
      products: ["Medium-hold pomade with matte finish", "Run through with fingers, not a comb"],
      tags: ["1B","1C","2A"],
      searchQuery: "textured slick back hair men",
    },
    {
      name: "French Crop with Texture",
      emoji: "✦",
      desc: "Short structured top with a textured fringe sitting forward. Controlled without being rigid.",
      barberScript: "I want a French crop — textured top, fringe just above the brow. Soft fade on the sides. Keep the ends choppy not blunt.",
      products: ["Matte clay", "Blow forward for fringe shape"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "French crop textured men",
    },
    {
      name: "Ivy League with Soft Taper",
      emoji: "✦",
      desc: "Clean side-parted short cut. The softness and structure balance the jaw without fighting it.",
      barberScript: "Ivy League — classic side part, soft taper on the sides, not a strong fade. Neat and clean but not harsh anywhere.",
      products: ["Light pomade", "Comb for the part"],
      tags: ["1A","1B","1C"],
      searchQuery: "Ivy League haircut men soft taper",
    },
  ],

  Heart: [
    {
      name: "Side Part",
      emoji: "✦",
      desc: "Classic parted look with volume that can be directed lower and wider. Adds visual width to the jaw area.",
      barberScript: "I want a classic side part — keep some length and width at the sides near my jawline. I have a heart-shaped face so I need to add width at the bottom not the top.",
      products: ["Light-medium pomade", "Comb to direct width downward"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "side part haircut men heart face",
    },
    {
      name: "Long Fringe",
      emoji: "✦",
      desc: "Fringe that falls to or below the brow line. Reduces forehead prominence and draws the eye down.",
      barberScript: "I want a long fringe — long enough to cover most of my forehead. Keep volume lower not higher. I have a heart-shaped face so the forehead is wide and I need it covered.",
      products: ["Light hold cream", "Blow-dryer to direct fringe down"],
      tags: ["1A","1B","1C","2A","2B"],
      searchQuery: "long fringe haircut men heart face",
    },
    {
      name: "Wavy Medium Length",
      emoji: "✦",
      desc: "Medium length hair with natural wave. Volume at the sides adds width near the jaw to balance a narrow chin.",
      barberScript: "I want to keep my hair medium length and enhance the wave. Add volume at the sides especially near jaw level. Heart-shaped face so I need width at the bottom.",
      products: ["Light curl cream on damp hair", "Diffuse at sides for volume"],
      tags: ["2A","2B","2C"],
      searchQuery: "wavy medium length hair men",
    },
    {
      name: "Curtain Fringe",
      emoji: "✦",
      desc: "Centre-parted fringe that falls and covers the upper forehead on both sides. Perfect for reducing a wide forehead.",
      barberScript: "I want curtains — centre part, fringe falling on both sides enough to reduce how wide my forehead looks. Keep some volume at the sides near the jaw.",
      products: ["Light cream", "Round brush blow-dry for the curtain shape"],
      tags: ["1B","1C","2A","2B","2C"],
      searchQuery: "curtain fringe men heart face",
    },
    {
      name: "Layered Shag",
      emoji: "✦",
      desc: "Longer, layered cut with volume and movement at the ends. Builds visual width at the jaw level.",
      barberScript: "I want a shag cut — layered, longer, with the volume and fullness happening more at the ends near my jaw. Point-cut the layers, not blunt.",
      products: ["Light curl cream", "Diffuse for volume at the ends"],
      tags: ["2A","2B","2C","3A"],
      searchQuery: "shag haircut men layers",
    },
    {
      name: "Textured Crop with Low Fade",
      emoji: "✦",
      desc: "Short textured top with a low fade that leaves fullness on the sides. Keeps width near the jaw.",
      barberScript: "I want a textured crop with a low fade — don't take the fade too high. I need to keep fullness at the sides around jaw level. Heart-shaped face.",
      products: ["Matte clay", "Sea salt spray"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "textured crop low fade men",
    },
    {
      name: "Fringed Undercut",
      emoji: "✦",
      desc: "Undercut with a long fringe falling forward. The fringe covers the forehead while the undercut keeps it structured.",
      barberScript: "I want an undercut but with a fringe that falls forward and covers my forehead. Keep length at the top, fade the sides, fringe comes forward not back.",
      products: ["Light pomade", "Blow-dryer directed forward"],
      tags: ["1B","1C","2A","2B"],
      searchQuery: "undercut with fringe forward men",
    },
    {
      name: "Soft Quiff",
      emoji: "✦",
      desc: "Low-volume quiff with soft movement rather than extreme height. Keeps the look balanced without lifting the top.",
      barberScript: "I want a soft quiff — not too much height, just forward movement at the front. Soft fade on the sides. Don't go too short at the sides, I need some width at jaw level.",
      products: ["Light-medium pomade", "Blow-dryer lightly forward"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "soft quiff low volume haircut men",
    },
    {
      name: "Medium Curly Natural",
      emoji: "✦",
      desc: "Natural curls at medium length with volume happening at the sides and bottom. Builds jaw-level width automatically.",
      barberScript: "I want to keep my curls at medium length. Shape it so there's more volume and width at the sides near my jaw. I have a heart face so I need width lower not higher.",
      products: ["Curl cream LOC method", "Diffuse for even volume"],
      tags: ["3A","3B","3C"],
      searchQuery: "natural curly hair medium length men heart face",
    },
    {
      name: "Side Sweep Low",
      emoji: "✦",
      desc: "Hair swept to one side but staying low and wide rather than up. Adds horizontal visual weight near the jaw.",
      barberScript: "I want a side sweep — but swept low and wide, not upward. Soft taper on the sides. Heart face so I need the width happening near my jaw not at my forehead.",
      products: ["Medium hold pomade", "Comb through sideways"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "side sweep low haircut men",
    },
  ],

  Diamond: [
    {
      name: "Textured Crop with Fringe",
      emoji: "✦",
      desc: "Short textured top with a fringe that adds width at the forehead to balance wide cheekbones.",
      barberScript: "I want a textured crop with a fringe — the fringe should sit forward and add some width at my forehead. I have a diamond face so I need to balance the cheekbones by widening top and bottom.",
      products: ["Matte clay", "Sea salt spray for texture"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "textured crop fringe diamond face men",
    },
    {
      name: "Curtains / Middle Part",
      emoji: "✦",
      desc: "Centre parted fringe falling either side. Adds forehead width and draws attention away from wide cheekbones.",
      barberScript: "I want curtains — centre part with the fringe falling on both sides. I have a diamond face so I need the fringe to add visual width at my forehead.",
      products: ["Light hold cream", "Round brush for the parted curtain"],
      tags: ["1B","1C","2A","2B","2C"],
      searchQuery: "curtains middle part men diamond face",
    },
    {
      name: "Classic Taper",
      emoji: "✦",
      desc: "Gradual taper on the sides with clean structured top. Keeps the focus on the overall head shape rather than the cheekbones.",
      barberScript: "I want a classic taper — gradual, not a hard fade. Clean and structured on top. Diamond face so nothing too tight on the sides that highlights my cheekbones.",
      products: ["Light pomade", "Comb for clean direction"],
      tags: ["1A","1B","1C"],
      searchQuery: "classic taper haircut men",
    },
    {
      name: "Soft Quiff",
      emoji: "✦",
      desc: "Gentle forward and upward volume at the front. Adds forehead width without drawing attention to the cheeks.",
      barberScript: "I want a soft quiff — low volume, gentle height, nothing aggressive. Soft taper on the sides. Diamond face so I need to add width at the forehead not emphasise the cheeks.",
      products: ["Light pomade", "Blow-dry forward and slightly up"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "soft quiff men diamond face",
    },
    {
      name: "Side Part with Texture",
      emoji: "✦",
      desc: "Classic side part with textured movement through the top. The width of the part adds forehead balance.",
      barberScript: "I want a textured side part — not too clean, some movement through the top. Soft fade on the sides. Diamond face so I need some visual width at the forehead.",
      products: ["Medium matte pomade", "Run through with fingers after combing"],
      tags: ["1A","1B","1C","2A"],
      searchQuery: "side part texture haircut men",
    },
    {
      name: "Fringe with Volume",
      emoji: "✦",
      desc: "Fuller fringe with volume pushed forward. Adds width at the top of the face to reduce the dominance of the cheekbones.",
      barberScript: "I want a full fringe with volume at the front — pushed forward and slightly wide. Diamond face so I need width at the forehead level.",
      products: ["Light cream blown forward", "Sea salt spray for texture in the fringe"],
      tags: ["1A","1B","1C","2A","2B"],
      searchQuery: "full fringe volume haircut men",
    },
    {
      name: "Wavy Mid-Length",
      emoji: "✦",
      desc: "Medium length with natural wave. Softens the angular cheekbones and adds width above and below them.",
      barberScript: "I want to keep my hair medium length — work with the wave, add volume at the forehead and near the chin. I have a diamond face so I need to balance the wide cheekbones.",
      products: ["Light curl cream", "Diffuse for volume"],
      tags: ["2A","2B","2C"],
      searchQuery: "wavy medium length men",
    },
    {
      name: "Layered Medium Cut",
      emoji: "✦",
      desc: "Layered at multiple lengths so volume is distributed evenly rather than concentrated at the cheekbones.",
      barberScript: "I want a layered medium cut — layers at different lengths to spread the volume evenly. Point-cut the ends. Diamond face so don't let all the volume sit at the widest point.",
      products: ["Light cream", "Argan oil on ends"],
      tags: ["2A","2B","2C","3A"],
      searchQuery: "layered medium length men",
    },
    {
      name: "Natural Curls Mid-Length",
      emoji: "✦",
      desc: "Curls at medium length that soften and balance the angular structure of a diamond face naturally.",
      barberScript: "I want to keep my curls at medium length — shape it so the volume distributes evenly, not just at my cheekbones. Diamond face so I need balance not emphasis.",
      products: ["Curl cream", "LOC method", "Diffuse evenly"],
      tags: ["3A","3B","3C"],
      searchQuery: "natural curls medium length men",
    },
    {
      name: "Textured Ivy League",
      emoji: "✦",
      desc: "Short structured cut with a natural side part and added texture. Keeps the shape tidy without highlighting the widest part of the face.",
      barberScript: "I want a textured Ivy League — natural side part, short but with texture through the top. Soft taper on the sides. Nothing too tight that shows my cheekbones.",
      products: ["Matte light pomade", "Fingers for the texture"],
      tags: ["1A","1B","1C"],
      searchQuery: "textured Ivy League haircut men",
    },
  ],
};

function getTodayDayNum(startDate) {
  if (!startDate) return null;
  const start = new Date(startDate);
  const today = new Date();
  start.setHours(0,0,0,0);
  today.setHours(0,0,0,0);
  const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24)) + 1;
  if (diff < 1 || diff > 30) return null;
  return diff;
}

function initDays() {
  const days = {};
  for (let i = 1; i <= 30; i++) {
    days[i] = { done: false, score: null, note: "", photo: null, lockedAt: null };
  }
  return days;
}

function ScoreButton({ value, selected, onClick }) {
  const col = value <= 3 ? "#e74c3c" : value <= 6 ? "#f39c12" : "#27ae60";
  return (
    <button onClick={onClick} style={{
      width: 36, height: 36, borderRadius: 6,
      border: `1.5px solid ${selected ? col : BORDER}`,
      background: selected ? col + "33" : "transparent",
      color: selected ? col : "#555",
      fontSize: 13, fontWeight: 700, cursor: "pointer",
      transition: "all 0.15s"
    }}>{value}</button>
  );
}

// ── STYLE CARD ────────────────────────────────────────────────────────────────
function StyleCard({ style, hairType }) {
  const [expanded, setExpanded] = useState(false);

  const suitsMine = style.tags.includes(hairType);

  const googleURL = `https://www.google.com/search?q=${encodeURIComponent(style.searchQuery)}&tbm=isch`;
  const pinterestURL = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(style.searchQuery)}`;
  const youtubeURL = `https://www.youtube.com/results?search_query=${encodeURIComponent(style.searchQuery + " tutorial")}`;

  return (
    <div style={{
      background: CARD,
      border: `1.5px solid ${suitsMine ? GOLD + "55" : BORDER}`,
      borderRadius: 12,
      marginBottom: 12,
      overflow: "hidden",
      transition: "border-color 0.2s",
    }}>
      {/* Card header */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          padding: "16px 18px",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 15, fontWeight: 800, color: suitsMine ? GOLD : "#ccc" }}>
              {style.name}
            </span>
            {suitsMine && (
              <span style={{
                fontSize: 9, fontWeight: 700, letterSpacing: 1,
                background: GOLD + "22", color: GOLD,
                padding: "2px 8px", borderRadius: 20,
              }}>SUITS YOU</span>
            )}
          </div>
          <div style={{ fontSize: 12, color: "#555", lineHeight: 1.5 }}>{style.desc}</div>
        </div>
        <div style={{
          fontSize: 18, color: expanded ? GOLD : "#444",
          transition: "transform 0.2s",
          transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
          flexShrink: 0,
        }}>›</div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div style={{ borderTop: `1px solid ${BORDER}` }}>

          {/* Barber script */}
          <div style={{ padding: "16px 18px", borderBottom: `1px solid ${BORDER}` }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 10 }}>
              BARBER SCRIPT
            </div>
            <div style={{
              background: CARD2, borderRadius: 8,
              padding: "14px 16px",
              fontSize: 13, color: "#bbb",
              lineHeight: 1.7, fontStyle: "italic",
              borderLeft: `3px solid ${GOLD}`,
            }}>
              "{style.barberScript}"
            </div>
          </div>

          {/* Products */}
          <div style={{ padding: "16px 18px", borderBottom: `1px solid ${BORDER}` }}>
            <div style={{ fontSize: 10, color: "#555", fontWeight: 700, letterSpacing: 2, marginBottom: 10 }}>
              PRODUCTS FOR THIS STYLE
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {style.products.map((p, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  fontSize: 13, color: "#888",
                }}>
                  <div style={{
                    width: 5, height: 5, borderRadius: "50%",
                    background: GOLD, flexShrink: 0,
                  }} />
                  {p}
                </div>
              ))}
            </div>
          </div>

          {/* Photo search buttons */}
          <div style={{ padding: "16px 18px" }}>
            <div style={{ fontSize: 10, color: "#555", fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>
              SEE REAL PHOTOS
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <a
                href={googleURL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  gap: 8, padding: "12px 16px", borderRadius: 8,
                  background: "#1a1a2e", border: "1.5px solid #4285F4",
                  color: "#4285F4", fontWeight: 700, fontSize: 13,
                  textDecoration: "none", transition: "opacity 0.15s",
                }}
              >
                🔍  Search Google Images
              </a>
              <a
                href={pinterestURL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  gap: 8, padding: "12px 16px", borderRadius: 8,
                  background: "#1a0808", border: "1.5px solid #E60023",
                  color: "#E60023", fontWeight: 700, fontSize: 13,
                  textDecoration: "none", transition: "opacity 0.15s",
                }}
              >
                📌  Search Pinterest
              </a>
              <a
                href={youtubeURL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  gap: 8, padding: "12px 16px", borderRadius: 8,
                  background: "#1a0a0a", border: "1.5px solid #FF0000",
                  color: "#FF0000", fontWeight: 700, fontSize: 13,
                  textDecoration: "none", transition: "opacity 0.15s",
                }}
              >
                ▶  Watch Tutorial on YouTube
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [setup, setSetup] = useState(false);
  const [hairType, setHairType] = useState("");
  const [faceShape, setFaceShape] = useState("");
  const [days, setDays] = useState(initDays());
  const [view, setView] = useState("grid");
  const [selectedDay, setSelectedDay] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [photoLog, setPhotoLog] = useState({ 1:"", 7:"", 14:"", 30:"" });
  const [productLog, setProductLog] = useState("");
  const [barberNotes, setBarberNotes] = useState("");
  const [activeTab, setActiveTab] = useState("tracker");
  const [stylesFilter, setStylesFilter] = useState("mine"); // "mine" | "all"
  const fileInputRef = useRef(null);
  const [uploadTargetDay, setUploadTargetDay] = useState(null);

  useEffect(() => {
    if (window.twemoji) {
      window.twemoji.parse(document.body, {
        folder: "svg", ext: ".svg",
        base: "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/",
      });
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pf_tracker_v2");
      if (saved) {
        const d = JSON.parse(saved);
        setSetup(d.setup || false);
        setHairType(d.hairType || "");
        setFaceShape(d.faceShape || "");
        setDays(d.days || initDays());
        setStartDate(d.startDate || null);
        setPhotoLog(d.photoLog || { 1:"", 7:"", 14:"", 30:"" });
        setProductLog(d.productLog || "");
        setBarberNotes(d.barberNotes || "");
      }
    } catch(e) {}
  }, []);

  const saveAll = (updates = {}) => {
    const state = { setup, hairType, faceShape, days, startDate, photoLog, productLog, barberNotes, ...updates };
    try { localStorage.setItem("pf_tracker_v2", JSON.stringify(state)); } catch(e) {}
  };

  const updateDay = (dayNum, field, value) => {
    const updated = { ...days, [dayNum]: { ...days[dayNum], [field]: value } };
    setDays(updated);
    saveAll({ days: updated });
  };

  const getDayTask = (dayNum) => {
    if (!hairType) return "—";
    return (WEEKLY_TASKS[hairType] || [])[(dayNum - 1) % 7] || "—";
  };

  const todayDayNum = getTodayDayNum(startDate);

  const calcStreak = (daysObj) => {
    const upTo = todayDayNum || 1;
    let s = 0;
    for (let i = upTo; i >= 1; i--) {
      if (daysObj[i] && daysObj[i].done) s++;
      else break;
    }
    return s;
  };

  const completedCount = Object.values(days).filter(d => d.done).length;
  const streak = calcStreak(days);
  const avgScore = (() => {
    const scored = Object.values(days).filter(d => d.score);
    if (!scored.length) return null;
    return (scored.reduce((a, b) => a + b.score, 0) / scored.length).toFixed(1);
  })();

  const isDayLocked = (dayNum) => {
    const d = days[dayNum];
    if (!d || !d.lockedAt) return false;
    return new Date(d.lockedAt).toDateString() === new Date().toDateString();
  };

  const isDayAccessible = (dayNum) => {
    if (!todayDayNum) return dayNum === 1;
    return dayNum <= todayDayNum;
  };

  const handleStart = () => {
    if (!hairType || !faceShape) return;
    const sd = new Date().toISOString().split("T")[0];
    setSetup(true);
    setStartDate(sd);
    setSelectedDay(1);
    saveAll({ setup: true, hairType, faceShape, startDate: sd });
  };

  const handleMarkComplete = (dayNum) => {
    if (isDayLocked(dayNum) && days[dayNum].done) return;
    const updated = {
      ...days,
      [dayNum]: { ...days[dayNum], done: true, lockedAt: new Date().toISOString() }
    };
    setDays(updated);
    saveAll({ days: updated });
  };

  const handlePhotoUpload = (dayNum, e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => updateDay(dayNum, "photo", ev.target.result);
    reader.readAsDataURL(file);
  };

  const triggerUpload = (dayNum) => {
    setUploadTargetDay(dayNum);
    setTimeout(() => fileInputRef.current && fileInputRef.current.click(), 50);
  };

  const goToPrev = () => { if (selectedDay > 1) setSelectedDay(selectedDay - 1); };
  const goToNext = () => { if (selectedDay < 30 && isDayAccessible(selectedDay + 1)) setSelectedDay(selectedDay + 1); };

  // ── SETUP SCREEN ──────────────────────────────────────────────────────────
  if (!setup) return (
    <div style={{ background: DARK, minHeight: "100vh", color: "#eee", fontFamily: "system-ui, sans-serif", paddingBottom: 40 }}>
      <div style={{ background: CARD, borderBottom: `1px solid ${BORDER}`, padding: "28px 24px 24px" }}>
        <div style={{ fontSize: 10, color: GOLD, letterSpacing: 3, fontWeight: 700 }}>PRIME FOLLICLE</div>
        <div style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>30-Day Tracker</div>
        <div style={{ fontSize: 13, color: "#555", marginTop: 4 }}>Set up your system before you start</div>
      </div>
      <div style={{ maxWidth: 480, margin: "32px auto", padding: "0 20px" }}>
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 28 }}>
          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 16 }}>YOUR HAIR TYPE</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 28 }}>
            {HAIR_TYPES.map(t => (
              <button key={t} onClick={() => setHairType(t)} style={{
                padding: "10px 18px", borderRadius: 8,
                border: `1.5px solid ${hairType === t ? GOLD : BORDER}`,
                background: hairType === t ? GOLD + "22" : "transparent",
                color: hairType === t ? GOLD : "#666",
                fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all 0.15s"
              }}>{t}</button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 16 }}>YOUR FACE SHAPE</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32 }}>
            {FACE_SHAPES.map(f => (
              <button key={f} onClick={() => setFaceShape(f)} style={{
                padding: "10px 18px", borderRadius: 8,
                border: `1.5px solid ${faceShape === f ? GOLD : BORDER}`,
                background: faceShape === f ? GOLD + "22" : "transparent",
                color: faceShape === f ? GOLD : "#666",
                fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all 0.15s"
              }}>{f}</button>
            ))}
          </div>
          <button onClick={handleStart} disabled={!hairType || !faceShape} style={{
            width: "100%", padding: 16, borderRadius: 10,
            background: hairType && faceShape ? GOLD : "#1a1a1a",
            color: hairType && faceShape ? "#000" : "#444",
            border: "none", fontWeight: 800, fontSize: 15,
            cursor: hairType && faceShape ? "pointer" : "not-allowed",
            letterSpacing: 1, transition: "all 0.2s"
          }}>START 30-DAY TRANSFORMATION</button>
        </div>
      </div>
    </div>
  );

  // ── DAY DETAIL SCREEN ─────────────────────────────────────────────────────
  if (view === "detail" && selectedDay) {
    const d = days[selectedDay];
    const task = getDayTask(selectedDay);
    const week = Math.ceil(selectedDay / 7);
    const isToday = selectedDay === todayDayNum;
    const isPhotoDay = PHOTO_DAYS.includes(selectedDay);
    const locked = isDayLocked(selectedDay) && d.done;
    const accessible = isDayAccessible(selectedDay);
    const canNext = selectedDay < 30 && isDayAccessible(selectedDay + 1);

    return (
      <div style={{ background: DARK, minHeight: "100vh", color: "#eee", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ background: CARD, borderBottom: `1px solid ${BORDER}`, padding: "12px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={() => setView("grid")} style={{
              background: "none", border: `1px solid ${BORDER}`, color: "#aaa",
              padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600
            }}>Back</button>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button onClick={goToPrev} disabled={selectedDay <= 1} style={{
                width: 38, height: 38, borderRadius: 8,
                border: `1.5px solid ${selectedDay <= 1 ? "#222" : GOLD}`,
                background: selectedDay <= 1 ? "transparent" : GOLD + "11",
                color: selectedDay <= 1 ? "#333" : GOLD,
                fontSize: 20, cursor: selectedDay <= 1 ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700
              }}>‹</button>
              <div style={{ textAlign: "center", minWidth: 80 }}>
                <div style={{ fontSize: 10, color: "#444", letterSpacing: 1 }}>WEEK {week}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: isToday ? GOLD : "#eee" }}>Day {selectedDay}</div>
                {isToday && <div style={{ fontSize: 9, color: GOLD, fontWeight: 700, letterSpacing: 1 }}>TODAY</div>}
              </div>
              <button onClick={goToNext} disabled={!canNext} style={{
                width: 38, height: 38, borderRadius: 8,
                border: `1.5px solid ${!canNext ? "#222" : GOLD}`,
                background: !canNext ? "transparent" : GOLD + "11",
                color: !canNext ? "#333" : GOLD,
                fontSize: 20, cursor: !canNext ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700
              }}>›</button>
            </div>
            <div style={{ width: 60, textAlign: "right" }}>
              {isPhotoDay && <div style={{ fontSize: 20 }}>📷</div>}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: 16 }}>
          {locked && (
            <div style={{ background: "#0b220b", border: `1px solid #27ae60`, borderRadius: 10, padding: "14px 18px", marginBottom: 14, display: "flex", gap: 14, alignItems: "center" }}>
              <div style={{ fontSize: 26 }}>🔒</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#27ae60" }}>Day {selectedDay} submitted</div>
                <div style={{ fontSize: 12, color: "#6a6a6a" }}>Come back tomorrow for Day {selectedDay + 1}</div>
              </div>
            </div>
          )}
          {!accessible && (
            <div style={{ background: "#111", border: `1px solid #333`, borderRadius: 10, padding: "14px 18px", marginBottom: 14 }}>
              <div style={{ fontSize: 13, color: "#555" }}><span style={{ fontSize: 18, marginRight: 8 }}>🔐</span>Day {selectedDay} unlocks when you reach it.</div>
            </div>
          )}
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 20, marginBottom: 14 }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>TODAY'S TASK</div>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{task}</div>
            <div style={{ fontSize: 12, color: "#555", marginTop: 6 }}>Type {hairType}  ·  {faceShape} face</div>
          </div>
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 20, marginBottom: 14 }}>
            <div style={{ fontSize: 10, color: "#666", fontWeight: 700, letterSpacing: 2, marginBottom: 14 }}>COMPLETION</div>
            <button onClick={() => accessible && !locked && handleMarkComplete(selectedDay)} disabled={!accessible || locked} style={{
              width: "100%", padding: 16, borderRadius: 8,
              background: d.done ? "#0b220b" : (accessible && !locked) ? CARD2 : "#0e0e0e",
              border: `1.5px solid ${d.done ? "#27ae60" : (accessible && !locked) ? BORDER : "#1a1a1a"}`,
              color: d.done ? "#27ae60" : (accessible && !locked) ? "#888" : "#333",
              fontWeight: 800, fontSize: 15, cursor: (accessible && !locked) ? "pointer" : "not-allowed"
            }}>
              {d.done ? "✓  COMPLETED" : !accessible ? "NOT YET UNLOCKED" : "MARK DAY COMPLETE"}
            </button>
            {accessible && !d.done && <div style={{ fontSize: 11, color: "#444", textAlign: "center", marginTop: 10 }}>Each day can only be marked once</div>}
          </div>
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 20, marginBottom: 14, opacity: accessible ? 1 : 0.35 }}>
            <div style={{ fontSize: 10, color: "#666", fontWeight: 700, letterSpacing: 2, marginBottom: 14 }}>RATE YOUR RESULT TODAY (1–10)</div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              {[1,2,3,4,5,6,7,8,9,10].map(n => (
                <ScoreButton key={n} value={n} selected={d.score === n} onClick={() => accessible && updateDay(selectedDay, "score", d.score === n ? null : n)} />
              ))}
            </div>
            {d.score && (
              <div style={{ marginTop: 14, fontSize: 13, padding: "12px 16px", borderRadius: 8, background: d.score <= 3 ? "#250a0a" : d.score <= 6 ? "#251c00" : "#0a220a", color: d.score <= 3 ? "#e74c3c" : d.score <= 6 ? "#f39c12" : "#27ae60" }}>
                {d.score <= 3 ? "Something needs to change — check Chapter 7 of the ebook" : d.score <= 6 ? "Making progress — note what could be better below" : "This is working — note exactly what you did so you can repeat it"}
              </div>
            )}
          </div>
          {isPhotoDay && accessible && (
            <div style={{ background: CARD, border: `1.5px solid ${GOLD}55`, borderRadius: 10, padding: 20, marginBottom: 14 }}>
              <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 6 }}>📷  PHOTO DAY</div>
              <div style={{ fontSize: 13, color: "#666", marginBottom: 16, lineHeight: 1.6 }}>Take a straight-on shot, hair styled as normal. This is your progress benchmark.</div>
              {d.photo ? (
                <div>
                  <img src={d.photo} alt={`Day ${selectedDay}`} style={{ width: "100%", borderRadius: 8, marginBottom: 10, maxHeight: 280, objectFit: "cover" }} />
                  <button onClick={() => updateDay(selectedDay, "photo", null)} style={{ width: "100%", padding: 10, borderRadius: 7, background: "transparent", border: `1px solid #c0392b`, color: "#c0392b", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>Remove Photo</button>
                </div>
              ) : (
                <button onClick={() => triggerUpload(selectedDay)} style={{ width: "100%", padding: 18, borderRadius: 8, boxSizing: "border-box", background: GOLD + "11", border: `1.5px dashed ${GOLD}`, color: GOLD, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                  📷  Upload Day {selectedDay} Photo
                </button>
              )}
            </div>
          )}
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 20, opacity: accessible ? 1 : 0.35 }}>
            <div style={{ fontSize: 10, color: "#666", fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>NOTES</div>
            <textarea value={d.note} onChange={e => accessible && updateDay(selectedDay, "note", e.target.value)} disabled={!accessible}
              placeholder="Products used  ·  What worked  ·  What didn't  ·  How long style held"
              style={{ width: "100%", minHeight: 100, background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 8, color: "#ccc", fontSize: 13, padding: 14, resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "system-ui, sans-serif", lineHeight: 1.6 }}
            />
          </div>
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => uploadTargetDay && handlePhotoUpload(uploadTargetDay, e)} />
      </div>
    );
  }

  // ── MAIN GRID ─────────────────────────────────────────────────────────────
  const tabs = ["tracker","styles","photos","products","barber"];
  const tabLabels = { tracker: "Tracker", styles: "Styles", photos: "Photos", products: "Products", barber: "Barber" };

  // Styles for this face shape
  const allStylesForFace = HAIRSTYLE_DB[faceShape] || [];
  const filteredStyles = stylesFilter === "mine"
    ? allStylesForFace.filter(s => s.tags.includes(hairType))
    : allStylesForFace;

  return (
    <div style={{ background: DARK, minHeight: "100vh", color: "#eee", fontFamily: "system-ui, sans-serif" }}>

      {/* Header */}
      <div style={{ background: CARD, borderBottom: `1px solid ${BORDER}`, padding: "18px 18px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 10, color: GOLD, letterSpacing: 3, fontWeight: 700 }}>PRIME FOLLICLE</div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 2 }}>30-Day Transformation</div>
            <div style={{ fontSize: 12, color: "#444", marginTop: 3 }}>Type {hairType}  ·  {faceShape}</div>
          </div>
          {todayDayNum && (
            <div style={{ background: GOLD + "18", border: `1px solid ${GOLD}55`, borderRadius: 10, padding: "8px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 9, color: GOLD, fontWeight: 700, letterSpacing: 1 }}>TODAY</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: GOLD }}>Day {todayDayNum}</div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          {[
            { label: "Completed", value: `${completedCount}/30`, color: "#27ae60" },
            { label: "Avg Score",  value: avgScore ? `${avgScore}/10` : "—", color: GOLD },
            { label: "Streak",     value: streak > 0 ? `${streak} days` : "0 days", color: "#e67e22" },
          ].map(s => (
            <div key={s.label} style={{ flex: 1, background: CARD2, borderRadius: 8, padding: "11px 10px", border: `1px solid ${BORDER}` }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 10, color: "#444", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, background: "#1a1a1a", borderRadius: 4, height: 5, overflow: "hidden" }}>
          <div style={{ background: `linear-gradient(90deg, ${GOLD}, #e67e22)`, height: "100%", borderRadius: 4, width: `${(completedCount / 30) * 100}%`, transition: "width 0.4s ease" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
          <span style={{ fontSize: 10, color: "#333" }}>Day 1</span>
          <span style={{ fontSize: 10, color: "#555" }}>{Math.round((completedCount / 30) * 100)}%</span>
          <span style={{ fontSize: 10, color: "#333" }}>Day 30</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: `1px solid ${BORDER}`, background: CARD, overflowX: "auto" }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            flex: "0 0 auto", padding: "13px 14px", border: "none",
            borderBottom: activeTab === t ? `2px solid ${GOLD}` : "2px solid transparent",
            background: "none",
            color: activeTab === t ? GOLD : "#555",
            fontWeight: 700, fontSize: 11, cursor: "pointer", letterSpacing: 0.5,
            whiteSpace: "nowrap",
          }}>{tabLabels[t]}</button>
        ))}
      </div>

      {/* ── TRACKER TAB ── */}
      {activeTab === "tracker" && (
        <div style={{ padding: 16 }}>
          {[1,2,3,4].map(week => (
            <div key={week} style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 10, color: "#3a3a3a", fontWeight: 700, letterSpacing: 2, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                WEEK {week}
                {week === Math.ceil((todayDayNum || 1) / 7) && (
                  <span style={{ fontSize: 9, background: GOLD + "22", color: GOLD, padding: "2px 8px", borderRadius: 6 }}>CURRENT</span>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
                {Array.from({ length: 7 }, (_, i) => {
                  const dayNum = (week - 1) * 7 + i + 1;
                  if (dayNum > 30) return <div key={i} />;
                  const d = days[dayNum];
                  const accessible = isDayAccessible(dayNum);
                  const isToday = dayNum === todayDayNum;
                  const isPhotoDay = PHOTO_DAYS.includes(dayNum);
                  let bColor = accessible ? BORDER : "#1c1c1c";
                  let bg = accessible ? "#111" : "#0a0a0a";
                  if (d.done) {
                    if (!d.score)          { bColor = "#27ae60"; bg = "#091709"; }
                    else if (d.score >= 8) { bColor = "#27ae60"; bg = "#091709"; }
                    else if (d.score >= 5) { bColor = "#e67e22"; bg = "#1a1200"; }
                    else                   { bColor = "#e74c3c"; bg = "#180808"; }
                  }
                  if (isToday) bColor = GOLD;
                  return (
                    <button key={dayNum} onClick={() => { if (accessible) { setSelectedDay(dayNum); setView("detail"); } }}
                      style={{ aspectRatio: "1", borderRadius: 8, border: `${isToday ? "2px" : "1.5px"} solid ${bColor}`, background: bg, cursor: accessible ? "pointer" : "default", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: 2, position: "relative", transition: "all 0.1s" }}>
                      {isPhotoDay && accessible && <div style={{ position: "absolute", top: 2, right: 2, fontSize: 9, lineHeight: 1 }}>📷</div>}
                      <div style={{ fontSize: 14, fontWeight: 800, color: isToday ? GOLD : accessible ? (d.done ? "#ccc" : "#555") : "#2a2a2a" }}>{dayNum}</div>
                      {d.done && d.score && <div style={{ fontSize: 9, fontWeight: 700, color: d.score >= 8 ? "#27ae60" : d.score >= 5 ? "#e67e22" : "#e74c3c" }}>{d.score}/10</div>}
                      {d.done && !d.score && <div style={{ fontSize: 11, color: "#27ae60" }}>✓</div>}
                      {!accessible && <div style={{ fontSize: 9, color: "#2a2a2a" }}>🔐</div>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", paddingTop: 16, borderTop: `1px solid ${BORDER}` }}>
            {[{ color: "#27ae60", label: "8–10 score" },{ color: "#e67e22", label: "5–7 score" },{ color: "#e74c3c", label: "1–4 score" },{ color: GOLD, label: "Today" },{ color: "#2a2a2a", label: "Locked" }].map(item => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color }} />
                <span style={{ fontSize: 10, color: "#444" }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── STYLES TAB ── */}
      {activeTab === "styles" && (
        <div style={{ padding: 16 }}>
          {/* Header info */}
          <div style={{ background: CARD, border: `1px solid ${GOLD}33`, borderRadius: 12, padding: 18, marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>YOUR COMBINATION</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#eee", marginBottom: 4 }}>
              {faceShape} Face  ·  Type {hairType} Hair
            </div>
            <div style={{ fontSize: 12, color: "#555", lineHeight: 1.6 }}>
              Tap any style to see the exact barber script, what products to use, and search for real photos instantly.
            </div>
          </div>

          {/* Filter toggle */}
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {[["mine","Best For Me"],["all","All " + faceShape + " Styles"]].map(([val, label]) => (
              <button key={val} onClick={() => setStylesFilter(val)} style={{
                flex: 1, padding: "10px 8px", borderRadius: 8, border: "none",
                background: stylesFilter === val ? GOLD : CARD2,
                color: stylesFilter === val ? "#000" : "#555",
                fontWeight: 700, fontSize: 12, cursor: "pointer",
                transition: "all 0.15s",
              }}>{label}</button>
            ))}
          </div>

          {/* Count */}
          <div style={{ fontSize: 11, color: "#444", marginBottom: 14, fontWeight: 600, letterSpacing: 1 }}>
            {filteredStyles.length} STYLES
            {stylesFilter === "mine" && ` MATCHED TO TYPE ${hairType}`}
          </div>

          {/* Style cards */}
          {filteredStyles.length === 0 ? (
            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 24, textAlign: "center" }}>
              <div style={{ fontSize: 13, color: "#444" }}>
                No styles perfectly matched your hair type for this face shape.
                <br />Switch to "All Styles" to see everything.
              </div>
            </div>
          ) : (
            filteredStyles.map((style, i) => (
              <StyleCard key={i} style={style} hairType={hairType} />
            ))
          )}

          {/* Footer tip */}
          <div style={{ marginTop: 8, padding: "14px 16px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10 }}>
            <div style={{ fontSize: 12, color: "#444", lineHeight: 1.7 }}>
              💡  Use the Google Images or Pinterest buttons to find reference photos. Save your favourite to your camera roll and show it at your barber visit.
            </div>
          </div>
        </div>
      )}

      {/* ── PHOTOS TAB ── */}
      {activeTab === "photos" && (
        <div style={{ padding: 16 }}>
          <div style={{ fontSize: 13, color: "#555", marginBottom: 20, lineHeight: 1.7 }}>
            Days 1, 7, 14 and 30. Progress is invisible in a daily mirror — these photos are your proof.
          </div>
          {PHOTO_DAYS.map(dayNum => {
            const d = days[dayNum];
            const accessible = isDayAccessible(dayNum);
            return (
              <div key={dayNum} style={{ background: CARD, border: `1px solid ${accessible ? BORDER : "#1a1a1a"}`, borderRadius: 10, padding: 20, marginBottom: 14, opacity: accessible ? 1 : 0.45 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800 }}>Day {dayNum}</div>
                    <div style={{ fontSize: 12, color: "#555", marginTop: 2 }}>{!accessible ? "Not yet reached" : d.done ? "Completed" : "Reached — not logged yet"}</div>
                  </div>
                  <div style={{ fontSize: 24 }}>{d.photo ? "✅" : accessible ? "📷" : "🔐"}</div>
                </div>
                {accessible && (
                  <>
                    {d.photo ? (
                      <div style={{ marginBottom: 14 }}>
                        <img src={d.photo} alt={`Day ${dayNum}`} style={{ width: "100%", borderRadius: 8, maxHeight: 220, objectFit: "cover" }} />
                        <button onClick={() => updateDay(dayNum, "photo", null)} style={{ width: "100%", marginTop: 10, padding: 10, borderRadius: 6, background: "transparent", border: `1px solid #c0392b`, color: "#c0392b", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>Remove</button>
                      </div>
                    ) : (
                      <label style={{ display: "block", width: "100%", padding: 16, borderRadius: 8, boxSizing: "border-box", background: GOLD + "11", border: `1.5px dashed ${GOLD}`, color: GOLD, fontWeight: 700, fontSize: 14, cursor: "pointer", textAlign: "center", marginBottom: 14 }}>
                        📷  Upload Day {dayNum} Photo
                        <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handlePhotoUpload(dayNum, e)} />
                      </label>
                    )}
                    <textarea value={photoLog[dayNum] || ""} onChange={e => { const updated = { ...photoLog, [dayNum]: e.target.value }; setPhotoLog(updated); saveAll({ photoLog: updated }); }}
                      placeholder={`What do you notice on Day ${dayNum}?`}
                      style={{ width: "100%", minHeight: 70, background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 6, color: "#ccc", fontSize: 13, padding: 12, resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "system-ui, sans-serif", lineHeight: 1.6 }}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── PRODUCTS TAB ── */}
      {activeTab === "products" && (
        <div style={{ padding: 16 }}>
          <div style={{ background: CARD, border: `1px solid ${GOLD}33`, borderRadius: 10, padding: 18, marginBottom: 18 }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>TYPE {hairType} — WHAT TO USE</div>
            <div style={{ fontSize: 13, color: "#777", lineHeight: 2 }}>
              {hairType.startsWith("1") && (<><div>·  Ultra-lightweight water-based pomade (1A/1B)</div><div>·  Volumising mousse at root (1A/1B)</div><div>·  Matte clay for texture (1B/1C)</div><div>·  Argan oil serum + medium cream (1C)</div></>)}
              {hairType.startsWith("2") && (<><div>·  Sulphate-free shampoo only</div><div>·  Sea salt spray for wave definition</div><div>·  Light curl cream applied wet</div><div>·  Microfibre towel — scrunch only, never rub</div></>)}
              {hairType.startsWith("3") && (<><div>·  Moisture-rich curl cream</div><div>·  Weekly deep conditioning mask</div><div>·  LOC: leave-in → oil → cream</div><div>·  Castor oil scalp (3C)  ·  Satin pillowcase nightly</div></>)}
            </div>
          </div>
          <div style={{ fontSize: 10, color: "#3a3a3a", fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>YOUR LOG</div>
          <textarea value={productLog} onChange={e => { setProductLog(e.target.value); saveAll({ productLog: e.target.value }); }}
            placeholder={"Keeping:\n\nDropping:\n\nTrying next:\n\nWeek notes:"}
            style={{ width: "100%", minHeight: 230, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, color: "#ccc", fontSize: 13, padding: 18, resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "system-ui, sans-serif", lineHeight: 1.7 }}
          />
        </div>
      )}

      {/* ── BARBER TAB ── */}
      {activeTab === "barber" && (
        <div style={{ padding: 16 }}>
          <div style={{ background: CARD, border: `1px solid ${GOLD}44`, borderRadius: 10, padding: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 14 }}>YOUR SCRIPT — SAY THIS WORD FOR WORD</div>
            <div style={{ fontSize: 14, color: "#bbb", lineHeight: 2, background: CARD2, padding: 16, borderRadius: 8, fontStyle: "italic" }}>
              "I want a consistent style for my face shape. My face is{" "}
              <span style={{ color: GOLD, fontWeight: 700, fontStyle: "normal" }}>{faceShape}</span>.{" "}
              I have Type{" "}<span style={{ color: GOLD, fontWeight: 700, fontStyle: "normal" }}>{hairType}</span> hair.
              {(hairType === "1A" || hairType === "1B") && " I have fine hair — please avoid too short on top, I need length to style it."}
              {hairType === "1C" && " My hair is thick — remove weight, point-cut the ends, do not blunt-cut."}
              {hairType.startsWith("2") && " Do not use thinning shears. Work with the wave pattern, not against it."}
              {hairType.startsWith("3") && " Do not thin it or use thinning shears. Work with the curl pattern. No fades."}
              {" "}Can I show you a reference photo?"
            </div>
          </div>
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 18, marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: "#444", fontWeight: 700, letterSpacing: 2, marginBottom: 16 }}>NEVER SAY — SAY THIS INSTEAD</div>
            {[["Just clean it up","Keep the shape, tighten sides, split ends only"],["Make it look good","Show the reference photo. Their version of good isn't yours."],["Take off a little","Exactly half a centimetre from top — nothing from sides"],["Same as usual","Only if the last cut was perfect — otherwise describe it"]].map(([never, instead]) => (
              <div key={never} style={{ display: "flex", gap: 12, marginBottom: 14, fontSize: 13, paddingBottom: 12, borderBottom: `1px solid ${BORDER}` }}>
                <div style={{ color: "#c0392b", minWidth: "42%", textDecoration: "line-through", opacity: 0.8 }}>{never}</div>
                <div style={{ color: "#888" }}>{instead}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 10, color: "#3a3a3a", fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>VISIT NOTES</div>
          <textarea value={barberNotes} onChange={e => { setBarberNotes(e.target.value); saveAll({ barberNotes: e.target.value }); }}
            placeholder={"Last visit:\nWhat they did:\nWhat worked:\nWhat to change:\nReference photo at:\nNext appointment:"}
            style={{ width: "100%", minHeight: 200, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, color: "#ccc", fontSize: 13, padding: 18, resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "system-ui, sans-serif", lineHeight: 1.7 }}
          />
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => uploadTargetDay && handlePhotoUpload(uploadTargetDay, e)} />
    </div>
  );
}