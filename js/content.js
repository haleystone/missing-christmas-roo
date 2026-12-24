/* All story, puzzle and friendship content is here. The game engine is game.js. */
/* Photo album: chronological order by original upload number, supplied by Haley. */
const PHOTO_ORDER = [1,2,3,4,5]; // Confirmed by Haley, earliest to latest.
const PHOTO_MEMORIES = [
  {src:"assets/photos/hobbit.webp",alt:"A man in a hammock with a small dog wearing a bandana",caption:"C",name:"Meeting Hobbit"},
  {src:"assets/photos/hat.png",alt:"A man wearing a dramatic fascinator in a shop",caption:"E",name:"The fabulous hat"},
  {src:"assets/photos/sheep.webp",alt:"Two friends by a giant concrete sheep sculpture",caption:"D",name:"The Big Merino"},
  {src:"assets/photos/lorikeet.webp",alt:"A man holding food next to a bird under a smoky sky",caption:"B",name:"Canberra birds"},
  {src:"assets/photos/ikea.webp",alt:"Two people wearing wicker baskets on their heads in a furniture store",caption:"A",name:"IKEA day"}
];
const PHOTO_CAPTIONS = [
  {id:"A",digit:"4",text:"Two brave knights wearing wicker helmets conquered the flat-pack kingdom."},
  {id:"B",digit:"6",text:"The summer sky was thick with smoke, but the feathered residents still needed lunch."},
  {id:"C",digit:"9",text:"A small traveller with a very adventurous name claimed the hammock and its occupant."},
  {id:"D",digit:"1",text:"A giant monument to wool looked down on us from the outskirts of a country town."},
  {id:"E",digit:"7",text:"A very impractical hat earned a stranger's approval, just before the world stayed home."}
];
const PHOTO_SHUFFLED = [5,1,3,4,2].map(n=>({...PHOTO_MEMORIES[n-1],rank:PHOTO_ORDER.indexOf(n)+1}));
const PHOTO_CODE = PHOTO_ORDER.map(n=>PHOTO_CAPTIONS.find(c=>c.id===PHOTO_MEMORIES[n-1].caption).digit).join("");
const GAME = {
  title: "The Case of the Missing Christmas Roo",
  subtitle: "An Australian Christmas mystery",
  opening: [
    "It's Christmas Eve. It's 38°C, the pavlova is in the fridge, and the barbecue is ready.",
    "But Kevin, the Christmas kangaroo, has vanished. His presents are missing too. The only thing left behind is a rather cryptic note, and some extremely suspicious neighbours.",
    "You have a house, a backyard, a locked shed, and a suspicious quantity of purple glitter to investigate. Collect evidence, solve the locks, and find the missing roo before Christmas lunch."
  ],
  personal: {
    recipient: "",
    sender: "Haley",
    ending: "From screaming at one another in Portal 2 to increasingly elaborate hobbies involving dice, D&D, 3D printers, swords and conquering virtual civilisations, I'm very glad we became friends. I hope you enjoyed this thoroughly unnecessary amount of puzzle-based suffering. Merry Christmas! 💜"
  },
  rooms: [
    {id:"veranda",name:"Veranda",icon:"✦",scene:"veranda",description:"A heatwave, tinsel, and an unusually suspicious Christmas delivery.",objects:[
      {id:"card",name:"Christmas card",icon:"✉",x:58,y:57,action:"evidence",evidence:"card"},
      {id:"mailbox",name:"Locked mailbox",icon:"▣",x:70,y:37,action:"puzzle",puzzle:"mailbox"},
      {id:"parcel",name:"Unclaimed parcel",icon:"◆",x:66,y:77,action:"evidence",evidence:"parcel"},
      {id:"mat",name:"Doormat",icon:"⌂",x:78,y:91,action:"notice",text:"A suspicious amount of purple glitter. No key. Whoever has been here clearly has excellent taste."},
      {id:"scrapbook",name:"Christmas scrapbook",icon:"▤",x:54,y:48,action:"puzzle",puzzle:"scrapbook"}
    ]},
    {id:"kitchen",name:"Kitchen",icon:"♨",scene:"kitchen",description:"The pavlova is safe. The recipe book, however, has been tampered with.",objects:[
      {id:"recipe",name:"Recipe book",icon:"▤",x:51,y:82,action:"evidence",evidence:"recipe"},
      {id:"pantry",name:"Pantry lock",icon:"▣",x:71,y:28,action:"puzzle",puzzle:"pantry"},
      {id:"fridge",name:"Fridge note",icon:"✎",x:13,y:42,action:"evidence",evidence:"cipher"},
      {id:"grid",name:"Fridge magnet map",icon:"⌗",x:14,y:69,action:"evidence",evidence:"grid"},
      {id:"recipebox",name:"Locked recipe box",icon:"▣",x:62,y:59,action:"puzzle",puzzle:"recipebox"},
      {id:"loosecaptions",name:"Loose scrapbook captions",icon:"✎",x:44,y:67,action:"evidence",evidence:"captionSlips"}
    ]},
    {id:"yard",name:"Backyard",icon:"☀",scene:"yard",description:"The cicadas are deafening. Someone has left clues among the Christmas lunch preparations.",objects:[
      {id:"bbq",name:"Barbecue instructions",icon:"♨",x:22,y:55,action:"evidence",evidence:"bbq"},
      {id:"esky",name:"Locked esky",icon:"▣",x:40,y:82,action:"puzzle",puzzle:"esky"},
      {id:"clothesline",name:"Clothesline evidence",icon:"⚑",x:60,y:30,action:"evidence",evidence:"yardnote"},
      {id:"table",name:"Tabletop campaign notes",icon:"◇",x:83,y:70,action:"evidence",evidence:"campaign"},
      {id:"journal",name:"Locked campaign journal",icon:"▣",x:70,y:83,action:"puzzle",puzzle:"initiative"}
    ]},
    {id:"shed",name:"Shed",icon:"⚒",scene:"shed",description:"A workshop full of dice, mysterious machines, and quite possibly too many swords.",gate:"brass_key",objects:[
      {id:"radio",name:"Locked radio",icon:"▣",x:51,y:45,action:"puzzle",puzzle:"radio"},
      {id:"toolbox",name:"Toolbox",icon:"▣",x:14,y:52,action:"puzzle",puzzle:"toolbox"},
      {id:"dice",name:"Purple dice case",icon:"⬡",x:37,y:51,action:"puzzle",puzzle:"dice"},
      {id:"printer",name:"3D printer terminal",icon:"▣",x:40,y:28,action:"puzzle",puzzle:"printer"},
      {id:"bench",name:"Workbench",icon:"✎",x:48,y:65,action:"evidence",evidence:"printerjobs"}
    ]},
    {id:"hideout",name:"Bush hideout",icon:"✧",scene:"hideout",description:"The path leads to a strange festive hideaway deep among the gum trees.",requires:["esky"],objects:[
      {id:"warboard",name:"Strategy board",icon:"♜",x:22,y:68,action:"puzzle",puzzle:"strategy"},
      {id:"final",name:"Kevin's final lock",icon:"▣",x:83,y:60,action:"puzzle",puzzle:"final"},
      {id:"sign",name:"Signpost",icon:"✎",x:60,y:44,action:"notice",text:"A sign reads: 'No shortcuts. Yes, I know you are good at escape rooms.'"}
    ]}
  ],
  items: {
    brass_key:{name:"Brass shed key",icon:"🔑",description:"An old brass key from the locked recipe box. It fits the shed door."}
  },
  evidence: {
    card:{title:"The Christmas card",kind:"letter",body:"Mistletoe is unfortunately out of season.\nAll the gum trees are covered in tinsel.\nGreetings from the suspicious neighbours.\nPavlova is waiting in the fridge.\nI wouldn't trust anyone with feathers.\nEven the post has gone missing.\n\n— Kevin",foot:"P.S. I always make a good first impression."},
    parcel:{title:"Intercepted parcel message",kind:"code",body:"TO MY CO-OP PUZZLE PARTNER\n\nIITDEC\n\nRemember how we became friends? Two people screaming at one another over a co-op puzzle game involving very unusual doorways. Apparently, our communication has not improved.\n\nThe encryption key is the first word of that game's title. You'll need the receiver's instructions to decode the message.",foot:"The message opens the pantry."},
    cipher:{title:"Fridge communications note",body:"CO-OP COMMUNICATION PROTOCOL\n\nVIGENÈRE RECEIVER INSTRUCTIONS\n\nGive every English alphabet letter its number, starting A=0, B=1, …, Z=25.\n\nWrite the key beneath the encrypted message, one letter per letter, repeating if necessary. For each position, subtract the key letter's number from the encrypted letter's number. If the result is negative, add 26. Convert each result back to a letter.\n\nExample: encrypted X (23) minus key C (2) is V (21)."},
    recipe:{title:"Kevin's Christmas cordial recipe",kind:"letter",body:"A. 60 mL golden syrup\nB. 2 cups cranberry juice\nC. 8 teaspoons spice mix\nD. 750 mL chilled water\n\nKevin insists the four quantities are the recipe box combination, but someone has taken the conversion note.",foot:"CASE STAMP: PAVLOVA · 2",stamp:{word:"PAVLOVA",index:2,label:"RECIPE"}},
    bbq:{title:"Barbecue conversion note",body:"AUSTRALIAN MEASUREMENTS\n1 cup = 250 mL\n1 tablespoon = 20 mL\n1 teaspoon = 5 mL\n\nKevin wants four single digits.\nConvert A to tablespoons.\nConvert B to quarter-cups.\nConvert C to tablespoons.\nConvert D to cups.\n\nDo NOT use recipe order. The serving order is B, D, A, C."},
    grid:{title:"Fridge magnet map",kind:"grid",body:"A numbered grid of the property. Columns run A–F, left to right. Rows run 1–6, top to bottom. North is up. The starting square itself is not recorded.",grid:[[8,2,5,1,7,4],[3,7,8,6,2,5],[1,4,3,8,6,9],[5,8,9,3,1,2],[2,7,2,4,8,6],[6,3,1,7,5,4]]},
    docket:{title:"Christmas delivery docket",body:"The postie has written down the four dial values, but not their order.\n\nGUM LEAF = 4\nSUN = 1\nBELL = 7\nSTAR = 9\n\nA note reads: 'Frequency determined by the pantry transmission schedule.'",foot:"CASE STAMP: WRAPPING · 1",stamp:{word:"WRAPPING",index:1,label:"POST"}},
    schedule:{title:"Pantry transmission schedule",body:"KEVIN'S BUSH RADIO\n\nFirst, the bell rings.\nThen the sun comes out.\nNext, the star shines.\nLast, the gum leaf falls.\n\nUse the four delivery values in this order to unlock the shed radio."},
    yardnote:{title:"Clothesline evidence",body:"Recovered from the backyard:\n\n• A purple ribbon was carried outdoors (either on the veranda or in the backyard).\n• The Christmas star was on the veranda.\n• The key was not in the backyard.\n\nThese observations relate to the same four suspects in the radio broadcast."},
    witnesses:{title:"Intercepted witness broadcast",body:"At the same time each suspect was in a different location and carried one different object.\n\n1. The magpie was neither in the kitchen nor the shed.\n2. The bin chicken was not in the backyard and carried either the bell or the ribbon.\n3. The bell was in the kitchen.\n4. The possum had neither the star nor the key, and wasn't in the kitchen.\n5. The wombat was not on the veranda.\n\nCross-reference the physical evidence from the clothesline. Reconstruct everyone's location and item to unlock the toolbox.",foot:"CASE STAMP: TINSEL · 1",stamp:{word:"TINSEL",index:1,label:"RADIO"}},
    toolboxnote:{title:"Toolbox contents",body:"An original fencing-footwork map protocol for Kevin's hideout.\n\nHIGH = north (up)\nLOW = south (down)\nRIGHT = east (right)\nLEFT = west (left)\n\nA number after the stance is the number of map squares to move. Start wherever the printed route tells you. Record the number at the end of each movement; do not record the starting square.\n\nThe 3D printer has the actual route.",foot:"CASE STAMP: OUTBACK · 3",stamp:{word:"OUTBACK",index:3,label:"WITNESSES"}},
    campaign:{title:"The tabletop encounter",kind:"table",body:"Five adventurers are about to enter initiative. For each, add the visible d20 roll to their initiative modifier. Sort by initiative total, highest first. If there is a tie, the adventurer with the higher initiative modifier goes first. Read their rune letters in that order to open the campaign journal.",headers:["Adventurer","d20 roll","Modifier","Rune"],rows:[["Wattle the Rogue","15","+2","S"],["Kevin the Bard","11","+5","T"],["Purple the Wizard","16","+4","Q"],["Gumleaf the Ranger","14","+3","E"],["Esky the Fighter","17","+2","U"]]},
    diceorder:{title:"Tabletop session notes",body:"D&D NIGHT: KEVIN'S DICE CASE\n\nOnly the purple resin dice count. For these particular handmade dice, opposite face values add up to the number of faces plus one. Find each hidden opposite face.\n\nRead the purple hidden values in ascending order of the number of faces (smallest die to largest).\n\nIgnore the red and green dice. That's just sensible colour selection."},
    dicecontents:{title:"Purple resin case contents",body:"3D PRINTING INSTRUCTIONS\n\nLayers = height in mm ÷ layer height in mm.\nTotal printing time = layers × seconds per layer.\n\nSort the five jobs from shortest to longest total printing time. The letters of their job labels form the printer password. All jobs start from zero and have no extra overhead."},
    printerjobs:{title:"Printer job queue",kind:"table",body:"Five print jobs. Someone has deliberately scrambled the queue.",headers:["Job","Height (mm)","Layer (mm)","Seconds / layer"],rows:[["G","24","0.20","4"],["R","20","0.25","5"],["E","30","0.25","5"],["F","12","0.20","5"],["O","18","0.30","6"]]},
    printedroute:{title:"Printed footwork route",body:"KEVIN'S TRAINING DRILL\n\nStart at B2.\nRIGHT 2\nLOW 3\nLEFT 1\nHIGH 1\n\nThe four digits you land on open the esky. Use the fridge magnet map and the toolbox's fencing-footwork key.",foot:"CASE STAMP: EUCALYPTUS · 5",stamp:{word:"EUCALYPTUS",index:5,label:"MAP"}},
    eskycontents:{title:"Kevin's hideout directions",body:"The esky is empty of presents, but contains a map to a hideaway among the gum trees. The bush hideout is now accessible.\n\nThere is also a note: 'If you really want to find me, prove you still have the strategic skills to manage a Christmas kingdom.'",foot:"CASE STAMP: BEACH · 2",stamp:{word:"BEACH",index:2,label:"ESKY"}},
    captionSlips:{title:"Loose scrapbook captions",body:"Five caption slips fell out of Kevin’s scrapbook. Each has a purple wax seal with one digit. Match the slip to its photograph. Arrange the five memories from earliest to latest and read the seal digits in that order. The combination opens the keepsake clasp.\n\n"+PHOTO_CAPTIONS.map(c=>c.id+". "+c.text+" [Seal "+c.digit+"]").join("\n\n")},
    memorynote:{title:"The restored Christmas scrapbook",body:"Five real memories, reunited with their captions. Kevin left a final case stamp tucked underneath the photo album.\n\nHe has apparently kept a better record of your adventures than either of you.",foot:"CASE STAMP: CHRISTMAS · 5",stamp:{word:"CHRISTMAS",index:5,label:"MEMORIES"}},
    finalorder:{title:"The final note",body:"Seven case stamps combine to create the final seven-letter password. Each stamp contains a word and a number. Take that numbered letter, counting from one.\n\nThe order is:\nPOST → RECIPE → RADIO → WITNESSES → MAP → ESKY → MEMORIES\n\nSome traditions are worth keeping. Even the very strange ones."}
  },
  puzzles: {
    mailbox:{title:"The locked mailbox",type:"word",length:6,prompt:"A six-letter lock guards Kevin's Christmas delivery. His card looks suspicious.",answer:"MAGPIE",requires:[],rewards:{evidence:["docket"]},hints:["Look closely at the Christmas card.","Kevin mentions a first impression. Look at the first character of each line.","Read the initials of the six lines in order."]},
    pantry:{title:"The locked pantry",type:"word",length:6,prompt:"A six-letter communications password. Find both halves of Kevin's co-op instructions and remember how your friendship began.",answer:"TUCKER",requires:[],rewards:{evidence:["schedule"]},hints:["The parcel and the fridge note are related. The friendship memory is a key, not the final password.","The game was Portal 2. Use PORTAL beneath IITDEC and subtract each key letter's number.","Decode IITDEC with the Vigenère key PORTAL. The result is TUCKER."]},
    recipebox:{title:"The locked recipe box",type:"number",length:4,prompt:"Four digits. The recipe gives the ingredients; somewhere else is a conversion and the correct order.",answer:"8332",requires:[],rewards:{items:["brass_key"]},hints:["Inspect the barbecue instructions in the backyard.","60 mL = 3 tablespoons; 2 cups = 8 quarter-cups; 8 teaspoons = 2 tablespoons; 750 mL = 3 cups.","The serving order is B, D, A, C."]},
    radio:{title:"The locked bush radio",type:"number",length:4,prompt:"The dial reads 0000. Delivery docket and transmission schedule needed.",answer:"7194",requires:["mailbox","pantry"],rewards:{evidence:["witnesses"]},hints:["Open the mailbox and pantry first.","Match the four symbols from the docket to the schedule.","Bell, sun, star, gum leaf."]},
    toolbox:{title:"The suspect reconstruction",type:"logic",prompt:"Determine precisely where each suspect was and which object they carried. Use the radio broadcast and the clothesline evidence.",requires:["radio"],suspects:["Magpie","Bin chicken","Possum","Wombat"],locations:["Veranda","Kitchen","Backyard","Shed"],objects:["Star","Bell","Ribbon","Key"],answer:[["Veranda","Star"],["Kitchen","Bell"],["Backyard","Ribbon"],["Shed","Key"]],rewards:{evidence:["toolboxnote"]},hints:["Start with directly fixed objects and locations: the bell is in the kitchen and the star is on the veranda.","The ribbon must be outside, so with the star already on the veranda, the ribbon is in the backyard. The key is in the shed.","The bin chicken has the bell, the possum has the ribbon, the magpie has the star and the wombat has the key."]},
    initiative:{title:"The campaign journal",type:"word",length:5,prompt:"Five rune letters. The tabletop encounter contains the rolls, initiative modifiers and tie-breaking rule. Reconstruct the turn order.",answer:"QUEST",requires:[],rewards:{evidence:["diceorder"]},hints:["For each adventurer, add the d20 roll and modifier.","The totals are Purple 20, Esky 19, Gumleaf 17, Wattle 17, Kevin 16. The higher modifier wins a tie.","Read the runes in order: Purple, Esky, Gumleaf, Wattle, Kevin."]},
    dice:{title:"The purple dice case",type:"number",length:4,prompt:"Four purple dice have one face visible. Two non-purple dice are decoys. The rules for these handmade dice are in the tabletop session notes.",requires:["initiative"],dice:[{color:"purple",name:"d12",face:9},{color:"red",name:"d6",face:2},{color:"purple",name:"d20",face:13},{color:"purple",name:"d6",face:5},{color:"green",name:"d8",face:2},{color:"purple",name:"d8",face:6}],answer:"2348",rewards:{evidence:["dicecontents"]},hints:["Find the tabletop session note in the backyard.","For a purple d6 showing 5, the opposite is 7 minus 5 = 2. Use the corresponding total for each die.","Order d6, d8, d12, d20; opposite faces are 2, 3, 4, 8."]},
    printer:{title:"The 3D printer terminal",type:"word",length:5,prompt:"The printer won't release Kevin's route until you reconstruct the print queue. Consult the jobs on the workbench and the instructions inside the purple dice case.",answer:"FORGE",requires:["dice"],rewards:{evidence:["printedroute"]},hints:["Compute the number of layers for each job, then multiply by seconds per layer.","F takes 300 seconds; O takes 360; R takes 400; G takes 480; E takes 600.","Read the jobs in ascending total printing time."]},
    esky:{title:"The locked esky",type:"number",length:4,prompt:"Use Kevin's printed fencing-footwork route, the toolbox's movement key and the fridge magnet map. Record the four landing squares.",answer:"6429",requires:["toolbox","printer"],rewards:{evidence:["eskycontents"]},hints:["The route starts at B2. Do not record B2 itself.","The four stops are D2, D5, C5 and C4.","Look up the digits at those four positions on the fridge map."]},
    strategy:{title:"The Christmas kingdom",type:"number",length:3,prompt:"Kevin has assembled a tiny medieval kingdom, inspired by your suspiciously good strategy-game skills. Recruit archers, riders and scouts so all resources are used exactly. Each digit is the number of units in the order below. Use non-negative whole numbers.",strategy:{headers:["Unit","Wood","Food","Gold"],rows:[["Archer","2","1","0"],["Rider","0","2","1"],["Scout","1","1","2"]],budget:["13","16","10"]},answer:"543",requires:["esky"],rewards:{evidence:["finalorder"]},hints:["Let A=archers, R=riders, S=scouts. Wood: 2A+S=13. Food: A+2R+S=16. Gold: R+2S=10.","Try possible whole-number scout counts and solve for archers and riders.","Five archers, four riders and three scouts use 13 wood, 16 food and 10 gold."]},
    scrapbook:{title:"The Christmas scrapbook",type:"photoMatch",prompt:"Kevin has mixed up the photographs and captions from your adventures. For each photo, select its matching caption slip and its position in the real timeline, earliest to latest. Then read the purple seal digits in the correct chronological sequence to open the clasp.",requires:[],requiredEvidence:["captionSlips"],missingEvidenceMessage:"The captions have fallen out of the scrapbook. Search the house for the missing slips.",photos:PHOTO_SHUFFLED,captions:PHOTO_CAPTIONS,answer:PHOTO_CODE,rewards:{evidence:["memorynote"]},hints:["The captions describe individual details in the photos. Match the unusual hats, the animal encounters and the giant landmark first.","Remember the actual order these adventures happened. The number on each purple wax seal is used only after the photos are in that order.","The chronological order is "+PHOTO_ORDER.map(n=>PHOTO_MEMORIES[n-1].name).join(" → ")+". The seal code is "+PHOTO_CODE+"."]},
    final:{title:"Kevin's final lock",type:"word",length:7,prompt:"Seven letters. The stamps you've gathered throughout the investigation form a final password. Kevin's final note tells you the order.",answer:"WATTLES",requires:["strategy","scrapbook"],requiredEvidence:["docket","recipe","witnesses","toolboxnote","printedroute","eskycontents","memorynote"],missingEvidenceMessage:"You still need all seven case stamps. Revisit the rooms and collect the missing evidence.",rewards:{win:true},hints:["Open the notebook. Find all seven CASE STAMP annotations.","Use the number on each stamp as a one-based index into its word.","In the order POST, RECIPE, RADIO, WITNESSES, MAP, ESKY, MEMORIES the letters spell WATTLES."]}
  }
};
